#!/usr/bin/env python3
"""fase2.py - Phase 2 of docs/CAMINHO_RAPIDO.md: long search in the model (sa.cpp), validation in the real core (follow.js).
Usage: python tools/harness/fase2.py --round N [--minutes 45] [--window 25] [--init plan ...] [--smoke]
Search, then the up-to-10 island plans on seeds 201-203, then the top 3 on seeds 204-211. A plan that never
reaches 130 counts as 900; any death disqualifies. The champion is replaced only if a plan beats it on the same
11 seeds. Real results are cached per plan+seed+window, so a repeated or interrupted round resumes."""
import argparse, hashlib, json, os, statistics, subprocess
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

import fase1
import ka

PROTO = fase1.PROTO
KEEP = PROTO / 'fase2'  # champion and rounds log, in git
OUT = fase1.ROOT / 'tools' / 'harness' / 'saves' / 'local' / 'fase2'
CHAMP = KEEP / 'champion.plan'
FIRST, REST = [201, 202, 203], list(range(204, 212))


def sha(path):
    return hashlib.sha1(path.read_bytes()).hexdigest()[:10]


def stage(plan):
    """Copy of the plan named by its content: follow.js writes its log next to it, and it is copied only once."""
    f = OUT / 'plans' / f'{sha(plan)}.plan'
    if not f.exists():
        f.write_bytes(plan.read_bytes())
    return f


