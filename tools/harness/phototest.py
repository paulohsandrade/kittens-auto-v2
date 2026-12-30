"""Photo ruler: every current save, game x model without self-correction (tools/model/phototest.js), read only.
Also the energy and industry scenes of tools/model/cenas.js (in-memory copies of one test save: no corpus save has those
buildings), as photos (0.1%) and as films without fuel (game and model run the same ticks, 2%).
Writes docs/PHOTO_REPORT.md. Goal: every modelled value within 0.1%.
Usage: python tools/harness/phototest.py [--n 0] [--procs N] [--show CHECK]   (--show lists the saves out of goal in one check; --n = sample of the corpus, 0 = all)"""
import argparse, concurrent.futures as cf, json, os, statistics, subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SAVES = ROOT / "tools" / "harness" / "saves"
REPORT = ROOT / "docs" / "PHOTO_REPORT.md"
GOAL = 0.1
SCENE_SAVE = "tools/harness/saves/pc-s2-y300.txt"
SCENES = ["sobra", "falta", "apagao", "simples", "desafio", "desafioAtivo", "desligadas", "vazio", "terra", "terraSem", "terraFalta", "terraCiclo", "lua", "luaFalta", "embaixadores", "anciaos"]
FILMS = ["semCombustivel", "semCombustivelSimples", "lua10", "estagio2", "datacenter"]
FILM_GOAL = 2   # the game switches magnetos off one per tick, the model all at once


def node(*args):
    arg = " ".join(str(x) for x in args)
    p = subprocess.run(["node", "tools/model/phototest.js", *map(str, args)], cwd=ROOT, capture_output=True, text=True, timeout=600)
    if p.stdout.strip():
        return json.loads(p.stdout)
    return {"fail": f"{arg}: {p.stderr.strip()[-300:]}"}


def group(check):
    """prices are reported per kind (b, t, p, u, r), everything else per value"""
    return "price:" + check.split(":")[1] if check.startswith("price:") else check


