#!/usr/bin/env python3
"""fase1_snap.py - Phase 1 calibration: real game vs sim.h for ONE plan and seed, year by year.
Usage: python tools/harness/fase1_snap.py [--plan mid3] [--seed 1] [--years 250,290,330,370,410,450]
Read-only on the game: follow.js is copied with an observer that only reads values (no probes).
Table 1: real per-tick production and caps vs sim.h formulas on the SAME real state (formula errors).
Table 2: real trajectory vs the model's own trajectory (behaviour errors: gold, trades, buys)."""
import argparse, shutil, subprocess, json, re
from fase1 import PROTO, PLANS, OUT, WINDOW, build

# Injected into a temporary copy of follow.js. It only reads; tradeMultiple is wrapped to measure what a trade gave.
HOOK = r"""
const SY=__YEARS__;let si=0;const acc={trades:0,gold_prod:0,gold_waste:0,gold_trade:0,n:0,ti:0,iron:0,plate:0,slab:0,cat:0,gold:0,spice:0,blueprint:0};
{const dp=game.diplomacy,orig=dp.tradeMultiple;dp.tradeMultiple=function(race,n){const ks=['titanium','iron','plate','slab','manpower','gold','spice','blueprint'];const a=ks.map(k=>R(k).value);const r=orig.apply(this,arguments);const d=ks.map((k,i)=>R(k).value-a[i]);
 acc.n+=n;acc.ti+=d[0];acc.iron+=d[1];acc.plate+=d[2];acc.slab-=d[3];acc.cat-=d[4];acc.gold-=d[5];acc.spice+=d[6];acc.blueprint+=d[7];return r;};}
const RESN=['wood','minerals','coal','iron','titanium','gold','science','manpower','culture','faith','oil','catnip'];
function snap(){const g=R('gold'),gp=game.getResourcePerTick('gold',true);if(gp>0){acc.gold_prod+=gp*20;if(g.maxValue&&g.value>=g.maxValue*.999)acc.gold_waste+=gp*20;}
 while(si<SY.length&&t/4000>=SY[si]){const y=SY[si++];const o={ticks:t,season:game.calendar.season,worship:game.religion.faithRatio!==undefined?game.religion.faith:0,k:vil.getKittens(),maxk:vil.maxKittens,hap:vil.happiness,res:{},cap:{},rate:{},c:{},job:{},smf:1,acc:Object.assign({},acc)};
  o.worship=game.religion.faith;
  for(const n of RESN.concat(['ship','slab','compedium','manuscript','furs','ivory','spice','unicorns'])){const r=R(n);o.res[n]=r.value;}
  for(const n of RESN){o.cap[n]=R(n).maxValue;o.rate[n]=game.getResourcePerTick(n,true);}
  for(const b of bld.buildingsData)if(b.val)o.c['b:'+b.name]=b.val;
  for(const x of sci.techs)if(x.researched)o.c['t:'+x.name]=1;for(const x of sci.policies)if(x.researched)o.c['p:'+x.name]=1;
  for(const x of ws.upgrades)if(x.researched)o.c['u:'+x.name]=1;for(const x of game.religion.religionUpgrades)if(x.val)o.c['r:'+x.name]=x.val;
  for(const j of vil.jobs)if(j.value)o.job[j.name]=j.value;const sm=bld.get('smelter');o.smf=sm.val?sm.on/sm.val:0;
  write('SNAP '+y+' '+JSON.stringify(o)+'\n');}}
"""


def real(plan, seed, years):
    src = (PROTO / 'follow.js').read_text(encoding='utf-8')
    a, b = 'let nextY=25', 'if(k>=130)break;}'
    assert src.count(a) == 1 and src.count(b) == 1, 'follow.js changed: fix the injection points'
    src = src.replace(a, HOOK.replace('__YEARS__', json.dumps(years)) + a).replace(b, 'snap();' + b)
    js, local = OUT / 'follow_snap.js', OUT / f'snap_{plan.name}'
    js.write_text(src, encoding='utf-8')
    shutil.copyfile(plan, local)
    p = subprocess.run(['node', str(js), str(seed), str(local), str(max(years) + 2), str(WINDOW)],
                       capture_output=True, text=True, encoding='utf-8')
    snaps = {int(y): json.loads(j) for y, j in re.findall(r'^SNAP (\d+) (.*)$', p.stdout, re.M)}
    end = re.search(r'^END .*$', p.stdout, re.M)
    if not snaps or not end:
        raise SystemExit('real run failed: ' + (p.stderr or p.stdout)[-600:])
    return snaps, end[0]


def parse(out):
    d = {}
    for line in out.split('\n'):
        if line.startswith('S '):
            _, y, k, v = line.split()
            d.setdefault(int(y), {})[k] = float(v)
    return d


