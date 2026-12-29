"""V4 F4.1: scenario energy-late on the 130-kitten saves of k130saves.py. PASS = no energy recount in deficit,
at most 1 switch per building per season, no deaths, no errors, and something was switched off.
Variants: --scenario energy-wells,energy-late (oil wells draw) and --scenario energy-outpost.
Usage: python tools/harness/energylate.py [--seeds 10] [--first 301] [--years 20] [--jobs 10]"""
import argparse, json, subprocess
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SAVES = ROOT / 'tools/harness/saves/local/k130'
EVAL = ('({ w: globalThis.kgWatch, c: kgAuto.state.count, end: [game.resPool.energyCons, game.resPool.energyProd, '
        'game.resPool.energyWinterProd], up: ["pumpjack", "biofuel"].filter(n => game.workshop.get(n).researched) })')


def play(seed, years, scenario):
    p = subprocess.run(['node', str(ROOT / 'tools/core/corerun.js'), '--fast-core', '--seed', str(seed),
                        '--load', str(SAVES / f's{seed}.sav'), '--scenario', scenario + ',energy-watch',
                        '--ticks', str(years * 4000), '--eval', EVAL],
                       cwd=ROOT, capture_output=True, text=True)
    if p.returncode:
        return {'crash': p.stderr[-300:]}
    return json.loads(p.stdout.strip().splitlines()[-1])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--seeds', type=int, default=10)
    ap.add_argument('--first', type=int, default=301)
    ap.add_argument('--years', type=int, default=20)
    ap.add_argument('--jobs', type=int, default=10)
    ap.add_argument('--scenario', default='energy-late')
    a = ap.parse_args()
    seeds = range(a.first, a.first + a.seeds)
    with ThreadPoolExecutor(a.jobs) as pool:
        runs = list(pool.map(lambda s: play(s, a.years, a.scenario), seeds))
    ok = 0
    for s, r in zip(seeds, runs):
        if 'crash' in r:
            print(f'seed {s}: CRASH {r["crash"]}')
            continue
        e = json.loads(r['eval'])
        w, c = e['w'], e['c']
        deaths = r['deaths'] - r['startDeaths']
        good = not w['deficit'] and not c.get('deficit') and not w['repeats'] and not deaths and not r['errors'] \
            and c.get('energy off', 0) > 0
        ok += good
        nums = lambda v: '/'.join(f'{x:.0f}' for x in v)
        print(f'seed {s}: deficit {w["deficit"]}+{c.get("deficit", 0)} off {c.get("energy off", 0)} on {c.get("energy on", 0)} '
              f'switches {w["switches"]} repeats {w["repeats"]} sources {c.get("power", 0)} upgrades {",".join(e["up"]) or "-"} '
              f'deaths {deaths} errors {len(r["errors"])} kittens {r["kittens"]} energy {nums(w["start"])} -> {nums(e["end"])}')
        if s == a.first:
            print('    ' + '\n    '.join(w['events']))
        for x in r['errors'][:2]:
            print('   ', x)
    print(f'{"PASS" if ok == a.seeds else "FAIL"}: {ok}/{a.seeds} seeds clean in {a.years} years')
    raise SystemExit(0 if ok == a.seeds else 1)


if __name__ == '__main__':
    main()
