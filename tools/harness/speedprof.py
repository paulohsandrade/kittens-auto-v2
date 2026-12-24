#!/usr/bin/env python3
"""Where the time of a full game goes on the Node core (measures only). Usage: speedprof.py MODE [options]
boot  : empty node, game load, game + script load (5 times each)
solo  : full game to --year, one at a time, for each --every; --prof adds a --cpu-prof run (split by perfsplit.js)
why   : reasons for the slow ticks (speedprof_why.js)
eras  : chain of saves every 83 years; from each save 5 years with no script = engine alone in that state
scale : 1, 6 and 11 equal processes at once from --load, with and without script
batch : --seeds games to 130 kittens at --par, with --wake/--prices/--node-args; prints games/hour, years, deaths"""
import argparse, json, os, shutil, statistics as st, subprocess, sys, time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import progress
H = Path(__file__).resolve().parent; ROOT = H.parents[1]; OUT = H / 'out' / 'speedprof'; OUT.mkdir(parents=True, exist_ok=True)
CORE, HOOK = str(ROOT / 'tools/core/corerun.js'), str(H / 'speedprof_hook.js')
ap = argparse.ArgumentParser()
ap.add_argument('mode'); ap.add_argument('--seed', type=int, default=1); ap.add_argument('--year', type=int, default=664)
ap.add_argument('--every', type=int, nargs='+', default=[20, 40]); ap.add_argument('--prof', action='store_true')
ap.add_argument('--load', default=''); ap.add_argument('--par', type=int, default=11); ap.add_argument('--seeds', type=int, default=11)
ap.add_argument('--wake', type=int, default=0); ap.add_argument('--prices', action='store_true'); ap.add_argument('--node-args', default='')
a = ap.parse_args()


def run(args, node=(), env=None):
    t = time.perf_counter()
    p = subprocess.run(['node', *node, '-r', HOOK, CORE, *args, '--log', '0', '--fast-core'], capture_output=True, text=True, cwd=ROOT, env={**os.environ, **(env or {})})
    wall = time.perf_counter() - t
    if p.returncode: sys.exit('CRASH ' + p.stderr[-500:])
    j = json.loads(p.stdout.strip().splitlines()[-1])
    h = json.loads([l for l in p.stderr.splitlines() if l.startswith('SPEEDPROF ')][-1][10:]); T = j['timing']
    return dict(j=j, wall=wall, cpu=h['cpu'], stats=h['stats'], rss=h['rssMB'], script=T['cycleMs'] / 1e3, recalc=T['recalcMs'] / 1e3,
                engine=(T['ticksMs'] - T['cycleMs'] - T['recalcMs']) / 1e3, other=wall - T['ticksMs'] / 1e3)


def line(name, r):
    j, s = r['j'], r['stats'] or {}
    print(f"{name}: wall {r['wall']:.2f} s, cpu {r['cpu']:.2f} s | engine {r['engine']:.2f} | script {r['script']:.2f} | recalc inside script {r['recalc']:.2f} | "
          f"start+load+exit {r['other']:.2f} | y{j['year']} kit {j['kittens']} dead {j['deaths'] - j['startDeaths']} err {len(j['errors'])} | ticks {j['ticksRun']} "
          f"slow {s.get('slow')} kernel {s.get('kernel')} light {s.get('light')} refreshes {s.get('refreshes')} why {s.get('why')} | rss {r['rss']} MB", flush=True)


if a.mode == 'boot':
    def med(f): return st.median(f() for _ in range(5))
    def empty(): t = time.perf_counter(); subprocess.run(['node', '-e', '0']); return time.perf_counter() - t
    print(f"empty node: {med(empty):.3f} s")
    print(f"node + game, 1 tick, no script: {med(lambda: run(['--ticks', '1', '--no-script'])['wall']):.3f} s")
    print(f"node + game + script, 1 tick: {med(lambda: run(['--ticks', '1'])['wall']):.3f} s")
