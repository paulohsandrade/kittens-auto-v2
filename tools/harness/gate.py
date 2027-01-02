#!/usr/bin/env python3
"""Quality gate: run before every release (merge to main). One line per check, then PASS/FAIL.

  python tools/harness/gate.py            # check against tools/harness/baselines.json
  python tools/harness/gate.py --update   # after a release: store the new numbers as the baseline

Checks (all games run in parallel):
  load    the script loads in the real game and logs no errors
  fresh   fresh game, 200k ticks (~year 50), seeds 1-4: no deaths, avg kittens >= baseline - tolerance
  generic the brain names no game item and no run/kitten number (generic.py and its selftest)
  late    from saves/y200.txt, +200k ticks (~50 years), seeds 1-2: kittens grew (no stall), avg >= baseline - tol
"""
import argparse, json, subprocess, sys
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import progress

H = Path(__file__).resolve().parent
KG, BASE = H / 'kg.py', H / 'baselines.json'
TOL = 1.5  # kittens; seed noise is ~1-2

def run(args):
    out = subprocess.run([sys.executable, str(KG), '--json'] + args, capture_output=True, text=True, timeout=1200)
    try:
        return json.loads(out.stdout.strip().splitlines()[-1])
    except Exception:
        return {'crash': (out.stderr or out.stdout)[-300:]}

ap = argparse.ArgumentParser()
ap.add_argument('--update', action='store_true')
ap.add_argument('--ticks', type=int, default=200000)
a = ap.parse_args()
y200 = str(H / 'saves' / 'y200.txt')
jobs = {f'fresh{s}': ['--ticks', str(a.ticks), '--seed', str(s)] for s in range(1, 5)}
jobs.update({f'late{s}': ['--load', y200, '--ticks', str(a.ticks), '--seed', str(s)] for s in (1, 2)})
jobs['lateStart'] = ['--load', y200, '--ticks', '0', '--no-script']
progress.plan(sum(1 for j in jobs if j != 'lateStart'))  # lateStart runs 0 ticks
with ThreadPoolExecutor(len(jobs)) as ex:
    res = dict(zip(jobs, ex.map(run, jobs.values())))

fails, lines = [], []
def check(name, ok, msg):
    lines.append(f"{'ok  ' if ok else 'FAIL'} {name:6} {msg}")
    if not ok: fails.append(name)

crashed = [k for k, r in res.items() if 'crash' in r]
errs = sorted({e for k, r in res.items() for e in r.get('errors', [])})
vers = {r.get('scriptVersion') for k, r in res.items() if k != 'lateStart' and 'crash' not in r}
check('load', not crashed and not errs and None not in vers,
      f"version {vers} crashed {crashed} errors {errs[:2]}")
if crashed:
    print('\n'.join(lines)); print('FAIL'); sys.exit(1)

fresh = [res[f'fresh{s}'] for s in range(1, 5)]
late = [res['late1'], res['late2']]
avg = lambda rs: round(sum(r['kittens'] for r in rs) / len(rs), 2)
now = {'fresh': avg(fresh), 'late': avg(late), 'lateStart': res['lateStart']['kittens'],
       'deaths': sum(r['deaths'] for r in fresh) + sum(r['deaths'] - res['lateStart']['deaths'] for r in late)}
base = json.loads(BASE.read_text()) if BASE.exists() else None

if a.update:
    BASE.write_text(json.dumps(now, indent=1) + '\n'); print('baseline written:', now); sys.exit(0)

check('deaths', now['deaths'] == 0, f"{now['deaths']} kittens died")
b = base or {}
check('fresh', not base or now['fresh'] >= b['fresh'] - TOL,
      f"y50 avg {now['fresh']} (baseline {b.get('fresh')}) per seed {[r['kittens'] for r in fresh]}")
check('late', not base or now['late'] >= b['late'] - TOL,
      f"+50y avg {now['late']} (baseline {b.get('late')}) per seed {[r['kittens'] for r in late]}")
check('stall', min(r['kittens'] for r in late) > now['lateStart'], f"start {now['lateStart']} -> {[r['kittens'] for r in late]}")
gen = [subprocess.run([sys.executable, str(H / 'generic.py')] + x, capture_output=True, text=True, timeout=600)
       for x in (['--selftest'], [])]
bad = [l for g in gen if g.returncode for l in (g.stdout + g.stderr).strip().splitlines() if l != 'FAIL' and not l.startswith('aviso')]
ok = all(g.returncode == 0 for g in gen)
check('generic', ok, '; '.join(bad[:3]) if not ok else 'selftest ok, no item names or run numbers in the brain')
print('\n'.join(lines)); print('FAIL' if fails else 'PASS' + ('' if base else ' (no baseline yet: run --update)'))
sys.exit(1 if fails else 0)
