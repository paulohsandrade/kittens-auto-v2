#!/usr/bin/env python3
"""defectvalue.py - years to 130 kittens: the script as is x one variant per defect seen at year 109 (settings.params).
Usage: python tools/harness/defectvalue.py [n seeds, from 101; default 8] [variant ...]   (default: all variants)"""
import json, os, statistics, subprocess, sys
from concurrent.futures import ThreadPoolExecutor

import fase0

YEARS = 800
SNAPS = '100,200,300,400,500,600,700'
# read-only picture of a game, to see where a stuck seed stops
LOOK = ('{y:game.calendar.year,k:game.village.getKittens(),mk:game.village.maxKittens,'
        'gold:Math.round(game.resPool.get("gold").value),sci:Math.round(game.resPool.get("science").value),'
        'register:game.workshop.get("register").researched,'
        'rank:game.village.leader?game.village.leader.rank:null,'
        'trait:game.village.leader?game.village.leader.trait.name:null,'
        'target:kgAuto.state.target&&kgAuto.state.target.name}')
VARIANTS = {
    'base': {},
    'surplus': {'surplus': True},                     # full wood/minerals/iron become beam/slab/plate
    'surplus+spare': {'surplus': True, 'side': 'spare'},  # and later entries spend what is nearly full
    'races-full': {'races': 'full'},                  # other races, only with overflowing gold
    'races-need': {'races': 'need'},
    'lead-engineer': {'leader': 'engineer'},
    'lead-scientist': {'leader': 'scientist'},
    'nopromote': {'promote': False},                  # promote is on by default: the script before 3.7.0
    'resume': {'resume': True},                       # a lane for the next house, storage when a cap blocks
    'combined': {'promote': True, 'leader': 'engineer', 'surplus': True},   # the winners together
    'store': {'store': True},                         # storage from what the window does not claim
    'goldfix': {'goldFix': True},                     # the two gold deadlocks alone (promote includes them)
}


def game(args):
    name, seed = args
    p = subprocess.run(['node', 'tools/core/corerun.js', '--seed', str(seed), '--ticks', str(YEARS * 4000), '--fast-core',
                        '--cycle-every', '20', '--stop-when', 'k130', '--log', '0',
                        '--settings', json.dumps({'params': VARIANTS[name]}), '--eval', 'kgAuto.state.count',
                        '--snap-years', SNAPS, '--snap', LOOK],
                       cwd=fase0.ROOT, capture_output=True, text=True, encoding='utf-8')
    if p.returncode:
        return {'year': YEARS, 'k': 0, 'deaths': 0, 'errors': 1, 'count': {}, 'snaps': []}
    o = json.loads(p.stdout.strip().splitlines()[-1])
    return {'year': o['ticksRun'] / 4000 if o['kittens'] >= 130 else YEARS, 'k': o['kittens'],
            'deaths': o['deaths'] - o['startDeaths'], 'errors': len(o['errors']), 'count': json.loads(o['eval']), 'snaps': o['snaps']}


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
    for v, gs in res.items():
        for s, b, g in zip(seeds, base, gs):
            if v == 'base':
                continue
            print(f"seed {s} {v}: year {g['year']:.1f} (base {b['year']:.1f}) k {g['k']} count {g['count'].get('promote', 0)}")
            if g['k'] < 130:
                for name, x in (('base', b), (v, g)):
                    for z in x['snaps']:
                        print(f"  {name:8} {json.dumps(z)}")
