#!/usr/bin/env python3
"""Long run in segments with a save at each boundary (cross-platform version of longrun.sh).
Usage: python tools/harness/longrun.py --seeds 1 2 --segments 4 [--ticks 400000] [--load SAVE]
Seeds run in parallel; segments run in order. Saves go to tools/harness/saves/long-s<seed>/y<year>.txt."""
import argparse, json, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
HERE = Path(__file__).resolve().parent
EVAL = ("(()=>{const b=game.bld,sp=window.kgAuto.state; return {kittens:game.village.getKittens(), "
        "happy:Math.round(game.village.happiness*100)/100, huts:b.get('hut').val, logH:b.get('logHouse').val, "
        "mansion:b.get('mansion').val, ships:Math.round(game.resPool.get('ship').value), techs:game.science.techs.filter(t=>t.researched).length, "
        "pol:game.science.policies.filter(p=>p.researched).length, target:sp.target&&sp.target.name, why:sp.target&&sp.target.why}})()")

def run_seed(seed, a):
    out = HERE / 'saves' / 'local' / f'long-s{seed}'  # local: ignored by git, so `git pull` never conflicts
    out.mkdir(parents=True, exist_ok=True)
    prev, lines, year0 = a.load, [], a.start_year
    for i in range(1, a.segments + 1):
        year = year0 + i * a.ticks // 4000
        cmd = [sys.executable, str(HERE / 'kg.py'), '--seed', str(seed), '--ticks', str(a.ticks), '--log', '0',
               '--save-out', str(out / f'y{year}.txt'), '--eval', EVAL] + (['--load', prev] if prev else [])
        res = subprocess.run(cmd, capture_output=True, text=True)
        ev = [l for l in res.stdout.splitlines() if l.startswith('EVAL:')]
        line = f"seed{seed} y{year} " + (ev[0][6:] if ev else 'ERROR ' + (res.stderr.strip().splitlines() or [''])[-1])
        print(line, flush=True); lines.append(line)
        prev = str(out / f'y{year}.txt')
    return lines

ap = argparse.ArgumentParser()
ap.add_argument('--seeds', type=int, nargs='+', default=[1, 2])
ap.add_argument('--segments', type=int, default=4)
ap.add_argument('--ticks', type=int, default=400000)
ap.add_argument('--load', help='start from this save instead of a fresh game')
ap.add_argument('--start-year', type=int, default=0, help='year of the --load save (for file names)')
a = ap.parse_args()
with ThreadPoolExecutor(len(a.seeds)) as ex:
    list(ex.map(lambda sd: run_seed(sd, a), a.seeds))