if __name__ == "__main__":
    a = argparse.ArgumentParser()
    a.add_argument("--n", type=int, default=0)
    a.add_argument("--procs", type=int, default=max(1, (os.cpu_count() or 4) - 2))
    a.add_argument("--show", default="")
    a = a.parse_args()
    fixed = sorted(SAVES.glob("*.txt")) + sorted(SAVES.glob("keep/*.txt")) + sorted(SAVES.glob("local/k130/*.sav"))
    corpus = sorted((ROOT / "tools" / "model" / "corpus").glob("*.txt"))
    if a.n and len(corpus) > a.n:
        corpus = [corpus[int(i * len(corpus) / a.n)] for i in range(a.n)]
    files = fixed + corpus
    with cf.ThreadPoolExecutor(a.procs) as ex:
        res = list(ex.map(node, files))
        cenas = list(ex.map(lambda n: node("--scene", SCENE_SAVE, n), SCENES))
        films = list(ex.map(lambda n: node("--film", SCENE_SAVE, n), FILMS))
    gaps = node("--missing")
    scene_bad = [f"{name} {check}: model {model} game {real}" for names, rs, goal in ((SCENES, cenas, GOAL), (FILMS, films, FILM_GOAL))
                 for name, r in zip(names, rs) for check, (err, model, real) in r.get("errors", {}).items() if err > goal]
    fails = [r["fail"] for r in res + cenas + films if "fail" in r]
    changed = sum(1 for r in res if r.get("changed"))

    rows, items = {}, {}   # group -> [(error, model, game, save)], price check -> worst error
    for f, r in zip(files, res):
        for check, (err, model, real) in r.get("errors", {}).items():
            rows.setdefault(group(check), []).append((err, model, real, f.name))
            if check.startswith("price:") and err > GOAL:
                items[check[6:]] = max(err, items.get(check[6:], 0))

    out = ["# Foto: jogo x modelo, sem autocorreção", "",
           "Gerado por `python tools/harness/phototest.py` (não editar). Erro em %, meta ≤ 0,1%.",
           f"Saves: {len(files)} ({len(fixed)} fixos, {len(corpus)} do corpus). Falhas: {len(fails)}. Jogo alterado pelo teste: {changed}.", "",
           "| Valor | casos | fora da meta | erro mediano | pior | pior caso (modelo / jogo, save) |", "|---|---|---|---|---|---|"]
    bad_groups = []
    for name in sorted(rows):
        v = rows[name]
        over = sum(1 for x in v if x[0] > GOAL)
        w = max(v, key=lambda x: x[0])
        if over:
            bad_groups.append(name)
        out.append(f"| {name} | {len(v)} | {over} | {statistics.median(x[0] for x in v):.3g} | {w[0]:.3g} | "
                   + (f"{w[1]} / {w[2]}, {w[3]}" if over else "") + " |")
    same = {}   # (kind, resource, error) -> items
    for k, v in items.items():
        kind, name, resource = k.split(":")
        same.setdefault((kind, resource, f"{v:.3g}"), []).append(name)
    out += ["", "Produção: empregos e construções (sem caça, comércio nem eventos do céu); fundidoras: só as ligadas e com insumo.",
            "", "## Preços fora da meta (tipo, recurso, pior erro %)", ""]
    out += [f"- {kind} {resource} {err}%: {len(n)} itens ({', '.join(n[:4])}{', ...' if len(n) > 4 else ''})"
            for (kind, resource, err), n in sorted(same.items(), key=lambda x: -len(x[1]))] or ["nenhum"]
    out += ["", f"## Energia e indústria ({len(SCENES)} cenas, meta ≤ {GOAL}%; {len(FILMS)} filmes sem combustível, meta ≤ {FILM_GOAL}%)", ""]
    out += [f"- {x}" for x in scene_bad] or ["tudo dentro da meta"]
    out += ["",
            "## O que falta no modelo", "",
            "Sem efeito = o modelo nem cita o item (ter efeito citado não garante a fórmula certa).", ""]
    for name, g in gaps.items():
        if name == "perks":
            out.append(f"- **perks**: {len(g['noEffect'])}/{g['total']} sem efeito: {', '.join(g['noEffect'])}")
            continue
        out.append(f"- **{name}**: {len(g['noEffect'])}/{g['total']} sem efeito: {', '.join(g['noEffect']) or '-'}"
                   + (f"; fora da tabela ({len(g['noPrice'])}): {', '.join(g['noPrice'])}" if g["noPrice"] else "")
                   + (f"; só liberam outros: {g['unlockOnly']}" if g["unlockOnly"] else ""))
    out += ["- **sistemas inteiros fora**: poluição, segundo estágio, engenheiros, líder, embaixadas, desafios, espaço, ziggurat, cryptotheology, time, pactos; comércio só com zebras.", ""]
    if fails:
        out += ["## Falhas", ""] + [f"- {x}" for x in fails[:10]] + [""]
    REPORT.write_text("\n".join(out), encoding="utf-8")

    print(f"saves {len(files)} fails {len(fails)} changed {changed}")
    print(f"values checked {len(rows)}, out of goal {len(bad_groups)}: {' '.join(bad_groups)[:600]}")
    print("missing: " + ", ".join(f"{k} {len(g['noEffect'])}/{g['total']}" for k, g in gaps.items()))
    print(f"scenes {len(SCENES)} films {len(FILMS)}: out of goal {len(scene_bad)}")
    for x in scene_bad[:10]:
        print("  " + x)
    print(f"report: {REPORT.relative_to(ROOT)}")
    for err, model, real, name in rows.get(a.show, []):
        if err > GOAL:
            print(f"  {a.show} {name}: model {model} game {real}")
    raise SystemExit(1 if fails or changed or scene_bad else 0)