def f(x):
    if x is None:
        return '-'
    a = abs(x)
    return f'{x / 1000:.0f}k' if a >= 10000 else f'{x:.0f}' if a >= 100 else f'{x:.1f}' if a >= 10 else f'{x:.3g}'


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--plan', default='mid3')
    ap.add_argument('--seed', type=int, default=1)
    ap.add_argument('--years', default='250,290,330,370,410,450')
    a = ap.parse_args()
    years = [int(y) for y in a.years.split(',')]
    OUT.mkdir(parents=True, exist_ok=True)
    plan = PLANS / f'{a.plan}.plan'
    if not plan.exists():
        plan = PROTO / f'{a.plan}.plan'
    exe = build('snap_model')
    rs, end = real(plan, a.seed, years)

    state = OUT / 'snap_state.txt'
    lines = []
    for y, s in rs.items():
        lines.append(f"Y {y} {s['ticks']} {s['season']} {s['worship']} {s['smf']} {s['k']}")
        lines += [f'c {n} {v}' for n, v in s['c'].items()]
        lines += [f'r {n} {v}' for n, v in s['res'].items()]
        lines += [f'j {n} {v}' for n, v in s['job'].items()]
        lines.append('E')
    state.write_text('\n'.join(lines) + '\n')
    run = lambda *x: subprocess.run([str(exe), *x], capture_output=True, text=True, check=True).stdout
    form = parse(run('--state', str(state)))
    mout = run(str(plan), str(WINDOW), a.years)
    traj = parse(mout)
    (OUT / f'snap_{a.plan}_{a.seed}.json').write_text(json.dumps({'real': rs, 'formula': form, 'model': traj}))

    def row(name, pairs):
        cells = [f'{f(p[0])}/{f(p[1])}' if p else '-' for p in pairs]
        print(f'{name:<14}' + ''.join(f'{c:>14}' for c in cells))

    print(f"plan {a.plan} seed {a.seed} | real: {end} | model: {mout.strip().splitlines()[-1]} (year, k)")
    print('\n1) SAME STATE: real / sim.h formula\n' + f"{'year':<14}" + ''.join(f'{y:>14}' for y in years))
    pick = lambda fn: [fn(rs[y], form.get(y, {})) if y in rs else None for y in years]
    for n in ('wood', 'minerals', 'coal', 'iron', 'titanium', 'gold', 'science', 'manpower', 'culture', 'faith', 'oil', 'catnip'):
        row(f'{n}/tick', pick(lambda r, m: (r['rate'][n], m.get(f'rate.{n}'))))
    for n in ('gold', 'titanium', 'iron', 'coal', 'minerals', 'science', 'manpower'):
        row(f'cap {n}', pick(lambda r, m: (r['cap'][n], m.get(f'cap.{n}'))))
    row('happiness', pick(lambda r, m: (r['hap'], m.get('hap'))))
    row('max kittens', pick(lambda r, m: (r['maxk'], m.get('maxk'))))

    print('\n2) TRAJECTORY: real / model (trades and gold_* are totals since the previous column)')
    prev = [None] + years[:-1]

    def both(fr, fm):
        return [(fr(rs[y]), fm(traj[y])) if y in rs and y in traj else (fr(rs[y]), None) if y in rs else None for y in years]

    def delta(key, rkey):
        out = []
        for y, p in zip(years, prev):
            r = rs[y]['acc'][rkey] - (rs[p]['acc'][rkey] if p in rs else 0) if y in rs else None
            m = traj[y][key] - (traj[p][key] if p in traj else 0) if y in traj else None
            out.append((r, m) if y in rs or y in traj else None)
        return out

    row('kittens', both(lambda r: r['k'], lambda m: m['k']))
    row('trades', delta('trades', 'n'))
    row('gold produced', delta('gold_prod', 'gold_prod'))
    row('gold at cap', delta('gold_waste', 'gold_waste'))
    row('gold in trade', delta('gold_trade', 'gold'))
    for n in ('gold', 'titanium', 'iron', 'coal', 'slab', 'ship'):
        row(f'stock {n}', both(lambda r: r['res'][n], lambda m: m[f'res.{n}']))

    def per_trade(k):
        out = []
        for y, p in zip(years, prev):
            if y not in rs:
                out.append(None)
                continue
            old = rs[p]['acc'] if p in rs else {}
            n = rs[y]['acc']['n'] - old.get('n', 0)
            real_v = (rs[y]['acc'][k] - old.get(k, 0)) / n if n else None
            sim_v = {'ti': form.get(y, {}).get('ti_trade'), 'iron': form.get(y, {}).get('iron_trade'), 'plate': form.get(y, {}).get('plate_trade'), 'slab': 50,
                     'cat': form.get(y, {}).get('catcost'), 'gold': 15}[k]
            out.append((real_v, sim_v))
        return out

    for k, n in (('ti', 'titanium'), ('iron', 'iron'), ('plate', 'plate'), ('slab', 'slab cost'), ('cat', 'catpower cost'), ('gold', 'gold cost')):
        row(f'trade {n}', per_trade(k))
    keys = ['b:smelter', 'b:tradepost', 'b:mint', 'b:mine', 'b:quarry', 'b:observatory', 'b:warehouse', 'b:harbor', 'b:mansion', 'b:hut', 'b:logHouse']
    for k in keys:
        row(k[2:], both(lambda r: r['c'].get(k, 0), lambda m: m.get(f'c.{k}', 0)))
    for kind, n in (('t:', 'techs'), ('u:', 'upgrades')):
        row(n, both(lambda r: sum(x.startswith(kind) for x in r['c']), lambda m: sum(x.startswith('c.' + kind) for x in m)))
    for j in ('geologist', 'hunter', 'miner', 'woodcutter'):
        row(f'job {j}', both(lambda r: r['job'].get(j, 0), lambda m: m.get(f'job.{j}', 0)))
    unknown = sorted({k[8:] for m in form.values() for k in m if k.startswith('unknown.b:')})
    print('buildings owned in the real game that sim.h does not know:', ', '.join(unknown) or 'none')


if __name__ == '__main__':
    main()
