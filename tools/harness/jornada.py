"""Jornada: several games in a row on the real engine (ticket 02). Each game is one corerun.js process; the save
left by its reset is loaded by the next. It only measures: the script runs unchanged but for the PLAN line.
Usage: python tools/harness/jornada.py [--runs 2] [--targets 130,170,220,320] [--seeds 3] [--plans DIR] [--check]
       [--script FILE] [--contracts FILE.json] [--stall 150] [--save-years 100,200]"""
import argparse, json, re, shutil, statistics, subprocess, sys, time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import progress

ROOT = Path(__file__).resolve().parents[2]
SETTINGS = str(ROOT / 'docs/plans/settings-campanha.json')   # what the owner switches on; without tap: no Adore, no Transcend
COLS = ('sem', 'partida', 'meta', 'anos', 'acum', 'gatinhos', 'paragon+', 'paragon', 'queimado', 'TT', 'worship',
        'epifania', 'perks', 'mortes', 'quem', 'fim')


def last_json(cmd, timeout=None):
    p = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=timeout)
    if p.returncode or not p.stdout.strip():
        raise RuntimeError(f'{Path(cmd[1]).name}: {p.stderr.strip()[-600:]}')
    return json.loads(p.stdout.strip().splitlines()[-1])


def corerun(*args):
    return last_json(['node', str(ROOT / 'tools/core/corerun.js'), '--fast-core'] + [str(x) for x in args])


def script_with(plan, dest):   # as planrun.script_with (importing planrun.py needs Playwright)
    src = (ROOT / 'kittens-auto.js').read_text(encoding='utf-8')
    out, n = re.subn(r"const PLAN = '[^']*';", lambda m: "const PLAN = '%s';" % plan, src, count=1)
    if n != 1:
        raise RuntimeError('PLAN line not found in kittens-auto.js')
    dest.write_text(out, encoding='utf-8')
    return dest


def plan_file(plans, n):
    """Is there a list for game n? As planrun.js: past the last file, the last one is repeated."""
    have = {}
    for f in Path(plans).iterdir():
        m = re.fullmatch(r'g(\d+)(-whole)?\.plan', f.name)
        if m:
            have[int(m[1])] = f
    return have.get(min(n, max(have, default=0)))


def model_carry(c):
    """corerun's carry, read from the save after the reset, in the model's format (tools/model/reset.js carry)."""
    return {'guardado': {'cristais': 0, 'cronofisica': False},
            'prestigio': {'paragon': c['paragon'], 'burnedParagon': c['burned'], 'karma': c['karma'], 'perks': c['perks']},
            'religiao': {'epifania': c['epiphany'], 'TT': c['tt'], 'obeliscos': 0, 'ateismo': 0, 'ceuNegro': 0, 'cripto': {}},
            'anarquia': False}


def script_for(n, meta, carried, a, base):
    """The script to play game n with, and a note."""
    if a.script:
        return Path(a.script).resolve(), ''
    if not a.plans or not plan_file(a.plans, n):
        return ROOT / 'kittens-auto.js', ''
    cmd = ['node', str(ROOT / 'tools/harness/planrun.js'), '--game', str(n), '--plans', str(Path(a.plans).resolve()),
           '--target', str(meta)]
    if carried:
        f = Path(f'{base}.carry.json')
        f.write_text(json.dumps(model_carry(carried)), encoding='utf-8')
        cmd += ['--carry', str(f)]
    spec = last_json(cmd, timeout=3600)
    return script_with(spec['plan'], Path(f'{base}.js')), '' if spec['years'] is not None else 'modelo não chega'


