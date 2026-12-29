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


def levers(runs, free, jobs, per, other):
    """Same chain with geologists, their drills, calciners and oxidation; picks the number of calciners."""
    def med(get):
        return median(v for v in (get(r['lever']) for r in runs) if v is not None)
    per_geo, auto = med(lambda x: x['perGeo']), med(lambda x: x['auto'])
    keys = {k for r in runs for part in ('upgrades', 'calciner') for k in r['lever'][part]}
    up = {k: med(lambda x: x['upgrades'].get(k, 0)) for k in keys}
    one = {k: med(lambda x: x['calciner'].get(k, 0)) for k in keys}
    # a calciner a year with oxidation: iron, titanium (times the autoprod bonus); oil and minerals it eats
    iron, titanium, oil, minerals = .15 * 1.95 * 4000 * auto, .0005 * 3.85 * 4000 * auto, .024 * 4000, 1.5 * 4000

    def solve(n):
        units = sum(1.15 ** i for i in range(n))
        extra = lambda k: up.get(k, 0) + one.get(k, 0) * units
        workers = free - n * minerals / per['minerals']
        work = sum((jobs[j] + extra(j)) / per[j] for j in jobs)
        need = {k: v + extra(k) for k, (v, _) in other.items()}
        rate = {k: r for k, (_, r) in other.items()}
        rate['iron'] += n * iron
        rate['titanium'] += n * titanium
        rate['oil'] -= n * oil
        coal, passive = need.pop('coal'), rate.pop('coal')
        t_work = work / workers
        if coal > passive * t_work:
            t_work = (work + coal / per_geo) / (workers + passive / per_geo)
        years = {k: need[k] / rate[k] if rate[k] > 0 else float('inf') for k in need}
        years['work (with geologists)'] = t_work
        total = max(years.values())
        geo = max(0, coal - passive * total) / total / per_geo
        return total, n, years, geo

    total, n, years, geo = min(solve(n) for n in range(61))
    print(f'with geologists, drills and oxidation: {n} calciners, {geo:.0f} geologists on average'
          f' ({per_geo:,.0f} coal per geologist a year); their power not counted')
    for k, v in sorted(years.items(), key=lambda x: -x[1]):
        print(f'  {k}: {v:,.0f} years')
    print(f'BUDGET WITH LEVERS: {total:,.0f} years')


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
    levers(runs, free, {n: need for _, n, need, _, _ in people}, {n: rate for _, n, _, rate, _ in people},
           {n: (need, rate) for _, n, need, rate, _ in rows if need is not None})
    r = runs[0]
    print('chain (seed', a.first, '):', ', '.join(r['list']))
    print('crafts (seed', a.first, '):', ', '.join(f'{k} {v:,.0f}' for k, v in sorted(r['craft'].items())))
    print(f'median year at 130: {median(x["year"] for x in runs):.0f}; science cap {median(x["sciMax"] for x in runs):,.0f} '
          f'(biggest single price 185,000); ships {median(x["ships"] for x in runs):.0f}')
    worst = rows[0]
    print(f'BUDGET: bottleneck {worst[1]}, {fmt(worst[0])}')


if __name__ == '__main__':
    main()
