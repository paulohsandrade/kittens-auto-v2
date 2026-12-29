#!/usr/bin/env python3
"""stuck.py - read-only picture of one game, base x variant, to see why one stops.
Usage: python tools/harness/stuck.py [seed] [variant] [year]   (default: 111 nopromote 420)"""
import json, subprocess, sys

import defectvalue
import fase0

DUMP = ('(()=>{const r=n=>game.resPool.get(n),f=x=>Math.round(x*1000)/1000;'
        'const o={year:game.calendar.year,k:game.village.getKittens(),mk:game.village.maxKittens,happiness:f(game.village.happiness),state:kgAuto.state,res:{},bld:{},jobs:{}};'
        'for(const x of game.resPool.resources)if(x.value>0||x.maxValue>0)o.res[x.name]=[f(x.value),f(x.maxValue),f(x.perTickCached||0)];'
        'for(const b of game.bld.buildingsData){const m=game.bld.get(b.name);if(m.val)o.bld[b.name]=[m.val,m.on]}'
        'for(const j of game.village.jobs)if(j.value)o.jobs[j.name]=j.value;'
        'o.zebras=game.diplomacy.get("zebras").unlocked;'
        'o.huts=game.workshop.get("concreteHuts").prices;return o})()')

if __name__ == '__main__':
    seed = sys.argv[1] if len(sys.argv) > 1 else '111'
    variant = sys.argv[2] if len(sys.argv) > 2 else 'nopromote'
    year = int(sys.argv[3]) if len(sys.argv) > 3 else 420
    for name in ('base', variant):
        p = subprocess.run(['node', 'tools/core/corerun.js', '--seed', seed, '--ticks', str(year * 4000), '--fast-core',
                            '--cycle-every', '20', '--stop-when', 'k130', '--log', '40',
                            '--settings', json.dumps({'params': defectvalue.VARIANTS[name]}), '--eval', DUMP],
                           cwd=fase0.ROOT, capture_output=True, text=True, encoding='utf-8')
        if p.returncode:
            print(name, 'ERROR', p.stderr[-800:])
            continue
        o = json.loads(p.stdout.strip().splitlines()[-1])
        d = json.loads(o['eval'])
        print(f"== {name}")
        for k, v in d.items():
            print(f"{k}: {json.dumps(v)}")
        print('log:', json.dumps(o['log'][:12]))
