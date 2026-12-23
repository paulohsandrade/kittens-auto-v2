#!/usr/bin/env python3
"""Compare settings variants on the same scenario. One line per variant.

  python3 tools/harness/bench.py --ticks 40000 --variants '{"base":{}, "noSupport":{"maxWaitSec":1e9}}'
  python3 tools/harness/bench.py --variants-file tools/harness/variants/early.json
"""
import argparse, json, os, subprocess, sys
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor

KG = Path(__file__).resolve().parent / 'kg.py'

def one(settings, a, seed):
    cmd = [sys.executable, str(KG)] + (['--load', a.load] if a.load else []) + ['--scenario', a.scenario, '--ticks', str(a.ticks), '--json', '--seed', str(seed), '--settings', json.dumps(settings)]
    out = subprocess.run(cmd, capture_output=True, text=True, timeout=900).stdout.strip().splitlines()
    return json.loads(out[-1])

def summarize(name, runs, a):
    if any(r is None for r in runs):
        return f'{name:14} ERROR (a run failed)'
    if a.seeds > 1:
        avg = lambda f: sum(f(r) for r in runs) / len(runs)
        return (f"{name:14} avg of {a.seeds}: kittens {avg(lambda r: r['kittens']):5.1f} dead {avg(lambda r: r['deaths']):4.1f} "
                f"techs {avg(lambda r: len(r['techs'])):4.1f} happy {avg(lambda r: r.get('happy', 0)):.2f} "
                f"logH {avg(lambda r: r['bld'].get('logHouse', 0)):4.1f} | kittens per seed {[r['kittens'] for r in runs]}")
    s = runs[0]
    b = s['bld']
    return (f"{name:14} y{s['year']:<3} kittens {s['kittens']:>3}/{s['maxKittens']:<3} dead {s['deaths']:<3} techs {len(s['techs']):<3}"
            f" happy {s.get('happy',0):<4} huts {b.get('hut',0):<2} logH {b.get('logHouse',0):<3} lib {b.get('library',0):<3} fields {b.get('field',0):<3} wood {s['wood']}")

def safe_one(settings, a, seed):
    try:
        return one(settings, a, seed)
    except Exception:
        return None

ap = argparse.ArgumentParser()
ap.add_argument('--scenario', default='fresh')
ap.add_argument('--load', help='start every run from this save file')
ap.add_argument('--ticks', type=int, default=40000)
ap.add_argument('--variants', default='{"base":{}}')
ap.add_argument('--variants-file')
ap.add_argument('--parallel', type=int, default=max(1, (os.cpu_count() or 2) - 1), help='parallel games (default: CPU threads - 1)')
ap.add_argument('--seeds', type=int, default=1, help='average over seeds 1..N (deterministic randomness)')
a = ap.parse_args()
variants = json.loads(Path(a.variants_file).read_text()) if a.variants_file else json.loads(a.variants)
# Every (variant, seed) pair runs in parallel, so all CPU threads stay busy.
jobs = [(name, settings, seed) for name, settings in variants.items() for seed in range(1, a.seeds + 1)]
with ThreadPoolExecutor(a.parallel) as ex:
    results = list(ex.map(lambda j: safe_one(j[1], a, j[2]), jobs))
by = {}
for (name, _, _), r in zip(jobs, results):
    by.setdefault(name, []).append(r)
for name in variants:
    print(summarize(name, by[name], a), flush=True)
