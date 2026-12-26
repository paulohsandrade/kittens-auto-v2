"""Compare follower variants (settings.params) on the fast core: kittens, deaths and tech years.
Usage: python tools/harness/queuevalue.py [--seeds N] [--ticks N] [--load SAVE] [variant ...]
Variants: base any spare sur any+sur spare+sur"""
import argparse, json, subprocess
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
ALL = ['base', 'any', 'spare', 'sur', 'any+sur', 'spare+sur']
MS = ['construction', 'navigation', 'goldOre']


def run(job):
    variant, seed, ticks, load = job
    parts = variant.split('+')
    params = {'side': next((p for p in parts if p in ('any', 'spare')), 'off'), 'surplus': 'sur' in parts}
    cmd = ['node', 'tools/core/corerun.js', '--fast-core', '--ticks', str(ticks), '--seed', str(seed),
           '--settings', json.dumps({'params': params}), '--eval', '({ms: kgAuto.state.msYears, n: kgAuto.state.count})', '--log', '0']
    if load:
        cmd += ['--load', load]
    out = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True, timeout=1500)
    try:
        return variant, json.loads(out.stdout.strip().splitlines()[-1])
    except Exception:
        return variant, {'crash': (out.stderr or out.stdout)[-200:]}


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--seeds', type=int, default=4)
    ap.add_argument('--ticks', type=int, default=400000)
    ap.add_argument('--load', default='')
    ap.add_argument('variants', nargs='*')
    a = ap.parse_args()
    jobs = [(v, s, a.ticks, a.load) for v in a.variants or ALL for s in range(1, a.seeds + 1)]
    with ThreadPoolExecutor(8) as ex:
        res = list(ex.map(run, jobs))
    for v in a.variants or ALL:
        rs = [r for x, r in res if x == v]
        bad = [r for r in rs if 'crash' in r]
        if bad:
            print(v, 'CRASH', bad[0]['crash'])
            continue
        ms = []
        for m in MS:
            ys = [json.loads(r['eval'])['ms'].get(m) for r in rs]
            ms.append(f"{m} y{sum(y for y in ys if y is not None) / len(ys):.0f}" if all(y is not None for y in ys) else f"{m} {sum(y is not None for y in ys)}/{len(ys)}")
        k = [r['kittens'] for r in rs]
        print(f"{v:10} kittens {sum(k) / len(k):.1f} {k} deaths {sum(r['deaths'] - r['startDeaths'] for r in rs)} errors {sum(len(r['errors']) for r in rs)} | " + ', '.join(ms))
        n = [json.loads(r['eval'])['n'] for r in rs]
        avg = lambda key: sum(c.get(key, 0) for c in n) / len(n)
        full = ', '.join(f"{z} {100 * avg('full_' + z) / max(1, avg('cycles')):.1f}%" for z in ('wood', 'minerals', 'iron', 'science'))
        print(f"{'':10} side buys {avg('side'):.0f}, surplus beam {avg('beam'):.0f} slab {avg('slab'):.0f} plate {avg('plate'):.0f} | time at max: {full}")
