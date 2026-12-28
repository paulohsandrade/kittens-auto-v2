"""F3.3: reset formulas, model noise, the Worship forecast and the advice cases (tools/model/resettest.js, one
process per save). Usage: python tools/harness/resettest.py formula|noise|worship|cases [--procs N]"""
import argparse, concurrent.futures as cf, json, os, statistics, subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CORPUS = ROOT / "tools" / "model" / "corpus"
CASES = [f"g{i:02d}" for i in range(2, 60, 3)]   # the 20 "prestige" saves


def one(*args):
    p = subprocess.run(["node", "tools/model/resettest.js", *map(str, args)], cwd=ROOT, capture_output=True, text=True, timeout=1800)
    return json.loads(p.stdout) if p.stdout.strip() else {"save": str(args[-1]), "error": p.stderr.strip()[-300:]}


if __name__ == "__main__":
    a = argparse.ArgumentParser()
    a.add_argument("mode", choices=["formula", "noise", "worship", "cases"])
    a.add_argument("--procs", type=int, default=max(1, (os.cpu_count() or 4) - 2))
    a = a.parse_args()
    if a.mode == "formula":
        r = one("formula")
        print(json.dumps(r))
        raise SystemExit(0 if r.get("ok") else 1)
    year = 200 if a.mode == "worship" else 300
    with cf.ThreadPoolExecutor(a.procs) as ex:
        res = list(ex.map(lambda g: one(a.mode, CORPUS / f"{g}_y{year}.txt"), CASES))
    errors = [r for r in res if "error" in r]
    for r in errors[:3]:
        print("  ERROR", r["save"], r["error"])
    res = [r for r in res if "error" not in r]

    if a.mode == "worship":
        errs = []
        for r in res:
            e = abs(r["model"] - r["real"]) / r["real"] * 100 if r["real"] > 1000 else None
            if e is not None:
                errs.append(e)
            print(f"  {r['save']}: worship model {r['model']:.0f} real {r['real']:.0f} (was {r['from']:.0f}) "
                  f"err {'-' if e is None else f'{e:.0f}%'}; kittens {r['k']}/{r['realK']}")
        med = statistics.median(errs) if errs else float("inf")
        ok = not errors and len(errs) >= 10 and med <= 15
        print(f"worship forecast 200->300: {'OK' if ok else 'FAIL'}; median error {med:.1f}% on {len(errs)} saves (limit 15%)")
        raise SystemExit(0 if ok else 1)

    if a.mode == "cases":
        c1, c2, resets, said = 0, 0, 0, {}
        for r in res:
            rows = r["rows"]
            ok1 = all(x["years"] is not None and x["E"] > x["base"] for x in rows)
            ok2 = all(x["years"] is not None and (x["ref"] is None or x["years"] - x["ref"] <= 50) for x in rows)
            c1 += ok1
            c2 += ok2
            said[r["advice"]] = said.get(r["advice"], 0) + 1
            resets += sum(x.get("baseResets", 0) for x in rows)
            cells = " ".join(f"w{x['window']} years {'-' if x['years'] is None else round(x['years'])}/ref "
                             f"{'-' if x['ref'] is None else round(x['ref'])} E {x['E']:.3g}/base {x.get('base', float('nan')):.3g}"
                             for x in rows)
            print(f"  {r['save']} k{r['k']:.0f} {r['advice']}:{r['choice']} C1 {'ok' if ok1 else 'NO'} "
                  f"C2 {'ok' if ok2 else 'NO'} | {cells}")
        ok = not errors and c1 >= 16
        print(f"cases: {'OK' if ok else 'FAIL'}; C1 faith above 'always reset at 130' in {c1}/{len(CASES)} (need 16); "
              f"C2 not over 50y behind 'one reset at 130'/'never' in {c2}/{len(CASES)}; advice {said}; "
              f"resets done by the base {resets}; errors {len(errors)}; model only, the game is not run")
        raise SystemExit(0 if ok else 1)

    spreads, pairs, frozen, missed, clear = [], [], 0, 0, 0
    for r in res:
        for arm in ("never", "once"):
            v = [x[arm] for x in r["rows"] if x[arm] is not None]
            missed += 5 - len(v)
            if len(v) > 1:
                spreads.append(max(v) - min(v))
        frozen += sum(sum(x["frozen"]) for x in r["rows"])
        d = [x["once"] - x["never"] for x in r["rows"] if x["once"] is not None and x["never"] is not None]
        if len(d) >= 4:
            m, rng = statistics.median(d), max(d) - min(d)
            pairs.append(rng)
            clear += abs(m) > max(50, rng)
        cells = " ".join(f"{x['window']}:{'-' if x['never'] is None else round(x['never'])}/{'-' if x['once'] is None else round(x['once'])}" for x in r["rows"])
        print(f"  {r['save']} p{r['paragon']:.0f} years never/once {cells}")
    med = lambda v: statistics.median(v) if v else float("nan")
    print(f"noise: {len(res)} saves; spread over 5 windows median {med(spreads):.0f}y max {max(spreads, default=0):.0f}y; "
          f"paired difference spread median {med(pairs):.0f}y max {max(pairs, default=0):.0f}y; "
          f"clear answer in {clear}/{len(res)}; runs without TT 5: {missed}/{len(res) * 10}, frozen {frozen}; "
          f"with the script's Adore rule: TT 5 in {sum(r['script']['years'] is not None for r in res)}/{len(res)}, "
          f"best TT {max((r['script']['tt'] for r in res), default=0)}")
    raise SystemExit(0 if not errors else 1)
