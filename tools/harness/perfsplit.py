#!/usr/bin/env python3
"""Where the CPU of a core game to 130 kittens goes (docs/plans/perf-throughput.md). Same segment chain as `ka.py long --core`.
Usage: perfsplit.py [--seeds 1] [--every 100] [--par 11] [--segments 8] [--ticks 400000] [--prof] [--node-args "--x --y"] [--load SAVE] [--set k=v]
Per segment: wall, boot, game core, script, exit/IPC; total per game. --prof also ranks functions (perfsplit.js)."""
import argparse, json, os, subprocess, sys, time, shutil
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
H = Path(__file__).resolve().parent; sys.path.insert(0, str(H))
import ka
ap = argparse.ArgumentParser()
ap.add_argument('--seeds', type=int, nargs='+', default=[1]); ap.add_argument('--every', type=int, default=100)
ap.add_argument('--par', type=int, default=max(1, min(11, (os.cpu_count() or 2) - 1))); ap.add_argument('--segments', type=int, default=8); ap.add_argument('--ticks', type=int, default=400000)
ap.add_argument('--prof', action='store_true'); ap.add_argument('--node-args', default=''); ap.add_argument('--load', default=''); ap.add_argument('--set', default='')
ap.add_argument('--fast-core', action='store_true')
ap.add_argument('--top', type=int, default=30); ap.add_argument('--tag', default='p')
a = ap.parse_args()
D = H / 'out' / 'perf' / a.tag; shutil.rmtree(D, ignore_errors=True); D.mkdir(parents=True)

def game(seed):
    prev, rows = (['--load', a.load] if a.load else []), []
    for i in range(1, a.segments + 1):
        sv = D / f's{seed}-{i}.txt'
        cmd = ['node'] + a.node_args.split() + (['--cpu-prof', '--cpu-prof-interval', '1000', '--cpu-prof-dir', str(D / f'prof{seed}')] if a.prof else []) + \
              [str(ka.ROOT / 'tools/core/corerun.js')] + prev + ['--seed', str(seed), '--ticks', str(a.ticks), '--log', '0', '--save-out', str(sv),
               '--eval', ka.EVAL_LONG, '--settings', json.dumps(ka.parse_set(a.set)), '--stop-kittens', '130', '--cycle-every', str(a.every)] + (['--fast-core'] if a.fast_core else [])
        t = time.time(); r = subprocess.run(cmd, capture_output=True, text=True); w = time.time() - t
        if r.returncode: rows.append(None); print('CRASH', r.stderr[-300:]); break
        t = time.time(); j = json.loads(r.stdout.strip().splitlines()[-1]); js = time.time() - t; T = j['timing']
        rows.append(dict(seg=i, year=j['year'], kit=j['kittens'], dead=j['deaths'], ticks=j['ticksRun'], wall=w, script=T['cycleMs'] / 1e3, core=(T['ticksMs'] - T['cycleMs']) / 1e3,
                         boot=(T['totalMs'] - T['ticksMs']) / 1e3, proc=w - T['totalMs'] / 1e3, json=js))
        prev = ['--load', str(sv)]
        if j['kittens'] >= 130: break
    return rows

t0 = time.time(); K = ('wall', 'core', 'script', 'boot', 'proc', 'json')
with ThreadPoolExecutor(a.par) as ex: res = list(ex.map(game, a.seeds))
tot = dict.fromkeys(K, 0); cyc = 0
for s, rows in zip(a.seeds, res):
    rows = [r for r in rows if r]
    for r in rows:
        n = r['ticks'] / a.every; cyc += n
        if len(a.seeds) == 1: print(f"s{s} seg{r['seg']} y{r['year']} kit {r['kit']} cycles {n:.0f} | " + ' '.join(f"{k} {r[k]:.2f}" for k in K) + f" | us/cycle {1e6 * r['script'] / n:.0f}, core us/tick {1e6 * r['core'] / r['ticks']:.1f}")
        for k in K: tot[k] += r[k]
    print(f"s{s}: end y{rows[-1]['year']} kit {rows[-1]['kit']} dead {rows[-1]['dead']} segs {len(rows)} wall {sum(r['wall'] for r in rows):.1f} s")
n = len(res); W = time.time() - t0
print(f"PER GAME (n={n}, par {a.par}): cycles {cyc / n:.0f} | " + ' | '.join(f"{k} {tot[k] / n:.2f} s ({100 * tot[k] / tot['wall']:.1f}%)" for k in K))
print(f"total wall {W:.0f} s = {3600 * n / W:.0f} games/h")
if a.prof:
    fs = [str(p) for p in D.rglob('*.cpuprofile')]
    r = subprocess.run(['node', str(H / 'perfsplit.js')] + fs + ['--top', str(a.top)], capture_output=True, text=True)
    (D / 'split.txt').write_text(r.stdout, encoding='utf-8'); print(r.stdout[:200] + (r.stderr[-300:]))
