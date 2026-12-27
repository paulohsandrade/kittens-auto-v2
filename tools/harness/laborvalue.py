"""Compare labor rules (settings.params.labor) in the real script: tech years, kittens, deaths, years to 130.
Usage: python tools/harness/laborvalue.py [--first-seed N] [--seeds N] [--years N] [--load SAVE] [--k130] [rule ...]
Rules: base, or any of lead room faith joined with + (example: lead+room)"""
import argparse, json, os, subprocess
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
MS = ['theology', 'navigation', 'architecture', 'physics', 'archeology']


def run(job):
    rule, seed, a = job
    cmd = ['node', 'tools/core/corerun.js', '--fast-core', '--ticks', str(a.years * 4000), '--seed', str(seed), '--log', '0',
           '--settings', json.dumps({'params': {'labor': '' if rule == 'base' else rule}}),
           '--eval', '({ms: kgAuto.state.msYears, faith: game.religion.faith, tt: game.religion.transcendenceTier})']
    if a.load:
        cmd += ['--load', a.load]
    if a.k130:
        cmd += ['--cycle-every', '20', '--stop-when', 'k130']
    p = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True, encoding='utf-8')
    try:
        return rule, json.loads(p.stdout.strip().splitlines()[-1])
    except Exception:
        return rule, {'crash': (p.stderr or p.stdout)[-200:]}


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--first-seed', type=int, default=1)
    ap.add_argument('--seeds', type=int, default=4)
    ap.add_argument('--years', type=int, default=100)
    ap.add_argument('--load', default='')
    ap.add_argument('--k130', action='store_true')
    ap.add_argument('rules', nargs='*', default=['base'])
    a = ap.parse_args()
    with ThreadPoolExecutor(max(1, (os.cpu_count() or 2) - 2)) as ex:
        res = list(ex.map(run, [(r, s, a) for r in a.rules for s in range(a.first_seed, a.first_seed + a.seeds)]))
    for rule in a.rules:
        rs = [r for x, r in res if x == rule]
        bad = [r for r in rs if 'crash' in r]
        if bad:
            print(rule, 'CRASH', bad[0]['crash'])
            continue
        ev = [json.loads(r['eval']) if isinstance(r.get('eval'), str) else r.get('eval') or {} for r in rs]
        ms = []
        for m in MS:
            ys = [y for y in (e.get('ms', {}).get(m) for e in ev) if y is not None]
            ms.append(f"{m} " + (f"y{sum(ys) / len(ys):.0f}" if ys else '-') + ('' if len(ys) == len(rs) else f" ({len(ys)}/{len(rs)})"))
        k, yr = [r['kittens'] for r in rs], [r['ticksRun'] / 4000 for r in rs]
        print(f"{rule:16} years {sum(yr) / len(yr):.1f} {[round(y) for y in yr] if a.k130 else ''} kittens {sum(k) / len(k):.1f} {k} "
              f"deaths {sum(r['deaths'] - r['startDeaths'] for r in rs)} errors {sum(len(r['errors']) for r in rs)}")
        print(f"{'':16} " + ', '.join(ms) + f" | faith {sum(e.get('faith', 0) for e in ev) / len(ev):.0f}")
