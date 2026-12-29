"""V4 F4.2: the button "Moon" on the 130-kitten saves of k130saves.py.
on:  PASS = 11 calciners, 5 factories, the 3 upgrades, the TECHS, geologists used, no energy deficit, no deaths, no errors.
     Also prints what was bought and iron, coal and geologists a year while buying and after.
off: the same saves with the button off must end exactly as with the script of --base (3.8.0 = origin/main).
Usage: python tools/harness/moon.py [--seeds 20] [--first 301] [--years 200] [--off-years 20] [--base main] [--jobs 10]"""
import argparse, json, subprocess, tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from statistics import mean, median

ROOT = Path(__file__).resolve().parents[2]
SAVES = ROOT / 'tools/harness/saves/local/k130'
TECHS = ['electronics']
ON = ('({ m: globalThis.kgMoon, w: globalThis.kgWatch, c: kgAuto.state.count, '
      'b: ["calciner", "factory", "magneto", "oilWell"].map(n => game.bld.get(n).val), '
      'up: ["geodesy", "miningDrill", "oxidation"].filter(n => game.workshop.get(n).researched) })')
# temporalFlux follows the wall clock (time since the save was written)
OFF = ('({ year: game.calendar.year, res: game.resPool.resources.filter(r => r.name !== "temporalFlux").map(r => r.value), '
       'bld: game.bld.buildingsData.map(b => [b.val, b.on]), up: game.workshop.upgrades.filter(u => u.researched).length, '
       'jobs: game.village.jobs.map(j => j.value) })')


def play(seed, years, moon, scenario, ev, script=None):
    cmd = ['node', str(ROOT / 'tools/core/corerun.js'), '--fast-core', '--seed', str(seed),
           '--load', str(SAVES / f's{seed}.sav'), '--settings', json.dumps({'tap': 1, 'toggles': {'moon': moon}}),
           '--ticks', str(years * 4000), '--eval', ev]
    if scenario:
        cmd += ['--scenario', scenario]
    if script:
        cmd += ['--script', script]
    p = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True)
    if p.returncode:
        return {'crash': p.stderr[-300:]}
    return json.loads(p.stdout.strip().splitlines()[-1])


def rates(rows):
    if not rows:
        return '-'
    return '/'.join(f'{mean(r[k] for r in rows):,.0f}' for k in ('geo', 'coal', 'iron'))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--seeds', type=int, default=20)
    ap.add_argument('--first', type=int, default=301)
    ap.add_argument('--years', type=int, default=200)
    ap.add_argument('--off-years', type=int, default=20)
    ap.add_argument('--base', default='origin/main')
    ap.add_argument('--jobs', type=int, default=10)
    a = ap.parse_args()
    seeds = range(a.first, a.first + a.seeds)
    base = subprocess.run(['git', 'show', f'{a.base}:kittens-auto.js'], cwd=ROOT, capture_output=True, check=True).stdout
    with tempfile.TemporaryDirectory() as tmp:
        old = Path(tmp) / 'base.js'
        old.write_bytes(base)
        with ThreadPoolExecutor(a.jobs) as pool:
            on = list(pool.map(lambda s: play(s, a.years, True, 'energy-watch,moon-watch', ON), seeds))
            new = list(pool.map(lambda s: play(s, a.off_years, False, '', OFF), seeds))
            ref = list(pool.map(lambda s: play(s, a.off_years, False, '', OFF, str(old)), seeds))
    ok = same = 0
    done, geos, buying, after, tech_years = [], [], [], [], []
    for s, r, n, o in zip(seeds, on, new, ref):
        crash = r.get('crash') or n.get('crash') or o.get('crash')
        if crash:
            print(f'seed {s}: CRASH {crash}')
            continue
        same_off = n['eval'] == o['eval']
        same += same_off
        e = json.loads(r['eval'])
        m, w, c = e['m'], e['w'], e['c']
        deaths = r['deaths'] - r['startDeaths']
        before = [y for y in m['years'] if not y['done']]
        later = [y for y in m['years'] if y['done']]
        geo = max((y['geo'] for y in m['years']), default=0)
        techs = m['techs']
        good = (m['done'] and geo > 0 and all(t in techs for t in TECHS) and not w['deficit'] and not c.get('deficit')
                and not deaths and not r['errors'])
        ok += bool(good)
        tech_years.append(max(techs.values()) if all(t in techs for t in TECHS) else None)
        if m['done']:
            done.append(m['done'])
        geos.append(geo)
        buying += before
        after += later
        print(f'seed {s}: done in {m["done"] or "-"}y techs {techs} calciner/factory/magneto/well {"/".join(map(str, e["b"]))} '
              f'upgrades {len(e["up"])}/3 max geologists {geo} buying(geo/coal/iron a year) {rates(before)} '
              f'after {rates(later)} switches {w["switches"]} repeats {w["repeats"]} deficit {w["deficit"]}+{c.get("deficit", 0)} '
              f'deaths {deaths} errors {len(r["errors"])} off={"same" if same_off else "DIFFERENT"}')
        for x in r['errors'][:2]:
            print('   ', x)
    if done:
        print(f'list complete: median {median(done)} years, worst {max(done)}; max geologists median {median(geos)}')
        print(f'geologists/coal/iron a year, mean: while buying {rates(buying)}; after {rates(after)}')
    got = [y for y in tech_years if y is not None]
    if got:
        print(f'{"+".join(TECHS)}: {len(got)}/{len(tech_years)} saves, median {median(got)} years, worst {max(got)}')
    passed = ok == a.seeds and same == a.seeds
    print(f'{"PASS" if passed else "FAIL"}: on {ok}/{a.seeds} clean, off same as {a.base} {same}/{a.seeds}')
    raise SystemExit(0 if passed else 1)


if __name__ == '__main__':
    main()
