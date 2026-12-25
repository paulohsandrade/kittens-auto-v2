#!/usr/bin/env python3
"""fase1.py - Phase 1 of docs/CAMINHO_RAPIDO.md: does the small model (sim.h) match the real core on 5 plans?
Usage: python tools/harness/fase1.py [--seeds 1,101,102] [--jobs 10] [--no-real]
Plans: best1, v2_s1 and three intermediate ones (short searches, made once and kept in fase1/).
Real results are cached per plan+seed, so later runs only redo the model."""
import argparse, hashlib, json, os, re, shutil, statistics, subprocess
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

import ka

ROOT = Path(__file__).resolve().parents[2]
PROTO = ROOT / 'docs' / 'prototipo-plano-rapido'
PLANS = PROTO / 'fase1'
OUT = ROOT / 'tools' / 'harness' / 'saves' / 'local' / 'fase1'  # binaries, real logs, cache
GPP = Path(r'C:\msys64\ucrt64\bin')
WINDOW = 25
YEARS = 900
SEARCHES = {'mid1': (0.05, 2), 'mid2': (0.3, 3), 'mid3': (1.5, 4)}  # name: (minutes, search seed)


def build(name):
    exe = OUT / f'{name}.exe'
    src = [PROTO / f'{name}.cpp', PROTO / 'sim.h', PROTO / 'data.h']
    if not exe.exists() or exe.stat().st_mtime < max(p.stat().st_mtime for p in src):
        env = dict(os.environ, PATH=f"{GPP};{os.environ['PATH']}")
        subprocess.run([str(GPP / 'g++.exe'), '-O3', '-march=native', '-std=c++17', '-static', '-pthread',
                        str(src[0]), '-o', str(exe)], check=True, env=env)
    return exe


def model(exe, plan):
    out = subprocess.run([str(exe), str(plan), str(WINDOW)], capture_output=True, text=True, check=True).stdout.split('\n')
    T, k, end = map(float, out[0].split())
    log = [(float(t), n) for t, n in (l.split() for l in out[1:] if l)]
    return (T if T >= 0 else None), k, end, log


def real(seed, plan):
    local = OUT / plan.name  # follow.js writes a .log next to the plan
    shutil.copyfile(plan, local)
    p = subprocess.run(['node', str(PROTO / 'follow.js'), str(seed), str(local), str(YEARS), str(WINDOW)],
                       cwd=ROOT, capture_output=True, text=True, encoding='utf-8')
    m = re.search(r'^END seed \d+ year ([\d.]+) k (\d+) dead (\d+)', p.stdout, re.M)
    if p.returncode or not m:
        return {'crash': (p.stderr or p.stdout)[-300:]}
    return {'year': float(m[1]), 'k': int(m[2]), 'deaths': int(m[3]),
            'curve': [(int(y), int(k), int(mk)) for y, k, mk in re.findall(r'^y(\d+) k(\d+)/(\d+)', p.stdout, re.M)]}


def key(seed, plan):
    return f"{plan.stem}:{seed}:{hashlib.sha1(plan.read_bytes()).hexdigest()[:10]}:{ka.eldermass()}:{hashlib.sha1((PROTO / 'follow.js').read_bytes()).hexdigest()[:10]}"


def nth(log):
    seen, out = {}, {}
    for t, n in log:
        seen[n] = seen.get(n, 0) + 1
        out[n, seen[n]] = t / 4000
    return out


def housing(log, year):
    add = {'b:hut': 2, 'b:logHouse': 1, 'b:mansion': 1}
    return sum(add.get(n, 0) for t, n in log if t / 4000 <= year)


