"""Run corerun.js on many seeds (from zero) and print one summary line.
Usage: python tools/harness/seeds.py [--seeds 20] [--years 50] [--jobs 8]"""
import argparse, json, os, subprocess
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import progress

ROOT = Path(__file__).resolve().parents[2]
CYCLE = 20  # ticks between script cycles
DETAIL = ('[game.bld.getPrices("observatory").map(p => p.name + " " + Math.round(p.val)).join(), '
          '["iron", "science", "culture", "manpower", "minerals", "wood", "gold", "starchart", "ship", "titanium"].map(n => n + " " + Math.round(game.resPool.get(n).value) + "/" '
          '+ Math.round(game.resPool.get(n).maxValue)).join(), ["beam", "slab", "scaffold", "plate", "manuscript", "parchment", "compedium"]'
          '.map(n => n + " " + Math.round(game.resPool.get(n).value)).join(), ["library", "academy", "warehouse", "barn", "smelter", "mine", "lumberMill", "workshop"]'
          '.map(n => n + " " + game.bld.get(n).val).join()]')


def run(seed, ticks, extra=None):
    cmd = ['node', str(ROOT / 'tools/core/corerun.js'), '--ticks', str(ticks), '--seed', str(seed), '--fast-core',
           '--eval', '[game.village.leader && game.village.leader.trait.name, game.bld.get("amphitheatre").val, '
           + '["tradition", "monarchy"].filter(n => game.science.getPolicy(n).researched).join("+"), '
           + 'game.bld.get("smelter").val, game.workshop.get("goldOre").researched, '
           + 'game.diplomacy.races.filter(r => r.unlocked).map(r => r.name).join("+"), game.stats.getStat("totalTrades").val, '
           + 'game.science.get("theology").researched, game.village.getJob("priest").value, '
           + 'game.resPool.get("manuscript").value, kgAuto.state.msYears.theology || 0, game.bld.get("temple").val, '
           + 'kgAuto.state.msYears.astronomy || 0, kgAuto.state.msYears.navigation || 0, '
           + 'Math.round(game.resPool.get("science").maxValue), game.bld.get("observatory").val'
           + (', ' + extra if extra else '') + ']']
    p = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True)
    if p.returncode:
        return {'seed': seed, 'crash': p.stderr[-300:]}
    return dict(json.loads(p.stdout.strip().splitlines()[-1]), seed=seed)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--seeds', type=int, default=20)
    ap.add_argument('--years', type=int, default=50)
    ap.add_argument('--jobs', type=int, default=max(1, (os.cpu_count() or 2) - 2))
    ap.add_argument('--detail', action='store_true', help='also print stocks and caps')
    a = ap.parse_args()
    ticks = a.years * 4000
    progress.plan(a.seeds)  # without it the runner bar only sees the games running now
    with ThreadPoolExecutor(a.jobs) as pool:
        out = list(pool.map(lambda s: run(s, ticks, DETAIL if a.detail else None), range(1, a.seeds + 1)))
    ok = [o for o in out if 'crash' not in o]
    for o in out:
        if 'crash' in o:
            print(f"seed {o['seed']} CRASH {o['crash']}")
        else:
            print(f"seed {o['seed']}: {o['kittens']} kittens, {o['deaths'] - o['startDeaths']} deaths, {len(o['errors'])} errors, leader/amph/policies/smelters/goldOre/races/trades/theology/priests/manuscripts/theologyYear/temples/astronomyYear/navigationYear/scienceCap/observatories {o['eval']}")
    if ok:
        k = [o['kittens'] for o in ok]
        ms = max(o['timing']['cycleMs'] / (ticks / CYCLE) for o in ok)
        err = [e for o in ok for e in o['errors']]
        print(f"goldOre in {sum(1 for o in ok if json.loads(o['eval'])[4])}/{len(ok)}, traded in {sum(1 for o in ok if json.loads(o['eval'])[6] > 0)}/{len(ok)}")
        ev = [json.loads(o['eval']) for o in ok]
        years = sorted(e[10] for e in ev if e[7])
        print(f"theology in {sum(1 for e in ev if e[7])}/{len(ok)}, 1+ priest in {sum(1 for e in ev if e[8])}/{len(ok)}, "
              f"theology year min/median/max {(years[0], years[len(years) // 2], years[-1]) if years else '-'}, "
              f"1+ temple in {sum(1 for e in ev if e[11])}/{len(ok)}")
        astro = sorted(e[12] for e in ev if e[12])
        print(f"astronomy in {len(astro)}/{len(ok)}, year min/median/max "
              f"{(astro[0], astro[len(astro) // 2], astro[-1]) if astro else '-'}, by year {' '.join(map(str, astro))}")
        nav = sorted(e[13] for e in ev if e[13])
        print(f"navigation in {len(nav)}/{len(ok)}, year min/median/max "
              f"{(nav[0], nav[len(nav) // 2], nav[-1]) if nav else '-'}, by year {' '.join(map(str, nav))}")
        print(f"SUMMARY year {a.years}: {len(ok)}/{a.seeds} runs, kittens mean {sum(k) / len(k):.1f} "
              f"(min {min(k)}, max {max(k)}), deaths {sum(o['deaths'] - o['startDeaths'] for o in ok)}, "
              f"errors {len(err)}{' ' + err[0] if err else ''}, worst {ms:.3f} ms/cycle")


if __name__ == '__main__':
    main()