def play(seed, n, load, meta, carried, a, out):
    """One game. Returns (table row, save of the next game, what that save carries)."""
    base = out / f's{seed}-g{n}'
    nxt = Path(f'{base}.sav')
    script, note = script_for(n, meta, carried, a, base)
    settings, stop = a.settings, ['--stop-kittens', meta]
    if a.contracts:
        settings = json.dumps(dict(json.loads(settings), contract=a.contract_list[n - 1]))
    if a.by_script:   # the script resets by itself: its switch on and this game's goal in all four slots
        s = json.loads(settings)   # keeps the contract
        s['toggles'] = dict(s.get('toggles', {}), reset=True)
        s.update(autoReset=1, resetAt=[meta] * 4)
        settings, stop = json.dumps(s), ['--script-reset']
    args = ['--script', script, '--settings', settings, '--seed', seed + 1000 * (n - 1), '--ticks', a.years * 4000,
            *stop, '--save-out', f'{base}-fim.sav', '--reset-out', nxt]
    if load:
        args += ['--load', load]
    if a.stall:
        args += ['--stall-years', a.stall, '--stall-until', meta]
    if a.save_years:
        args += ['--save-years', a.save_years, '--save-years-out', base]
    d = corerun(*args)
    dead = d['deaths'] - d['startDeaths']
    done = d['reset']['done']
    after = corerun('--load', nxt, '--ticks', 0, '--no-script') if done else None
    c = after['carry'] if done else d['carry']
    stalled = d['stopped'] == 'stall'
    fim = 'morte' if dead else 'erro' if d['errors'] else 'ok' if done else 'travou' if stalled else 'sem-meta'
    if stalled:
        s = d['stall']
        note = f'travou no ano {s["year"]} com {s["kittens"]} gatinhos (máximo {s["best"]} desde o ano {s["since"]})'
    row = {'sem': seed, 'partida': n, 'meta': meta, 'anos': d['year'], 'gatinhos': d['kittens'],
           'paragon+': round(d['reset']['paragonGain']), 'paragon': round(c['paragon']), 'queimado': round(c['burned']),
           'TT': c['tt'], 'worship': d['carry']['worship'], 'epifania': c['epiphany'], 'perks': len(c['perks']) or '-',
           'mortes': dead, 'quem': d['reset'].get('by', '-'), 'fim': fim, 'nota': note, 'erros': d['errors'], 'resets': c['resets'],
           'ano_depois': after['year'] if done else None}
    return row, nxt, c


def journey(seed, a, targets, out):
    rows, load, carried, total = [], None, None, 0
    if a.start:
        load = Path(a.start).resolve() / f's{seed}.sav'
        carried = corerun('--load', load, '--ticks', 0, '--no-script')['carry']
    for n in range(a.start_run, a.start_run + a.runs):
        meta = a.contract_list[n - 1]['minKittens'] if a.contracts else targets[min(n, len(targets)) - 1]
        try:
            row, load, carried = play(seed, n, load, meta, carried, a, out)
        except Exception as e:   # this seed stops here; the others go on
            rows.append({'sem': seed, 'partida': n, 'meta': meta, 'fim': 'erro', 'erros': [str(e)[-600:]], 'mortes': 0})
            break
        total += row['anos']
        row['acum'] = total
        rows.append(row)
        if row['fim'] != 'ok':
            break
    return rows


def show(v):
    if v is None:
        return '-'
    if isinstance(v, float):
        return f'{v / 1000:.1f}K' if v >= 1000 else f'{v:.4g}'
    return str(v)


def shed_check(out):
    """A forged `shed` in the progress: dropped next to the new game, kept next to the save it came from."""
    bad = []
    for label, save, want in (('jogo novo', out / 's1-g1.sav', {}), ('mesmo jogo', out / 's1-g1-fim.sav', {'calciner': 5})):
        ls = Path(f'{save}.ls')
        if not ls.exists():
            return [f'shed: falta {ls.name}']
        copy = out / f'shed-{save.name}'
        shutil.copy(save, copy)
        Path(f'{copy}.ls').write_text(json.dumps(dict(json.loads(ls.read_text(encoding='utf-8')), shed={'calciner': 5})),
                                      encoding='utf-8')
        got = json.loads(corerun('--load', copy, '--ticks', 20, '--eval', 'global.kgAuto.mem.shed')['eval'] or 'null')
        print(f'shed, {label}: {got}')
        if got != want:
            bad.append(f'shed {label}: esperado {want}, veio {got}')
    return bad


