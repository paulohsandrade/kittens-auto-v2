#!/usr/bin/env python3
"""native-sim P7b2: same seed, same random stream, real game vs Node core; where do they first differ?
Usage (runner): python tools/harness/diverge.py [--seed 1] [--years 100] [--sides real ref fast] [--fine]
  --fine: one record per script cycle for the first 8000 ticks (no integrator: sides real real5 ref).
  real = kg.py (Chrome), real5 = same with the game's own 5-tick cache refresh, ref = Node core with one game.tick() per tick, fast = Node core with the integrator."""
import argparse, json, os, subprocess, sys, time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

H = Path(__file__).resolve().parent
ROOT = H.parent.parent
CMD = {'real': [sys.executable, str(H / 'kg.py'), '--json'],
       'real5': [sys.executable, str(H / 'kg.py'), '--json', '--cache-every', '5'],
       'ref': ['node', str(ROOT / 'tools' / 'core' / 'corerun.js'), '--engine', 'ref'],
       'fast': ['node', str(ROOT / 'tools' / 'core' / 'corerun.js')]}


def run(side, seed, years, scenario):
    args = ['--scenario', scenario, '--seed', str(seed), '--ticks', str(8000 if scenario == 'trace-fine' else years * 4000), '--log', '0', '--eval', 'game.__trace']
    r = subprocess.run(CMD[side] + args, capture_output=True, text=True, timeout=3600)
    try:
        out = json.loads(r.stdout.strip().splitlines()[-1])
        return json.loads(out['eval']), out
    except Exception:
        sys.exit(f'{side} failed: ' + (r.stderr or r.stdout)[-600:])


def diffs(x, y, field):
    a, b = x[field], y[field]
    if field in ('res', 'rate', 'max'):
        return [f'{k} {a.get(k, 0)}/{b.get(k, 0)}' for k in sorted(set(a) | set(b))
                if abs(a.get(k, 0) - b.get(k, 0)) > max(1 if field != 'rate' else 0.001, 0.01 * max(abs(a.get(k, 0)), abs(b.get(k, 0))))]
    if isinstance(a, dict):
        return [f'{k} {a.get(k, 0)}/{b.get(k, 0)}' for k in sorted(set(a) | set(b)) if a.get(k) != b.get(k)]
    if isinstance(a, list):
        return [f'-{k}' for k in a if k not in b] + [f'+{k}' for k in b if k not in a]
    return [] if a == b else [f'{a}/{b}']


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--seed', type=int, default=1)
    ap.add_argument('--years', type=int, default=100)
    ap.add_argument('--sides', nargs='+', default=['real', 'ref', 'fast'], choices=list(CMD))
    ap.add_argument('--fine', action='store_true')
    a = ap.parse_args()
    if a.fine and 'fast' in a.sides: a.sides = ['real', 'real5', 'ref']
    scenario = 'trace-fine' if a.fine else 'trace'
    if a.seed != 1: sys.exit('scenarios/trace.js hardcodes stream 1: only --seed 1')
    t0 = time.time()
    with ThreadPoolExecutor(len(a.sides)) as ex:
        got = dict(zip(a.sides, ex.map(lambda s: run(s, a.seed, a.years, scenario), a.sides)))
    out = ROOT / 'tools' / 'harness' / 'out'; out.mkdir(exist_ok=True)
    path = out / f"diverge-{time.strftime('%m%d-%H%M%S')}-{os.getpid()}.json"
    path.write_text(json.dumps({k: v[0] for k, v in got.items()}), encoding='utf-8')
    for s, (tr, o) in got.items():
        if o.get('errors'): print(f'{s} script errors: {o["errors"][:2]}')
    pairs = [(x, y) for i, x in enumerate(a.sides) for y in a.sides[i + 1:]]
    for x, y in pairs:
        print(f'== {x} vs {y}: first record that differs, per field ({x}/{y}) ==')
        found = []
        for field in ('day', 'rate', 'max', 'happy', 'target', 'calls', 'weather', 'observed', 'res', 'jobs', 'bld', 'upgrades', 'techs', 'kittens'):
            for n, (p, q) in enumerate(zip(got[x][0], got[y][0])):
                if field not in p: continue
                d = diffs(p, q, field)
                if d:
                    found.append((n, f'  y{p["y"]} s{p["s"]}' + (f' tick {p["n"]} day {p["day"]}' if 'n' in p else '') + f' {field}: ' + ', '.join(d[:8]))); break
            else:
                found.append((10 ** 9, f'  {field}: identical'))
        for _, line in sorted(found, key=lambda f: f[0]): print(line)
    if a.fine: print(f'[{time.time() - t0:.0f} s] traces: {path.relative_to(ROOT).as_posix()}'); return
    print('== every 10 years: techs/kittens/upgrades/observed ' + '  '.join(a.sides) + ' ==')
    by = {s: {(r['y'], r['s']): r for r in got[s][0]} for s in a.sides}
    for year in range(10, a.years + 1, 10):
        cells = []
        for s in a.sides:
            r = by[s].get((year - 1, 3)) or by[s].get((year, 0))
            cells.append(f"{len(r['techs'])}/{r['kittens']}/{len(r['upgrades'])}/{r['observed']}" if r else '-')
        print(f'y{year}: ' + '  '.join(cells))
    print(f'[{time.time() - t0:.0f} s] traces: {path.relative_to(ROOT).as_posix()}')


if __name__ == '__main__':
    main()
