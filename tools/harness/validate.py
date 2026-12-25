#!/usr/bin/env python3
"""validate.py - paired comparison of one champion settings vs the current ones on new seeds (cycle every 20)."""
import argparse, json, statistics

import progress, race

ap = argparse.ArgumentParser(description=__doc__)
ap.add_argument('--set', required=True, nargs='+', help='params to change: name=value')
ap.add_argument('--first-seed', type=int, default=101)
ap.add_argument('--seeds', type=int, default=24)
ap.add_argument('--par', type=int, default=11)
a = ap.parse_args()
a.cycle_every = 20
a.settings = {'params': {k: float(v) for k, v in (x.split('=') for x in a.set)}}

N, seeds = a.seeds, list(range(a.first_seed, a.first_seed + a.seeds))
field = {'current': {}, 'champ': a.settings}
r = race.Race(a)
progress.plan(2 * N)
r.stage(field, seeds)

games = {}
for name, s in field.items():
    key = json.dumps(s, sort_keys=True) + '@20'
    g = games[name] = {x: r.games[(key, x)] for x in seeds if (key, x) in r.games}
    deaths = sum(v['deaths'] for v in g.values())
    mean = f"{statistics.mean(v['year'] for v in g.values()):.1f}" if g else '-'
    print(f"{name}: mean year {mean}, reached 130 {sum(not v['censored'] for v in g.values())}/{N}, deaths {deaths}"
          + (f' (stopped by death: {len(g)}/{N} games played)' if deaths else ''))

champ = games['champ']
diffs = [champ[x]['year'] - games['current'][x]['year'] for x in seeds if x in champ and x in games['current']]
mean = statistics.mean(diffs) if diffs else float('nan')
se = statistics.stdev(diffs) / len(diffs) ** 0.5 if len(diffs) > 1 else float('nan')
print(f'champ - current ({len(diffs)} paired seeds): mean {mean:+.1f}, SE {se:.1f}, champ better {sum(d < 0 for d in diffs)}, '
      f'worse {sum(d > 0 for d in diffs)}, equal {sum(d == 0 for d in diffs)}')
better = (len(champ) == N and not any(v['deaths'] or v['censored'] for v in champ.values()) and mean < -2 * se)
print(f"VERDICT: champ {'better' if better else 'not better'}")
