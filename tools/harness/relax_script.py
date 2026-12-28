#!/usr/bin/env python3
"""relax_script.py - the real script, previous version vs working copy, to 130 kittens on the same seeds.
Usage: python tools/harness/relax_script.py [n seeds, from 101; default 8]   (needs saves/local/relax/before.js)"""
import json, os, statistics, subprocess, sys
from concurrent.futures import ThreadPoolExecutor

import fase0

SEEDS, YEARS = range(101, 101 + (int(sys.argv[1]) if len(sys.argv) > 1 else 8)), 800
SCRIPTS = {'before': 'tools/harness/saves/local/relax/before.js', 'after': 'kittens-auto.js'}


def game(args):
    name, seed = args
    p = subprocess.run(['node', 'tools/core/corerun.js', '--script', SCRIPTS[name], '--seed', str(seed), '--ticks', str(YEARS * 4000),
                        '--fast-core', '--cycle-every', '20', '--stop-when', 'k130'],
                       cwd=fase0.ROOT, capture_output=True, text=True, encoding='utf-8')
    if p.returncode:
        return {'year': YEARS, 'k': 0, 'deaths': 0, 'errors': 1}
    o = json.loads(p.stdout.strip().splitlines()[-1])
    return {'year': o['ticksRun'] / 4000, 'k': o['kittens'], 'deaths': o['deaths'] - o['startDeaths'], 'errors': len(o['errors'])}


with ThreadPoolExecutor(max(1, (os.cpu_count() or 2) - 2)) as pool:
    res = {n: list(pool.map(game, [(n, s) for s in SEEDS])) for n in SCRIPTS}
for i, s in enumerate(SEEDS):
    print(f'seed {s}: ' + ' | '.join(f"{n}: y{res[n][i]['year']:.0f} k{res[n][i]['k']} d{res[n][i]['deaths']}" for n in SCRIPTS))
for n, gs in res.items():
    print(f"{n}: mean year {statistics.mean(g['year'] if g['k'] >= 130 else YEARS for g in gs):.1f}, "
          f"reached 130 {sum(g['k'] >= 130 for g in gs)}/{len(gs)}, deaths {sum(g['deaths'] for g in gs)}, errors {sum(g['errors'] for g in gs)}")
