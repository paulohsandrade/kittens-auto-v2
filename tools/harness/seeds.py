"""Run corerun.js on many seeds (from zero) and print one summary line.
Usage: python tools/harness/seeds.py [--seeds 20] [--years 50] [--jobs 8] [--stop-when titanium]"""
import argparse, json, os, statistics, subprocess
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import progress

ROOT = Path(__file__).resolve().parents[2]
CYCLE = 20  # ticks between script cycles
MILESTONES = ['architecture', 'physics', 'electricity', 'industrialization', 'mechanization', 'concreteHuts']
COUNTED = ['harbor', 'mansion', 'temple', 'ship']
ALLOWED = ('tradition', 'monarchy', 'fascism')  # any other policy bought is forbidden
DETAIL = ('[game.bld.getPrices("observatory").map(p => p.name + " " + Math.round(p.val)).join(), '
          '["iron", "science", "culture", "manpower", "minerals", "wood", "gold", "starchart", "ship", "titanium"].map(n => n + " " + Math.round(game.resPool.get(n).value) + "/" '
          '+ Math.round(game.resPool.get(n).maxValue)).join(), ["beam", "slab", "scaffold", "plate", "manuscript", "parchment", "compedium"]'
          '.map(n => n + " " + Math.round(game.resPool.get(n).value)).join(), ["library", "academy", "warehouse", "barn", "smelter", "mine", "lumberMill", "workshop"]'
          '.map(n => n + " " + game.bld.get(n).val).join(), '
          '["hut", "logHouse", "mansion", "factory"].map(n => n + " " + game.bld.get(n).val + ": " + game.bld.getPrices(n).map(p => p.name + " " + Math.round(p.val)).join("+")).join("; "), '
          '["concrate", "blueprint", "alloy", "steel", "oil"].map(n => n + " " + Math.round(game.resPool.get(n).value)).join(), '
          '["concreteHuts", "concreteBarns", "concreteWarehouses", "steelAxe", "printingPress"].map(n => game.workshop.get(n)).filter(u => u && u.unlocked && !u.researched).map(u => u.name + ": " + u.prices.map(p => p.name + " " + p.val).join("+")).join("; "), '
          '"zebras " + game.diplomacy.get("zebras").unlocked + ", factory unlocked " + game.bld.get("factory").unlocked + ", mechanization " + game.science.get("mechanization").researched, '
          'JSON.stringify((p => ({goal: p.goal, key: p.key, food: p.food, actions: p.actions}))(window.kgAuto.planejar()))]')


# --timeline: one read-only line per game at each of these years and at the end
TIMELINE_YEARS = '200,300,400,500,600,700'
TIMELINE = '''(() => {
  const b = n => game.bld.get(n).val, r = n => Math.round(game.resPool.get(n).value), m = n => Math.round(game.resPool.get(n).maxValue);
  const done = n => (game.workshop.get(n).researched ? 1 : 0);
  const paid = (n, res) => { const x = game.bld.get(n), now = game.bld.getPrices(n).find(p => p.name === res); const k = x.val, q = 1.15;
    return now ? Math.round(now.val / Math.pow(q, k) * (Math.pow(q, k) - 1) / (q - 1)) : 0; };
  const ships = r('ship'), shipPlate = game.workshop.getCraftPrice(game.workshop.getCraft('ship')).find(p => p.name === 'plate').val;
  const shipIron = Math.round(ships / (1 + game.getResCraftRatio('ship')) * shipPlate * 125 / (1 + game.getResCraftRatio('plate')));
  const harborIron = Math.round(paid('harbor', 'plate') * 125 / (1 + game.getResCraftRatio('plate')));
  const plan = window.kgAuto.planejar();
  return 'y' + game.calendar.year + ' kit ' + game.village.getKittens()
    + ' | smelter ' + game.bld.get('smelter').on + '/' + b('smelter') + ' mine ' + b('mine') + ' quarry ' + b('quarry')
    + ' geologists ' + game.village.getJob('geologist').value + ' ships ' + ships + ' harbor ' + b('harbor') + ' mansion ' + b('mansion')
    + ' | iron ' + r('iron') + '/' + m('iron') + ' coal ' + r('coal') + '/' + m('coal') + ' steel ' + r('steel') + ' plate ' + r('plate')
    + ' | /tick iron ' + game.getResourcePerTick('iron', true).toFixed(2) + ' coal ' + game.getResourcePerTick('coal', true).toFixed(2)
    + ' | iron in ships ~' + shipIron + ' in harbors ~' + harborIron
    + ' | ups coalFurnace ' + done('coalFurnace') + ' deepMining ' + done('deepMining') + ' pyrolysis ' + done('pyrolysis')
    + ' geodesy ' + done('geodesy') + ' electrolytic ' + done('electrolyticSmelting') + ' archeology ' + (game.science.get('archeology').researched ? 1 : 0)
    + ' | goal ' + plan.goal + ' (' + plan.key + ')';
})()'''


