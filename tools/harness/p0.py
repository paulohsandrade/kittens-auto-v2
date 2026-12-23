#!/usr/bin/env python3
"""P0 profile spike (docs/plans/native-sim.md): cost of one script cycle, split into the script's own JS vs game/native code it calls.
Usage: python tools/harness/p0.py SAVE [--ticks N] [--every 20]
Prints: wall ms, cycles, us/cycle, and the CPU time inside cycle() split by file (kittens-auto.js self vs game.js etc vs native)."""
import argparse, json, sys, collections
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import kg
from playwright.sync_api import sync_playwright

ap = argparse.ArgumentParser()
ap.add_argument('save'); ap.add_argument('--ticks', type=int, default=10000); ap.add_argument('--every', type=int, default=20); ap.add_argument('--no-prof', action='store_true')
a = ap.parse_args()
with sync_playwright() as p:
    b = kg.launch_browser(p)
    page = b.new_page(); page.route('**/*', kg.route_local)
    page.add_init_script('localStorage.setItem(%s, %s);' % (json.dumps(kg.SAVE_KEY), json.dumps(Path(a.save).read_text())))
    kg.boot(page, 'fresh', True, {})
    cdp = page.context.new_cdp_session(page)
    if not a.no_prof: cdp.send('Profiler.enable'); cdp.send('Profiler.setSamplingInterval', {'interval': 100}); cdp.send('Profiler.start')
    r = page.evaluate(kg.RUN_JS, {'from': 0, 'ticks': a.ticks, 'cycleEvery': a.every, 'useScript': True, 'reportEvery': 0})
    prof = None if a.no_prof else cdp.send('Profiler.stop')['profile']; b.close()
cycles = a.ticks // a.every
if a.no_prof:
    print(f"NOPROF save={Path(a.save).name} ticks={a.ticks} wall_ms={r['ms']} cycles={cycles} cycleMs={r['cycleMs']} us_per_cycle={1000*r['cycleMs']/max(1,cycles):.0f} ms_per_20ticks_game={(r['ms']-r['cycleMs'])/(a.ticks/20):.2f} year={r['year']}"); sys.exit(0)
nodes = {n['id']: n for n in prof['nodes']}
parent = {c: n['id'] for n in prof['nodes'] for c in n.get('children', [])}
selft = collections.Counter()
for sid, dt in zip(prof['samples'], prof['timeDeltas']): selft[sid] += dt
def under_cycle(i):
    while i in parent:
        cf = nodes[i]['callFrame']
        if cf['functionName'] == 'cycle' and cf['url'].endswith('kittens-auto.js'): return True
        i = parent[i]
    return False
byfile = collections.Counter(); tot = 0
for nid, t in selft.items():
    if not under_cycle(nid): continue
    cf = nodes[nid]['callFrame']; f = cf['url'].split('/')[-1] or '(native)'
    byfile[f if f.endswith('.js') else '(native/' + (cf['functionName'] or '?') + ')'] += t; tot += t
cycles = a.ticks // a.every
print(f"save={Path(a.save).name} ticks={a.ticks} wall_ms={r['ms']} cycles={cycles} cycleMs={r['cycleMs']} us_per_cycle={1000*r['cycleMs']/max(1,cycles):.0f} year={r['year']}")
print(f"profiled cycle time: {tot/1000:.0f} ms ({tot/max(1,cycles):.0f} us/cycle); by file:")
for k, v in byfile.most_common(8): print(f"  {100*v/max(1,tot):5.1f}%  {v/max(1,cycles):7.0f} us/cycle  {k}")