elif a.mode == 'solo':
    ev = 'JSON.stringify(kgAuto.state.msYears)'
    for e in a.every:
        base = ['--seed', str(a.seed), '--ticks', str(a.year * 4000), '--cycle-every', str(e), '--eval', ev]
        r = run(base); line(f'every {e}', r); print('  years:', r['j']['eval'], 'k130 not a stop: fixed length')
        if a.prof:
            D = OUT / f'prof-{e}'; shutil.rmtree(D, ignore_errors=True)
            line(f'every {e} (profiled)', run(base, ['--cpu-prof', '--cpu-prof-interval', '1000', '--cpu-prof-dir', str(D)]))
            p = subprocess.run(['node', str(H / 'perfsplit.js'), *map(str, D.glob('*.cpuprofile')), '--top', '30'], capture_output=True, text=True)
            (OUT / f'split-{e}.txt').write_text(p.stdout, encoding='utf-8'); print(p.stdout[:700])
elif a.mode == 'why':
    r = subprocess.run(['node', '-r', str(H / 'speedprof_why.js'), CORE, '--seed', str(a.seed), '--ticks', str(a.year * 4000), '--cycle-every', str(a.every[0]), '--fast-core'], capture_output=True, text=True, cwd=ROOT)
    for k, n in json.loads([l for l in r.stderr.splitlines() if l.startswith('WHY ')][0][4:])[:25]: print(f'{n:8d}  {k}')
elif a.mode == 'eras':
    prev, tot = '-', 0
    for i in range(1, 9):
        sv = OUT / f'era-{i}.txt'
        r = run(['--seed', str(a.seed), '--ticks', str(83 * 4000), '--cycle-every', '20', '--save-out', str(sv)] + (['--load', prev] if i > 1 else []))
        line(f'era {i} with script', r); prev = str(sv)
        q = run(['--seed', '1', '--ticks', '20000', '--no-script', '--load', prev, '--cycle-every', '20']); line(f'  era {i} end, 5 years, engine alone', q)
        print(f"  us/tick: engine with script {1e6 * r['engine'] / r['j']['ticksRun']:.1f}, engine alone {1e6 * q['engine'] / 20000:.1f}")
elif a.mode == 'scale':
    for name, extra, ticks in (('with script', [], 160000), ('engine alone', ['--no-script'], 1000000)):
        for n in (1, 6, 11):
            args = ['--seed', '1', '--ticks', str(ticks), '--cycle-every', '20', '--load', a.load, *extra]
            t = time.perf_counter()
            with ThreadPoolExecutor(n) as ex: rs = list(ex.map(lambda _: run(args), range(n)))
            w = time.perf_counter() - t
            print(f"{name}, {n} at once: total {w:.2f} s, each wall {st.mean(r['wall'] for r in rs):.2f} s, cpu {st.mean(r['cpu'] for r in rs):.2f} s, "
                  f"engine {st.mean(r['engine'] for r in rs):.2f}, script {st.mean(r['script'] for r in rs):.2f}, rate {n * ticks / w:.0f} ticks/s", flush=True)
elif a.mode == 'batch':
    progress.plan(a.seeds)
    for e in a.every:
        args = ['--ticks', str(800 * 4000), '--stop-when', 'k130', '--cycle-every', str(e)] + (['--wake', str(a.wake)] if a.wake else [])
        t = time.perf_counter()
        with ThreadPoolExecutor(a.par) as ex:
            rs = list(ex.map(lambda s: run(['--seed', str(s), *args], a.node_args.split(), {'SP_WAKE_PRICES': '1'} if a.prices else None), range(1, a.seeds + 1)))
        w = time.perf_counter() - t; js = [r['j'] for r in rs]; m = lambda k: st.mean(r[k] for r in rs)
        busy = sum(r['wall'] for r in rs) / a.par
        print(f"every {e} wake {a.wake}{' +prices' if a.prices else ''} {a.node_args} par {a.par}: {a.seeds} games in {w:.0f} s = {3600 * a.seeds / w:.0f}/h (full queue {3600 * a.seeds / busy:.0f}/h) | "
              f"per game wall {m('wall'):.1f} cpu {m('cpu'):.1f} engine {m('engine'):.1f} script {m('script'):.1f} recalc {m('recalc'):.1f} other {m('other'):.1f} | "
              f"mean year {st.mean(j['year'] for j in js):.1f}, 130 in {sum(j['kittens'] >= 130 for j in js)}/{len(js)}, deaths {sum(j['deaths'] - j['startDeaths'] for j in js)}, errors {sum(len(j['errors']) for j in js)}, "
              f"cycles {st.mean((j.get('wake') or {}).get('cycles', j['ticksRun'] / e) for j in js):.0f}", flush=True)
        print('  years:', [j['year'] for j in js], flush=True)
        if a.wake: print('  why:', js[0]['wake']['why'])