def run(seed, ticks, extra=None, stop='', timeline=False, settings='', every=CYCLE, wake=0):
    cmd = ['node', str(ROOT / 'tools/core/corerun.js'), '--ticks', str(ticks), '--seed', str(seed), '--fast-core', '--cycle-every', str(every),
           '--eval', '[game.village.leader && game.village.leader.trait.name, game.bld.get("amphitheatre").val, '
           + 'game.science.policies.filter(p => p.researched).map(p => p.name).join("+"), '
           + 'game.bld.get("smelter").val, game.workshop.get("goldOre").researched, '
           + 'game.diplomacy.races.filter(r => r.unlocked).map(r => r.name).join("+"), game.stats.getStat("totalTrades").val, '
           + 'game.science.get("theology").researched, game.village.getJob("priest").value, '
           + 'game.resPool.get("manuscript").value, kgAuto.state.msYears.theology || 0, game.bld.get("temple").val, '
           + 'kgAuto.state.msYears.astronomy || 0, kgAuto.state.msYears.navigation || 0, '
           + 'Math.round(game.resPool.get("science").maxValue), game.bld.get("observatory").val, '
           + 'game.resPool.get("titanium").value, game.resPool.get("ship").value, Math.round(game.resPool.get("gold").value), '
           + '["' + '", "'.join(MILESTONES) + '"].map(n => kgAuto.state.msYears[n] || 0), '
           + '["harbor", "mansion", "temple"].map(n => game.bld.get(n).val).concat(game.resPool.get("ship").value), game.bld.get("workshop").val'
           + (', ' + extra if extra else '') + ']']
    if wake:
        cmd += ['--wake', str(wake)]
    if settings:
        cmd += ['--settings', settings]
    if stop:
        cmd += ['--stop-when', stop]
    if timeline:
        cmd += ['--snap-years', TIMELINE_YEARS, '--snap', TIMELINE]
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
    ap.add_argument('--stop-when', default='', help='end each game at this goal (names in STOP, corerun.js); --years is the ceiling')
    ap.add_argument('--timeline', action='store_true', help='per-year line: iron/coal sources, ships, harbors, upgrades')
    ap.add_argument('--ship-max', type=int, help='try another ship cap (params.shipMax)')
    ap.add_argument('--cycle-every', type=int, default=CYCLE, help='ticks between script cycles')
    ap.add_argument('--settings', default='', help='settings JSON, e.g. {"params":{"luxW":2}}')
    ap.add_argument('--set', nargs='+', default=[], help='params to change: name=value')
    a = ap.parse_args()
    params = {k: float(v) for k, v in (x.split('=') for x in a.set)}
    if a.ship_max is not None: params['shipMax'] = a.ship_max
    settings = a.settings or (json.dumps({'params': params}) if params else '')
    ticks = a.years * 4000
    progress.plan(a.seeds)  # without it the runner bar only sees the games running now
    with ThreadPoolExecutor(a.jobs) as pool:
        out = list(pool.map(lambda s: run(s, ticks, DETAIL if a.detail else None, a.stop_when, a.timeline, settings, a.cycle_every), range(1, a.seeds + 1)))
    ok = [o for o in out if 'crash' not in o]
    for o in out:
        if 'crash' in o:
            print(f"seed {o['seed']} CRASH {o['crash']}")
        else:
            print(f"seed {o['seed']}: {o['kittens']} kittens, {o['deaths'] - o['startDeaths']} deaths, {len(o['errors'])} errors, leader/amph/policies/smelters/goldOre/races/trades/theology/priests/manuscripts/theologyYear/temples/astronomyYear/navigationYear/scienceCap/observatories/titanium/ships/gold/msYears/harbor-mansion-temple-ship/workshops {o['eval']}, ended year {o['year']}{' (goal)' if o['stopped'] else ''}")
    for o in ok:
        for line in o.get('snaps') or []:
            print(f"  seed {o['seed']} {line}")
    if ok:
        k = [o['kittens'] for o in ok]
        ms = max(o['timing']['cycleMs'] / (o['ticksRun'] / a.cycle_every) for o in ok)
        err = [e for o in ok for e in o['errors']]
        print(f"goldOre in {sum(1 for o in ok if json.loads(o['eval'])[4])}/{len(ok)}, traded in {sum(1 for o in ok if json.loads(o['eval'])[6] > 0)}/{len(ok)}")
        ev = [json.loads(o['eval']) for o in ok]
        bought = Counter(n for e in ev for n in e[2].split('+') if n)
        print(f"policies bought: {', '.join(f'{n} {c}' for n, c in sorted(bought.items())) or '-'}; "
              f"forbidden {sum(c for n, c in bought.items() if n not in ALLOWED)}")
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
        print(f"zebras in {sum(1 for e in ev if 'zebras' in e[5].split('+'))}/{len(ok)}, titanium in {sum(1 for e in ev if e[16] > 0)}/{len(ok)}, lowest gold {min(e[18] for e in ev)}")
        for i, name in enumerate(MILESTONES):
            got = sorted(e[19][i] for e in ev if e[19][i])
            print(f"{name} in {len(got)}/{len(ok)}, median year {got[len(got) // 2] if got else '-'}")
        print('buildings (seeds with 1+ / total): ' + ', '.join(
            f"{name} {sum(1 for e in ev if e[20][i])}/{sum(e[20][i] for e in ev)}" for i, name in enumerate(COUNTED)))
        print(f"median workshops {statistics.median(e[21] for e in ev):g}, median observatories {statistics.median(e[15] for e in ev):g}")
        if a.stop_when:
            end = sorted(o['year'] for o in ok if o['stopped'])
            print(f"stop-when {a.stop_when}: reached in {len(end)}/{len(ok)}, year min/median/max "
                  f"{(end[0], end[len(end) // 2], end[-1]) if end else '-'}")
            spread = f"mean {statistics.mean(end):.1f}, sd {statistics.pstdev(end):.1f}" if end else '-'
            print(f"stop-when year {spread}; {a.seeds - len(end)} of {a.seeds} seeds did not get there")
        print(f"SUMMARY year {a.years}: {len(ok)}/{a.seeds} runs, kittens mean {sum(k) / len(k):.1f} "
              f"(min {min(k)}, max {max(k)}), deaths {sum(o['deaths'] - o['startDeaths'] for o in ok)}, "
              f"errors {len(err)}{' ' + err[0] if err else ''}, worst {ms:.3f} ms/cycle")


if __name__ == '__main__':
    main()
