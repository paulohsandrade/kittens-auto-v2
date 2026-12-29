"""V4 F4.1: the Moon budget from the 130-kitten saves of k130saves.py (read only, no ticks).
Usage: python tools/harness/budget.py [--seeds 20] [--first 301] [--jobs 10]"""
import argparse, json, subprocess
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from statistics import median

ROOT = Path(__file__).resolve().parents[2]
SAVES = ROOT / 'tools/harness/saves/local/k130'
JOBS = {'wood', 'minerals', 'science', 'manpower', 'furs'}
EVAL = (ROOT / 'tools/harness/budget.js').read_text(encoding='utf-8')
EVAL = EVAL[EVAL.index('(() =>'):].strip().rstrip(';')


def read(seed):
    p = subprocess.run(['node', str(ROOT / 'tools/core/corerun.js'), '--fast-core', '--seed', str(seed), '--no-script',
                        '--load', str(SAVES / f's{seed}.sav'), '--ticks', '0', '--eval', EVAL],
                       cwd=ROOT, capture_output=True, text=True)
    if p.returncode:
        raise RuntimeError(f'seed {seed}: {p.stderr[-400:]}')
    return json.loads(json.loads(p.stdout.strip().splitlines()[-1])['eval'])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--seeds', type=int, default=20)
    ap.add_argument('--first', type=int, default=301)
    ap.add_argument('--jobs', type=int, default=10)
    a = ap.parse_args()
    with ThreadPoolExecutor(a.jobs) as pool:
        runs = list(pool.map(read, range(a.first, a.first + a.seeds)))
    names = sorted({n for r in runs for n in r['need']})
    free = median(r['free'] for r in runs)
    people, rows = [], []
    for n in names:
        need = median(r['need'].get(n, 0) for r in runs)
        seen = [r['rate'][n] for r in runs if r['rate'].get(n) is not None]
        rate = median(seen) if seen else 0
        has = median(r['has'].get(n, 0) for r in runs)
        if n in JOBS:   # one kitten's rate: these share the city's workers
            people.append((need / rate, n, need, rate, has))
        else:
            rows.append((need / rate if rate > 0 else None, n, need, rate, has))
    rows.append((sum(p[0] for p in people) / free, f'work ({free:.0f} free kittens)', None, None, None))
    rows.sort(key=lambda x: -(x[0] if x[0] is not None else 1e99))
    fmt = lambda y: 'no source' if y is None else f'{y:,.1f} years' if y < 10 else f'{y:,.0f} years'
    print('each line runs at the same time as the others: need / per year = years (stock at 130)')
    for years, n, need, rate, has in rows:
        print(f'  {n}: {fmt(years)}' if need is None else f'  {n}: {need:,.0f} / {rate:,.0f} = {fmt(years)} (stock {has:,.0f})')
    for ky, n, need, rate, has in sorted(people, reverse=True):
        print(f'    work {n}: {need:,.0f} / {rate:,.0f} per kitten = {ky:,.0f} kitten-years (stock {has:,.0f})')
    r = runs[0]
    print('chain (seed', a.first, '):', ', '.join(r['list']))
    print('crafts (seed', a.first, '):', ', '.join(f'{k} {v:,.0f}' for k, v in sorted(r['craft'].items())))
    print(f'median year at 130: {median(x["year"] for x in runs):.0f}; science cap {median(x["sciMax"] for x in runs):,.0f} '
          f'(biggest single price 185,000); ships {median(x["ships"] for x in runs):.0f}')
    worst = rows[0]
    print(f'BUDGET: bottleneck {worst[1]}, {fmt(worst[0])}')


if __name__ == '__main__':
    main()