class Real:
    def __init__(self, window, jobs):
        self.window, self.jobs = window, jobs
        self.file = OUT / 'real.json'
        self.cache = json.loads(self.file.read_text()) if self.file.exists() else {}
        self.tail = f"w{window}:{ka.eldermass()}:{sha(PROTO / 'follow.js')}"

    def key(self, seed, plan):
        return f'{plan.stem}:{seed}:{self.tail}'

    def one(self, seed, plan):
        p = subprocess.run(['node', str(PROTO / 'follow.js'), str(seed), str(plan), str(fase1.YEARS), str(self.window)],
                           cwd=fase1.ROOT, capture_output=True, text=True, encoding='utf-8')
        m = fase1.re.search(r'^END seed \d+ year ([\d.]+) k (\d+) dead (\d+)', p.stdout, fase1.re.M)
        if p.returncode or not m:
            return {'crash': (p.stderr or p.stdout)[-300:]}
        return {'year': float(m[1]), 'k': int(m[2]), 'deaths': int(m[3])}

    def run(self, plans, seeds):
        todo = {(s, p) for p in plans for s in seeds if self.key(s, p) not in self.cache}
        if not todo:
            return
        print(f'real: {len(todo)} runs...', flush=True)
        with ThreadPoolExecutor(self.jobs) as pool:
            futs = {pool.submit(self.one, s, p): (s, p) for s, p in todo}
            for f in as_completed(futs):
                s, p = futs[f]
                g = f.result()
                if 'crash' in g:
                    print(f"  CRASH {p.stem} seed {s}: {g['crash']}", flush=True)
                    continue
                self.cache[self.key(s, p)] = g
                self.file.write_text(json.dumps(self.cache))

    def stats(self, plan, seeds):
        """(mean year, deaths, seeds reaching 130); a crashed run makes the plan unusable."""
        gs = [self.cache.get(self.key(s, plan)) for s in seeds]
        if None in gs:
            return 1e9, 0, 0
        return (statistics.mean(g['year'] if g['k'] >= 130 else fase1.YEARS for g in gs),
                sum(g['deaths'] for g in gs), sum(g['k'] >= 130 for g in gs))


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--round', type=int, required=True, help='round number, also the search random seed')
    ap.add_argument('--minutes', type=float, default=45)
    ap.add_argument('--window', type=int, default=25)
    ap.add_argument('--threads', type=int, default=10)
    ap.add_argument('--jobs', type=int, default=max(1, (os.cpu_count() or 2) - 2))
    ap.add_argument('--init', nargs='+', help='starting plan(s); default champion, else best1.plan')
    ap.add_argument('--smoke', action='store_true', help='2 plans, 1 seed, champion and rounds log untouched')
    a = ap.parse_args()
    for d in (OUT / 'plans', KEEP):
        d.mkdir(parents=True, exist_ok=True)
    fase1.OUT, fase1.WINDOW = OUT, a.window
    sa, trace = fase1.build('sa'), fase1.build('trace_model')

    ref_src = CHAMP if CHAMP.exists() else PROTO / 'best1.plan'
    inits = [Path(p).resolve() for p in a.init] if a.init else [ref_src]
    rdir = OUT / ('smoke' if a.smoke else f'round{a.round}')
    rdir.mkdir(exist_ok=True)
    best = rdir / 'best.plan'
    print(f"round {a.round}: search {a.minutes} min, window {a.window}, init {', '.join(p.name for p in inits)}", flush=True)
    log = subprocess.run([str(sa), ','.join(map(str, inits)), str(best), str(a.minutes), str(a.threads),
                          str(a.window), str(a.round)], check=True, capture_output=True, text=True).stdout
    (rdir / 'sa.txt').write_text(log)
    end = next((l for l in log.split('\n') if l.startswith('END')), '')

    found = [f for f in (Path(f'{best}.{i}') for i in range(10)) if f.exists()]
    cands = list(dict.fromkeys(stage(f) for f in found[:2 if a.smoke else 10]))
    ref = stage(ref_src)
    first, rest, ntop = ([201], [], 1) if a.smoke else (FIRST, REST, 3)
    seeds = first + rest
    real = Real(a.window, a.jobs)
    real.run(cands, first)
    real.run([ref], seeds)
    top = sorted((p for p in cands if not real.stats(p, first)[1]), key=lambda p: real.stats(p, first)[0])[:ntop]
    real.run(top, seeds)

    model = {p: fase1.model(trace, p)[0] for p in dict.fromkeys(cands + [ref])}
    year = lambda p: 'none' if model[p] is None else f'{model[p]:.0f}'
    print(end)
    print(f'plan | model year | real mean {first[0]}-{first[-1]} | mean {len(seeds)} seeds | reached/deaths')
    for i, p in enumerate(cands):
        m3, d3, r3 = real.stats(p, first)
        m, d, r = real.stats(p, seeds) if p in top else (None, d3, r3)
        print(f"{i} {p.stem[:6]} | {year(p)} | {m3:.1f} | {'-' if m is None else f'{m:.1f}'} | "
              f"{r}/{len(seeds) if p in top else len(first)} d{d}")
    pm, pd, pr = real.stats(ref, seeds)
    name = 'previous champion' if CHAMP.exists() else 'best1 (reference)'
    print(f'{name} {ref.stem[:6]} | {year(ref)} | - | {pm:.1f} | {pr}/{len(seeds)} d{pd}')
    ok = [p for p in top if not real.stats(p, seeds)[1] and real.stats(p, seeds)[2]]
    new = min(ok, key=lambda p: real.stats(p, seeds)[0], default=None)
    nm = real.stats(new, seeds)[0] if new else 1e9
    gained = bool(new) and (nm < pm or pd > 0)
    champ, cm = (new, nm) if gained else (ref, pm)
    print(f"gain vs {name}: {'YES' if gained else 'NO'}" + (f' ({pm - nm:+.1f} years)' if new else ' (no valid plan)'))
    print(f'champion {champ.stem[:6]}: mean {cm:.1f} over {len(seeds)} seeds, deaths {real.stats(champ, seeds)[1]}')
    if a.smoke:
        print('smoke: champion and rounds log not written')
        return
    if gained or not CHAMP.exists() and not pd and pr:
        CHAMP.write_bytes(champ.read_bytes())
    logf = KEEP / 'rounds.json'
    rounds = json.loads(logf.read_text()) if logf.exists() else []
    rounds.append({'round': a.round, 'minutes': a.minutes, 'window': a.window, 'eldermass': ka.eldermass(),
                   'gained': gained, 'previous': round(pm, 1), 'champion': champ.stem, 'mean': round(cm, 1),
                   'model': model[champ], 'deaths': real.stats(champ, seeds)[1]})
    logf.write_text(json.dumps(rounds, indent=1))
    dry = next((i for i, r in enumerate(reversed(rounds)) if r['gained']), len(rounds))
    print(f'rounds without gain in a row: {dry} (stop at 3); champion file: {CHAMP.relative_to(fase1.ROOT).as_posix()}')


if __name__ == '__main__':
    main()