def main():
    for s in (sys.stdout, sys.stderr):
        s.reconfigure(encoding='utf-8', errors='replace')
    ap = argparse.ArgumentParser()
    ap.add_argument('--runs', type=int, default=2)
    ap.add_argument('--targets', default='130,170,220,320')
    ap.add_argument('--seeds', type=int, default=3)
    ap.add_argument('--first', type=int, default=1)
    ap.add_argument('--plans', default='')
    ap.add_argument('--settings', default=SETTINGS)
    ap.add_argument('--script', default='', help='default: kittens-auto.js')
    ap.add_argument('--contracts', default='', help='JSON list, one contract per run; sets the goal (minKittens)')
    ap.add_argument('--stall', type=int, default=150, help='years without a new kitten maximum; 0 = off')
    ap.add_argument('--save-years', default='', help='e.g. 100,200: saves s{seed}-g{n}_y100.txt in the output folder')
    ap.add_argument('--years', type=int, default=1500)
    ap.add_argument('--start', default='')
    ap.add_argument('--start-run', type=int, default=1)
    ap.add_argument('--out', default='')
    ap.add_argument('--jobs', type=int, default=5)
    ap.add_argument('--check', action='store_true')
    ap.add_argument('--by-script', dest='by_script', action='store_true', default=True)
    ap.add_argument('--by-corerun', dest='by_script', action='store_false')
    a = ap.parse_args()
    if a.script and a.plans:
        ap.error('--script não combina com --plans (as listas só valem para o kittens-auto.js)')
    if a.check:
        a.runs, a.targets, a.seeds, a.start, a.plans, a.contracts = 2, '40,45', 1, '', '', ''
        a.first, a.start_run = 1, 1
        a.by_script = False   # the script only takes goals of 70 kittens or more
    if a.settings.endswith('.json'):
        a.settings = Path(a.settings).read_text(encoding='utf-8')
    targets = [int(x) for x in a.targets.split(',')]
    a.contract_list = json.loads(Path(a.contracts).read_text(encoding='utf-8')) if a.contracts else []
    if a.contracts and a.start_run + a.runs - 1 > len(a.contract_list):
        ap.error(f'{a.contracts} tem {len(a.contract_list)} contratos; falta o da run {len(a.contract_list) + 1}')
    out = Path(a.out or ROOT / 'tools/harness/saves/local/jornada' / time.strftime('%Y%m%d-%H%M%S')).resolve()
    out.mkdir(parents=True, exist_ok=True)

    seeds = range(a.first, a.first + a.seeds)
    progress.plan(a.seeds * a.runs)
    with ThreadPoolExecutor(a.jobs) as pool:
        rows = [r for rs in pool.map(lambda s: journey(s, a, targets, out), seeds) for r in rs]

    lines = ['  '.join(COLS)]
    for r in rows:
        lines.append('  '.join(show(r.get(k)).rjust(len(k)) for k in COLS) + ('  ' + r['nota'] if r.get('nota') else ''))
        lines += [f'    erro: {e}' for e in r.get('erros', [])[:2]]
    for n in range(a.start_run, a.start_run + a.runs):
        ok = [r for r in rows if r['partida'] == n and r['fim'] == 'ok']
        if ok:
            lines.append(f'mediana partida {n}: {statistics.median(r["anos"] for r in ok):g} anos, '
                         f'acumulado {statistics.median(r["acum"] for r in ok):g} ({len(ok)}/{a.seeds} ok)')
        else:
            lines.append(f'mediana partida {n}: - (0/{a.seeds} ok)')
    print('\n'.join(lines))

    bad = [f's{r["sem"]} g{r["partida"]}: {r["fim"]}' for r in rows if r['fim'] != 'ok']
    if a.check and not bad:
        if [r['resets'] for r in rows] != [1, 2] or any(r['ano_depois'] != 0 for r in rows):
            bad.append(f'encadeamento: resets {[r["resets"] for r in rows]} ano {[r["ano_depois"] for r in rows]}')
        bad += shed_check(out)
        print('\n'.join(bad))
    full = [r['acum'] for r in rows if r['partida'] == a.start_run + a.runs - 1 and r['fim'] == 'ok']
    summary = (f'JORNADA: {"FAIL" if bad else "PASS"} partidas={a.runs} sementes={a.seeds} '
               f'anos={f"{statistics.median(full):g}" if full else "-"} mortes={sum(r["mortes"] for r in rows)}')
    print(summary)
    (out / 'resumo.json').write_text(json.dumps({'args': vars(a), 'linhas': rows, 'tabela': lines, 'falhas': bad,
                                                 'resumo': summary}, ensure_ascii=False, indent=1), encoding='utf-8')
    raise SystemExit(1 if bad else 0)


if __name__ == '__main__':
    main()
