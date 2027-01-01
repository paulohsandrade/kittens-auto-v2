"""Route to the Moon: the 130-kitten saves of k130saves.py with the button "Moon" on.
PASS = the goal bought in every seed, no deaths, no energy deficit, no errors. Years are counted from the load.
Usage: python tools/harness/moonroute.py [--first 301] [--seeds 3] [--goal moonMission] [--years 400] [--jobs 3]
       [--settings JSON]"""
import argparse, json, subprocess
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from statistics import median

ROOT = Path(__file__).resolve().parents[2]
SAVES = ROOT / 'tools/harness/saves/local/k130'
GOALS = ['biology', 'electronics', 'rocketry', 'orbitalLaunch', 'moonMission']
EVAL = ('({ ms: kgAuto.state.msYears, year: game.calendar.year, w: globalThis.kgWatch, hint: kgAuto.state.moonHint, '
        'short: kgAuto.state.count.deficit || 0, kittens: game.village.getKittens(), '
        'b: ["oilWell", "biolab", "observatory"].map(n => game.bld.get(n).val) })')


def play(seed, a):
    settings = {'tap': 1, 'toggles': {'moon': True}}
    settings.update(json.loads(a.settings))
    cmd = ['node', str(ROOT / 'tools/core/corerun.js'), '--fast-core', '--seed', str(seed),
           '--load', str(SAVES / f's{seed}.sav'), '--settings', json.dumps(settings), '--ticks', str(a.years * 4000),
           '--stop-when', a.goal, '--scenario', 'energy-watch', '--eval', EVAL]
    p = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True)
    if p.returncode:
        return {'crash': p.stderr[-300:]}
    return json.loads(p.stdout.strip().splitlines()[-1])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--first', type=int, default=301)
    ap.add_argument('--seeds', type=int, default=3)
    ap.add_argument('--goal', default='moonMission')
    ap.add_argument('--years', type=int, default=400)
    ap.add_argument('--jobs', type=int, default=3)
    ap.add_argument('--settings', default='{}')
    a = ap.parse_args()
    seeds = range(a.first, a.first + a.seeds)
    with ThreadPoolExecutor(a.jobs) as pool:
        runs = list(pool.map(lambda s: play(s, a), seeds))
    ok, times = 0, []
    for s, r in zip(seeds, runs):
        if r.get('crash'):
            print(f'seed {s}: CRASH {r["crash"]}')
            continue
        e = json.loads(r['eval'])
        start = e['ms'].get('k130')
        years = {g: e['ms'][g] - start for g in GOALS if g in e['ms'] and start is not None}
        deaths = r['deaths'] - r['startDeaths']
        deficit = (e['w'] or {}).get('deficit', 0) + e['short']
        good = r['stopped'] and not deaths and not deficit and not r['errors']
        ok += bool(good)
        if r['stopped']:
            times.append(e['year'] - start)
        print(f'seed {s}: {a.goal} {e["year"] - start if r["stopped"] else "NOT"} years; ' +
              ' '.join(f'{g}={years.get(g, "-")}' for g in GOALS) +
              f' wells/biolabs/observatories {"/".join(map(str, e["b"]))} kittens {e["kittens"]} deaths {deaths} '
              f'deficit {deficit} errors {len(r["errors"])}' + (f' [{e["hint"]}]' if e['hint'] else ''))
        for x in r['errors'][:2]:
            print('   ', x)
    if times:
        print(f'{a.goal}: {len(times)}/{a.seeds} saves, median {median(times)} years, worst {max(times)}')
    passed = ok == a.seeds
    print(f'{"PASS" if passed else "FAIL"}: {ok}/{a.seeds} clean')
    raise SystemExit(0 if passed else 1)


if __name__ == '__main__':
    main()
