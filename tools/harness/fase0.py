#!/usr/bin/env python3
"""fase0.py - Phase 0 of docs/CAMINHO_RAPIDO.md: optimized plan (follower) vs V2 on the same seeds, same day.
Usage: python tools/harness/fase0.py [--first-seed 101] [--seeds 12] [--years 800] [--jobs 10]
A game that does not reach 130 kittens counts as a failure and stays in the mean with the year ceiling."""
import argparse, json, os, re, shutil, statistics, subprocess
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

import ka

ROOT = Path(__file__).resolve().parents[2]
PROTO = ROOT / 'docs' / 'prototipo-plano-rapido'
OUT = ROOT / 'tools' / 'harness' / 'saves' / 'local' / 'fase0'  # follow.js writes a .log next to the plan
WINDOW = 25


def plan_game(seed, years, plan):
    p = subprocess.run(['node', str(PROTO / 'follow.js'), str(seed), str(plan), str(years), str(WINDOW)],
                       cwd=ROOT, capture_output=True, text=True, encoding='utf-8')
    m = re.search(r'^END seed \d+ year ([\d.]+) k (\d+) dead (\d+)', p.stdout, re.M)
    if p.returncode or not m:
        return {'crash': (p.stderr or p.stdout)[-300:]}
    return {'year': float(m[1]), 'k': int(m[2]), 'deaths': int(m[3]), 'errors': len(re.findall(r'^ERR ', p.stdout, re.M))}


def v2_game(seed, years):
    p = subprocess.run(['node', str(ROOT / 'tools' / 'core' / 'corerun.js'), '--seed', str(seed), '--ticks', str(years * 4000),
                        '--fast-core', '--cycle-every', '20', '--stop-when', 'k130'],
                       cwd=ROOT, capture_output=True, text=True, encoding='utf-8')
    if p.returncode:
        return {'crash': p.stderr[-300:]}
    o = json.loads(p.stdout.strip().splitlines()[-1])
    return {'year': o['ticksRun'] / 4000, 'k': o['kittens'], 'deaths': o['deaths'] - o['startDeaths'], 'errors': len(o['errors'])}


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--first-seed', type=int, default=101)
    ap.add_argument('--seeds', type=int, default=12)
    ap.add_argument('--years', type=int, default=800)
    ap.add_argument('--jobs', type=int, default=max(1, (os.cpu_count() or 2) - 2))
    a = ap.parse_args()
    OUT.mkdir(parents=True, exist_ok=True)
    plan = OUT / 'best1.plan'
    shutil.copyfile(PROTO / 'best1.plan', plan)
    seeds = list(range(a.first_seed, a.first_seed + a.seeds))
    elder = ka.eldermass()
    print(f'fase0: seeds {seeds[0]}-{seeds[-1]}, ceiling y{a.years}, window {WINDOW}, eldermass={elder}', flush=True)
    res = {}
    with ThreadPoolExecutor(a.jobs) as pool:
        futs = {}
        for s in seeds:
            futs[pool.submit(plan_game, s, a.years, plan)] = ('plan', s)
            futs[pool.submit(v2_game, s, a.years)] = ('v2', s)
        for f in as_completed(futs):
            side, s = futs[f]
            g = res[side, s] = f.result()
            print(f'  {side} seed {s}: {g}', flush=True)

    def ok(g):
        return 'crash' not in g and g['k'] >= 130

    def year(g):
        return g['year'] if ok(g) else a.years

    def cell(g):
        if 'crash' in g:
            return 'CRASH'
        return (f"{g['year']:.0f}" if ok(g) else f"FALHA (k{g['k']})") + f" / {g['deaths']}"

    print('\nseed | plan: year/deaths | V2: year/deaths | gain')
    gains = []
    for s in seeds:
        p, v = res['plan', s], res['v2', s]
        gains.append(year(v) - year(p))
        print(f'{s} | {cell(p)} | {cell(v)} | {gains[-1]:+.0f}')
    for side in ('plan', 'v2'):
        gs = [res[side, s] for s in seeds]
        print(f"{side}: mean year {statistics.mean(map(year, gs)):.1f}, reached 130 {sum(map(ok, gs))}/{len(gs)}, "
              f"deaths {sum(g.get('deaths', 0) for g in gs)}, crashes {sum('crash' in g for g in gs)}, "
              f"games with errors {sum(bool(g.get('errors')) for g in gs)}")
    mean = statistics.mean(gains)
    bad = sum(not ok(res['plan', s]) or res['plan', s]['deaths'] > 0 for s in seeds)
    verdict = 'PARA' if mean < 50 else 'SEGUE' if mean >= 100 and not bad else 'CORRIGIR E REPETIR UMA VEZ'
    print(f'mean gain {mean:+.1f} years, plan games with death or failure {bad}/{len(seeds)} -> {verdict}')
    print(f'eldermass={elder}' + ('' if elder == ka.eldermass() else ' (CHANGED during the run)'))


if __name__ == '__main__':
    main()
