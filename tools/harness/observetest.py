#!/usr/bin/env python3
"""observetest.py - "Observe only" does nothing: 50 years with the script watching must end exactly like 50 years
without any script (same seed), from a new game and from an advanced save.

  python tools/harness/observetest.py [--years 50] [--seed 1]
"""
import argparse, json, subprocess, sys
from pathlib import Path
import progress

H = Path(__file__).resolve().parent
ROOT = H.parent.parent
EVAL = ("JSON.stringify({t:[game.calendar.year,game.calendar.season,game.calendar.day],dead:game.deadKittens,"
        "res:game.resPool.resources.map(r=>[r.name,r.value]),bld:game.bld.buildingsData.map(b=>[b.name,b.val,b.on]),"
        "jobs:game.village.jobs.map(j=>[j.name,j.value]),kittens:game.village.getKittens(),"
        "done:[game.science.techs,game.workshop.upgrades,game.science.policies].map(l=>l.filter(x=>x.researched).map(x=>x.name)),"
        "rel:[game.religion.faith,game.religion.faithRatio,game.religion.religionUpgrades.map(x=>x.val)]})")


def game(seed, ticks, extra):
    cmd = ['node', str(ROOT / 'tools' / 'core' / 'corerun.js'), '--fast-core', '--seed', str(seed), '--ticks', str(ticks),
           '--eval', EVAL, *extra]
    p = subprocess.run(cmd, capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=3600)
    try:
        return json.loads(p.stdout.strip().splitlines()[-1])
    except Exception:
        return {'crash': (p.stderr or p.stdout or 'no output')[-300:]}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--years', type=int, default=50)
    ap.add_argument('--seed', type=int, default=1)
    a = ap.parse_args()
    starts = {'new game': [], 'y200': ['--load', str(H / 'saves' / 'y200.txt')]}
    progress.plan(2 * len(starts))
    ok = True
    for name, load in starts.items():
        plain = game(a.seed, a.years * 4000, load + ['--no-script'])
        watch = game(a.seed, a.years * 4000, load + ['--settings', '{"observeOnly":true}'])
        if 'crash' in plain or 'crash' in watch:
            ok = False
            print(f"{name}: CRASH {plain.get('crash') or watch.get('crash')}")
            continue
        x, y = (json.loads(json.loads(r['eval'])) for r in (plain, watch))
        diff = [k for k in x if x[k] != y[k]]
        ok = ok and not diff and not watch['errors'] and not watch['log']
        print(f"{name}: {a.years} years, script actions {len(watch['log'])}, game differences {diff or 'none'},"
              f" errors {len(watch['errors'])}{' ' + watch['errors'][0][:120] if watch['errors'] else ''}")
    print('PASS' if ok else 'FAIL')
    sys.exit(0 if ok else 1)


if __name__ == '__main__':
    main()
