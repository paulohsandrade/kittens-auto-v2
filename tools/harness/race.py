#!/usr/bin/env python3
"""race.py - `ka.py tune --core`: seed racing on the plain-Node core (docs/plans/perf-throughput.md step 3).

27 variants x 4 seeds -> best 9 up to 12 seeds -> best 3 up to 36 seeds (252 games instead of 972). Every game starts
fresh and stops at 130 kittens; score = mean year of 130 (not reached by y800 counts 800); any death disqualifies the
variant. Variants = current settings, the L6 flag pairs, pw=0 (0.10.9 weights) and x0.5/x2 of the t130 settings.
Every finished game is saved, so a stopped run resumes. State: saves/local/tune/race-<fingerprint>/games.jsonl
"""
import hashlib, json, os, subprocess, threading, time
from concurrent.futures import ThreadPoolExecutor, as_completed

import cmaes, progress, tune

END = 800                       # last game year
MAX_PAR = 11   # user 2026-12-23: core runs default to 11 workers
EVAL = "(()=>({k:(window.kgAuto.state.msYears||{}).k130}))()"


def variants():
    """name -> settings; 'current' first."""
    tune.SPACE.clear(); tune.SPACE.update(tune.T130)
    defs = tune.defaults()[0]
    out = {'current': {}}
    import ka
    for name, text in ka.L6_PAIRS.items(): out[name] = ka.parse_set(text)
    out['pw0'] = {'pw': {n: 0 for n in cmaes.weight_names()}}
    for key, spec in tune.T130.items():
        for sign, tag in ((-1, 'lo'), (1, 'hi')):
            v = defs[key]
            if spec[0] == 'add': new = round(max(0, v + sign * spec[3]), 4)
            else: new = v * (2 if sign > 0 else 0.5)
            if spec[0] == 'int': new = int(round(new))
            if new != v: out[f'{tune.short(key)}={new:g}'] = tune.nest({key: new})
    out['chainSlackYears=4'] = {'chainSlackYears': 4}
    return out


def state_dir(every):
    import ka
    h = hashlib.sha256(ka.fingerprint().encode())
    for f in sorted((tune.ROOT / 'tools' / 'core').glob('*.js')): h.update(f.read_bytes().replace(b'\r\n', b'\n'))
    d = tune.TUNE / f'race-{h.hexdigest()[:12]}-c{every}-e{ka.eldermass()}'
    d.mkdir(parents=True, exist_ok=True)
    return d


class Race:
    def __init__(self, a):
        self.every, self.par = a.cycle_every, min(MAX_PAR, a.par or max(1, (os.cpu_count() or 2) - 1))
        self.file = state_dir(self.every) / 'games.jsonl'
        self.lock, self.games, self.played = threading.Lock(), {}, 0
        if self.file.exists():
            for line in self.file.read_text(encoding='utf-8').splitlines():
                try: r = json.loads(line)
                except ValueError: continue
                self.games[(r['key'], r['seed'])] = r

    def play(self, key, settings, seed):
        args = ['node', str(tune.ROOT / 'tools' / 'core' / 'corerun.js'), '--seed', str(seed), '--ticks', str(END * 4000),
                '--log', '0', '--settings', json.dumps(settings), '--eval', EVAL, '--stop-kittens', '130',
                '--cycle-every', str(self.every), '--fast-core']   # same saves as the plain core (perf 1a)
        p = subprocess.run(args, capture_output=True, text=True, timeout=3600)
        try:
            r = json.loads(p.stdout.strip().splitlines()[-1])
            year = json.loads(r.get('eval') or '{}').get('k')
            deaths = r['deaths'] - r.get('startDeaths', 0)
        except Exception:
            raise RuntimeError(f'game failed (seed {seed}, {key[:80]}): {(p.stderr or p.stdout or "no output")[-300:]}')
        return {'key': key, 'seed': seed, 'year': year if isinstance(year, int) else END,
                'censored': not isinstance(year, int), 'deaths': deaths}

    def dead(self, key, seeds):
        return any(self.games.get((key, s), {}).get('deaths') for s in seeds)

    def score(self, key, seeds):
        return sum(self.games[(key, s)]['year'] for s in seeds) / len(seeds)

    def stage(self, field, seeds):
        """field: {name: settings}. Plays the missing games; a death stops the variant's remaining games."""
        keys = {n: json.dumps(s, sort_keys=True) for n, s in field.items()}
        todo = [(n, s) for s in seeds for n in field if (keys[n], s) not in self.games]

        def one(job):
            n, s = job
            if self.dead(keys[n], seeds): return
            r = self.play(keys[n], field[n], s)
            with self.lock:
                self.games[(keys[n], s)] = r; self.played += 1
                with open(self.file, 'a', encoding='utf-8') as f: f.write(json.dumps(r) + '\n')

        with ThreadPoolExecutor(self.par) as ex:
            for f in as_completed([ex.submit(one, j) for j in todo]): f.result()
        alive = {n: self.score(keys[n], seeds) for n in field if not self.dead(keys[n], seeds)}
        return sorted(alive, key=alive.get), alive


def main(a):
    field = variants()
    if a.limit: field = dict(list(field.items())[:a.limit])
    counts, keep = a.race_seeds, a.keep
    if len(keep) != len(counts) - 1: raise SystemExit('--keep needs one value less than --race-seeds')
    race = Race(a); t0 = time.time()
    print(f'race: {len(field)} variants, seeds {counts}, keep {keep}, {race.par} games at once, cycle every {race.every}; '
          f'{len(race.games)} games cached', flush=True)
    sizes = [len(field)] + [min(k + 1, len(field)) for k in keep]   # one plan for the whole race (runner bar)
    progress.plan(sum(v * (n - m) for v, n, m in zip(sizes, counts, [0] + counts)) - len(race.games))
    for i, n in enumerate(counts):
        seeds = list(range(1, n + 1))
        order, score = race.stage(field, seeds)
        out = [v for v in field if v not in score]
        base = score.get('current')
        print(f'stage {i + 1} ({len(field)} x {n} seeds): ' + ', '.join(
            f'{v} {score[v]:.1f}' + (f' ({score[v] - base:+.1f})' if base is not None else '') for v in order[:10]), flush=True)
        if out: print(f'  disqualified (deaths): {", ".join(out)}', flush=True)
        if i < len(keep):   # 'current' always goes on: it is the reference of every stage
            kept = order[:keep[i]] + (['current'] if 'current' in order[keep[i]:] else [])
            field = {v: field[v] for v in kept}
        if not field or not order: print('no variant left', flush=True); break
    h = (time.time() - t0) / 3600
    print(f'winner: {order[0] if order else "-"} | {race.played} games in {h:.2f} h'
          + (f' = {race.played / h:.0f} games/h' if race.played else '') + f' | {race.file.relative_to(tune.ROOT).as_posix()}', flush=True)
