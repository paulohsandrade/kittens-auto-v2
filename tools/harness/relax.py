#!/usr/bin/env python3
"""relax.py - follower with and without releasing held stock (env RELAX of follow.js), same plan and seeds.
Usage: python tools/harness/relax.py [--first-seed 101] [--seeds 8] [--years 800] [--jobs 10]"""
import argparse, os, shutil, statistics
from concurrent.futures import ThreadPoolExecutor

import fase0

OUT = fase0.ROOT / 'tools' / 'harness' / 'saves' / 'local' / 'relax'
VARIANTS = ('0', '0.5', '1')


def game(args):
    factor, seed, years = args
    plan = OUT / f'champion-{factor}.plan'
    env = dict(os.environ, RELAX=factor)
    old = fase0.subprocess.run
    p = old(['node', str(fase0.PROTO / 'follow.js'), str(seed), str(plan), str(years), str(fase0.WINDOW)],
            cwd=fase0.ROOT, capture_output=True, text=True, encoding='utf-8', env=env)
    m = fase0.re.search(r'^END seed \d+ year ([\d.]+) k (\d+) dead (\d+)', p.stdout, fase0.re.M)
    if p.returncode or not m:
        return {'year': years, 'k': 0, 'deaths': 0, 'crash': (p.stderr or p.stdout)[-300:]}
    return {'year': float(m[1]), 'k': int(m[2]), 'deaths': int(m[3])}


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--first-seed', type=int, default=101)
    ap.add_argument('--seeds', type=int, default=8)
    ap.add_argument('--years', type=int, default=800)
    ap.add_argument('--jobs', type=int, default=max(1, (os.cpu_count() or 2) - 2))
    a = ap.parse_args()
    OUT.mkdir(parents=True, exist_ok=True)
    for f in VARIANTS:
        shutil.copyfile(fase0.PROTO / 'fase2' / 'champion.plan', OUT / f'champion-{f}.plan')
    seeds = range(a.first_seed, a.first_seed + a.seeds)
    with ThreadPoolExecutor(a.jobs) as pool:
        res = {f: list(pool.map(game, [(f, s, a.years) for s in seeds])) for f in VARIANTS}
    for i, s in enumerate(seeds):
        print(f'seed {s}: ' + ' | '.join(f"r{f}: y{res[f][i]['year']:.0f} k{res[f][i]['k']} d{res[f][i]['deaths']}" for f in VARIANTS))
    for f, gs in res.items():
        crash = [g['crash'] for g in gs if 'crash' in g]
        print(f"RELAX={f}: mean year {statistics.mean(g['year'] if g['k'] >= 130 else a.years for g in gs):.1f}, "
              f"reached 130 {sum(g['k'] >= 130 for g in gs)}/{len(gs)}, deaths {sum(g['deaths'] for g in gs)}, crashes {len(crash)}")
        if crash:
            print('  ' + crash[0])


if __name__ == '__main__':
    main()
