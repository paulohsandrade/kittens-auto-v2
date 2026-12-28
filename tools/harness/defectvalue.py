#!/usr/bin/env python3
"""defectvalue.py - years to 130 kittens: the script as is x one variant per defect seen at year 109 (settings.params).
Usage: python tools/harness/defectvalue.py [n seeds, from 101; default 8] [variant ...]   (default: all variants)"""
import json, os, statistics, subprocess, sys
from concurrent.futures import ThreadPoolExecutor

import fase0

YEARS = 800
VARIANTS = {
    'base': {},
    'surplus': {'surplus': True},                     # full wood/minerals/iron become beam/slab/plate
    'surplus+spare': {'surplus': True, 'side': 'spare'},  # and later entries spend what is nearly full
    'races-full': {'races': 'full'},                  # other races, only with overflowing gold
    'races-need': {'races': 'need'},
    'lead-engineer': {'leader': 'engineer'},
    'lead-scientist': {'leader': 'scientist'},
    'promote': {'promote': True},
    'resume': {'resume': True},                       # a lane for the next house, storage when a cap blocks
    'combined': {'promote': True, 'leader': 'engineer', 'surplus': True},   # the winners together
    'store': {'store': True},                         # storage from what the window does not claim
}


def game(args):
    name, seed = args
    p = subprocess.run(['node', 'tools/core/corerun.js', '--seed', str(seed), '--ticks', str(YEARS * 4000), '--fast-core',
                        '--cycle-every', '20', '--stop-when', 'k130', '--log', '0',
                        '--settings', json.dumps({'params': VARIANTS[name]}), '--eval', 'kgAuto.state.count'],
                       cwd=fase0.ROOT, capture_output=True, text=True, encoding='utf-8')
    if p.returncode:
        return {'year': YEARS, 'k': 0, 'deaths': 0, 'errors': 1, 'count': {}}
    o = json.loads(p.stdout.strip().splitlines()[-1])
    return {'year': o['ticksRun'] / 4000 if o['kittens'] >= 130 else YEARS, 'k': o['kittens'],
            'deaths': o['deaths'] - o['startDeaths'], 'errors': len(o['errors']), 'count': json.loads(o['eval'])}


if __name__ == '__main__':
    n = int(sys.argv[1]) if len(sys.argv) > 1 else 8
    names = ['base'] + [v for v in sys.argv[2:] or VARIANTS if v != 'base']
    seeds = range(101, 101 + n)
    with ThreadPoolExecutor(max(1, (os.cpu_count() or 2) - 2)) as pool:
        res = dict(zip(names, (list(g) for g in zip(*[iter(pool.map(game, [(v, s) for v in names for s in seeds]))] * n))))
    base = res['base']
    for v, gs in res.items():
        gain = [b['year'] - g['year'] for b, g in zip(base, gs)]
        count = ' '.join(f"{z}={statistics.mean(g['count'].get(z, 0) for g in gs):.0f}"
                         for z in ('store', 'races', 'leader', 'promote', 'side', 'beam', 'slab'))
        print(f"{v:15} year {statistics.mean(g['year'] for g in gs):6.1f}  gain {statistics.mean(gain):+6.1f} "
              f"(wins {sum(x > 0 for x in gain)}/{n})  130: {sum(g['k'] >= 130 for g in gs)}/{n}  "
              f"deaths {sum(g['deaths'] for g in gs)}  errors {sum(g['errors'] for g in gs)}  | {count}")
