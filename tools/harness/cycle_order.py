#!/usr/bin/env python3
"""cycle_order.py - does screening with a slower script cycle keep the order of the variants?

4 very different settings, the same fresh seeds, each run to 130 kittens with the screening mode (--cycle-every 40, or
--wake N on cycle 20) and with plain cycle 20 (the real game). Score = mean year of 130 (800 if not reached or on a death); lower is better.
"""
import argparse, json, statistics
from concurrent.futures import ThreadPoolExecutor

import progress, seeds

VARIANTS = {
    'current': {},
    'farm30-dwell800': {'farmerMax': 0.3, 'jobDwell': 800},
    'ships60-lux025': {'shipMax': 60, 'luxW': 0.25},
    'storage70-gain15': {'storageShare': 0.7, 'minGain': 1.5},
}
END = 800


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--seeds', type=int, default=24)
    ap.add_argument('--jobs', type=int, default=11)
    ap.add_argument('--wake', type=int, default=0)
    a = ap.parse_args()
    seed_list = range(1, a.seeds + 1)
    progress.plan(a.seeds * len(VARIANTS) * 2)
    years, order = {}, {}
    screen = f'wake{a.wake}' if a.wake else 'cycle40'
    for mode, every, wake in ((screen, 20 if a.wake else 40, a.wake), ('cycle20', 20, 0)):
        for name, params in VARIANTS.items():
            settings = json.dumps({'params': params}) if params else ''
            with ThreadPoolExecutor(a.jobs) as pool:
                out = list(pool.map(lambda s: seeds.run(s, END * 4000, None, 'k130', False, settings, every, wake), seed_list))
            bad = sum(1 for o in out if 'crash' in o or o['deaths'] > o['startDeaths'])
            y = [END if 'crash' in o or o['deaths'] > o['startDeaths'] or not o['stopped'] else o['year'] for o in out]
            years[mode, name] = y
            print(f'{mode} {name}: mean {statistics.mean(y):.1f}, reached {sum(1 for v in y if v < END)}/{len(y)}, '
                  f'games with deaths or crash {bad}', flush=True)
        order[mode] = sorted(VARIANTS, key=lambda n: statistics.mean(years[mode, n]))
    for mode, o in order.items():
        best = o[0]
        parts = []
        for n in o:
            d = [x - y for x, y in zip(years[mode, n], years[mode, best])]
            parts.append(f'{n} +{statistics.mean(d):.1f} (+-{statistics.stdev(d) / len(d) ** 0.5:.1f})')
        print(f'order {mode}: ' + ' < '.join(parts), flush=True)
    print('SAME ORDER' if order[screen] == order['cycle20'] else 'DIFFERENT ORDER (check if the swapped pairs are within the error)', flush=True)


if __name__ == '__main__':
    main()