def diverge(name, mlog, rlog):
    """Where the real game falls behind the model: buys and housing over time, then the milestones."""
    print(f'\n== {name}: buys model/real | housing model/real')
    for y in (10, 25, 50, 75, 100, 150, 200, 300, 400, 500):
        print(f'  y{y}: {sum(t / 4000 <= y for t, _ in mlog)}/{sum(t / 4000 <= y for t, _ in rlog)} | '
              f'{housing(mlog, y)}/{housing(rlog, y)}', end='')
    m, r = nth(mlog), nth(rlog)
    first = sorted((t, n) for (n, i), t in m.items() if i == 1 and n[0] in 'tup')
    late = sorted(((r[n, 1] - t, n, t, r[n, 1]) for t, n in first if (n, 1) in r), reverse=True)
    print('\n  latest vs model (item: model year -> real year):',
          ', '.join(f'{n} {a:.0f}->{b:.0f}' for _, n, a, b in late[:8]))
    print('  earliest vs model:', ', '.join(f'{n} {a:.0f}->{b:.0f}' for _, n, a, b in late[-5:]))
    print('  never bought in the real game:', ', '.join(n for _, n in first if (n, 1) not in r)[:300] or '-')
    count = lambda lg: {n: sum(x == n for _, x in lg) for n in {x for _, x in lg}}
    cm, cg = count(mlog), count(rlog)
    diff = sorted(((abs(cm.get(n, 0) - cg.get(n, 0)), n) for n in set(cm) | set(cg)), reverse=True)
    print('  total count model/real:', ', '.join(f'{n} {cm.get(n, 0)}/{cg.get(n, 0)}' for d, n in diff[:10] if d))


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--seeds', default='1,101,102')
    ap.add_argument('--jobs', type=int, default=max(1, (os.cpu_count() or 2) - 2))
    ap.add_argument('--no-real', action='store_true')
    ap.add_argument('--detail', default='best1,v2_s1,mid2', help='plans to print the divergence for')
    a = ap.parse_args()
    seeds = [int(s) for s in a.seeds.split(',')]
    OUT.mkdir(parents=True, exist_ok=True)
    PLANS.mkdir(exist_ok=True)
    sa, trace = build('sa'), build('trace_model')
    for name, (mins, sseed) in SEARCHES.items():
        f = PLANS / f'{name}.plan'
        if not f.exists():
            print(f'search {name} ({mins} min)...', flush=True)
            subprocess.run([str(sa), str(PROTO / 'v2_s1.plan'), str(f), str(mins), str(a.jobs), '10', str(sseed)],
                           check=True, capture_output=True)
    plans = [PROTO / 'best1.plan', PROTO / 'v2_s1.plan'] + [PLANS / f'{n}.plan' for n in SEARCHES]
    mod = {p.stem: model(trace, p) for p in plans}
    for n, (T, k, end, _) in mod.items():
        print(f'model {n}: year {T if T is not None else f"none (k{k:.0f} at {end:.0f})"}')

    cache_f = OUT / 'real.json'
    cache = json.loads(cache_f.read_text()) if cache_f.exists() else {}
    todo = [(s, p) for p in plans for s in seeds if key(s, p) not in cache]
    if todo and not a.no_real:
        with ThreadPoolExecutor(a.jobs) as pool:
            # one copy of each plan per seed would race on the file, so copy once first
            for p in plans:
                shutil.copyfile(p, OUT / p.name)
            futs = {pool.submit(real, s, p): (s, p) for s, p in todo}
            for f in as_completed(futs):
                s, p = futs[f]
                g = f.result()
                print(f"  real {p.stem} seed {s}: {g.get('year', g.get('crash'))} k{g.get('k')} dead {g.get('deaths')}", flush=True)
                if 'crash' not in g:
                    cache[key(s, p)] = g
                    cache_f.write_text(json.dumps(cache))

    rows = []
    for p in plans:
        gs = [cache[key(s, p)] for s in seeds if key(s, p) in cache]
        if not gs:
            continue
        ys = [g['year'] if g['k'] >= 130 else YEARS for g in gs]
        rows.append((p.stem, mod[p.stem][0], statistics.mean(ys), min(ys), max(ys), sum(g['deaths'] for g in gs)))
    print('\nplan | model | real mean (min-max) | error | deaths')
    for n, T, r, lo, hi, d in rows:
        err = f'{(T - r) / r * 100:+.1f}%' if T is not None else 'model did not finish'
        print(f'{n} | {T} | {r:.1f} ({lo:.0f}-{hi:.0f}) | {err} | {d}')
    by_m = [x[0] for x in sorted(rows, key=lambda x: x[1] if x[1] is not None else 1e9)]
    by_r = [x[0] for x in sorted(rows, key=lambda x: x[2])]
    ok = all(T is not None and abs(T - r) / r <= .05 for _, T, r, *_ in rows)
    print(f'order model: {by_m}\norder real:  {by_r}\nsame order: {by_m == by_r}; all errors <= 5%: {ok}')

    for p in plans:
        if p.stem in a.detail.split(','):
            logf = OUT / f'{p.name}.real{seeds[0]}.log'
            if logf.exists():
                rlog = [(float(t), n) for t, n in (l.split() for l in logf.read_text().split('\n') if l)]
                diverge(p.stem, mod[p.stem][3], rlog)


if __name__ == '__main__':
    main()
