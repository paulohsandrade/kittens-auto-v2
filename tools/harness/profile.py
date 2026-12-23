#!/usr/bin/env python3
"""Profile game.tick() (+ script cycles) with Chrome's CPU profiler; print top functions by self time.
Usage: python3 tools/harness/profile.py [--load SAVE] [--ticks N] [--no-script]"""
import argparse, json, sys, collections
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import kg
from playwright.sync_api import sync_playwright

ap = argparse.ArgumentParser()
ap.add_argument('--load'); ap.add_argument('--ticks', type=int, default=5000); ap.add_argument('--no-script', action='store_true')
a = ap.parse_args()
with sync_playwright() as p:
    b = kg.launch_browser(p)
    page = b.new_page(); page.route('**/*', kg.route_local)
    if a.load:
        page.add_init_script('localStorage.setItem(%s, %s);' % (json.dumps(kg.SAVE_KEY), json.dumps(Path(a.load).read_text())))
    kg.boot(page, 'fresh', not a.no_script, {})
    cdp = page.context.new_cdp_session(page)
    cdp.send('Profiler.enable'); cdp.send('Profiler.setSamplingInterval', {'interval': 200}); cdp.send('Profiler.start')
    page.evaluate(kg.RUN_JS, {'from': 0, 'ticks': a.ticks, 'cycleEvery': 20, 'useScript': not a.no_script, 'reportEvery': 0})
    prof = cdp.send('Profiler.stop')['profile']; b.close()
nodes = {n['id']: n for n in prof['nodes']}
selft = collections.Counter()
for sid, dt in zip(prof['samples'], prof['timeDeltas']):
    cf = nodes[sid]['callFrame']; selft[(cf['functionName'] or '(anon)') + ' ' + cf['url'].split('/')[-1] + ':' + str(cf['lineNumber'])] += dt
tot = sum(selft.values())
for k, v in selft.most_common(25): print(f'{100*v/tot:5.1f}%  {k}')
