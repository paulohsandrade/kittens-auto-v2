#!/usr/bin/env python3
"""cmaes.py - `ka.py tune --t130`: CMA-ES over the planner priority weights S.pw (docs/plans/ml-pivot.md, Phase 0).

Score = mean year of 130 kittens on the simulator from --fixture (750 if not reached, 800 on a death); lower is better.
Sessions: base (all weights 0) on the training and unseen seeds (= noise), then generations until --until/--hours; the
last part of the time is kept to check the CMA mean on the unseen seeds. Every game result is saved at once, so a
stopped run resumes. State: saves/local/tune/cma-<code fingerprint>/ ; summary also in out/tune-summary.txt.
"""
import base64, json, pickle, re, statistics, time, warnings
from concurrent.futures import ThreadPoolExecutor, wait, FIRST_COMPLETED

import tune

BOUND, SIGMA0 = 3.0, 0.5
POP, GEN_SEEDS = 12, 3      # variants per generation; games per variant (seeds rotate over the training seeds)


def weight_names():
    txt = tune.SRC.read_text(encoding='utf-8')
    block = re.search(r'\n    pw: \{(.*?)\n    \},', txt, re.S).group(1)
    return re.findall(r'(\w+):\s*-?[\d.]+', block)


class Cma:
    def __init__(self, a):
        warnings.filterwarnings('ignore')
        self.a = a
        self.t = tune.Tuner(a)          # reused for the games only (play_t130)
        self.names = weight_names()
        self.dir = tune.TUNE / f'cma-{self.t.fp}-p{a.pop or POP}s{len(a.seeds)}'   # the pickled CMA state only fits this shape; self.dir.mkdir(parents=True, exist_ok=True)
        self.t.dir = self.dir
        self.sf = self.dir / 'state.json'
        self.st = json.loads(self.sf.read_text()) if self.sf.exists() else {
            'games': {}, 'es': None, 'asked': None, 'gen': 0, 'history': [], 'checks': [], 'sec': 300}

    def save(self):
        tmp = self.sf.with_suffix('.tmp'); tmp.write_text(json.dumps(self.st)); tmp.replace(self.sf)

    def key(self, vec, seed):
        return ','.join(f'{x:.3f}' for x in vec) + f'|{seed}'

    def play(self, vec, seed):
        vid = f'c{abs(hash(tuple(vec))):x}'
        delta = {'pw.' + n: round(x, 3) for n, x in zip(self.names, vec) if abs(x) >= 0.0005}
        self.t.V[vid] = {'delta': delta, 'path': None}
        _, r, sec = self.t.play_t130((vid, 0, seed))
        return r, sec

    def year(self, vec, seed):
        r = self.st['games'][self.key(vec, seed)]
        return 800 if r['deaths'] else r['year']

    def run_games(self, jobs, deadline):
        """Plays the (vec, seed) pairs not yet known. False if the time ran out or the runner window closed first."""
        todo = list({self.key(v, s): (v, s) for v, s in jobs if self.key(v, s) not in self.st['games']}.items())
        running, ex = {}, ThreadPoolExecutor(self.par)
        ok = True
        while todo or running:
            if not self.t.runner_alive() or time.time() > deadline: ok = False; break
            while todo and len(running) < self.par:
                k, (v, s) = todo.pop(0); running[ex.submit(self.play, v, s)] = k
            done, _ = wait(list(running), timeout=10, return_when=FIRST_COMPLETED)
            for f in done:
                k = running.pop(f); r, sec = f.result()
                if r is None or 'crash' in r: raise RuntimeError(f'game failed: {r and r.get("crash")}')
                self.st['games'][k] = {'year': -r['kittens'], 'deaths': r['deaths']}
                self.st['sec'] = round(0.7 * self.st['sec'] + 0.3 * sec)
            if done: self.save()
        if not ok:
            self.t.stopping = True
            with self.t.lock:
                for p in self.t.procs: p.kill()
        ex.shutdown(wait=True, cancel_futures=True)
        return ok

    def rounds(self, games):
        """Seconds `games` games need."""
        return self.st['sec'] * -(-games // self.par) * 1.15

    def check(self, vec, deadline):
        """CMA mean vs base on the unseen seeds."""
        base = [0.0] * len(self.names)
        if not self.run_games([(v, s) for v in (base, vec) for s in self.a.unseen], deadline): return
        b = [self.year(base, s) for s in self.a.unseen]; m = [self.year(vec, s) for s in self.a.unseen]
        deaths = sum(self.st['games'][self.key(vec, s)]['deaths'] for s in self.a.unseen)
        self.st['checks'] = [c for c in self.st['checks'] if c['gen'] != self.st['gen']]
        self.st['checks'].append({'gen': self.st['gen'], 'base': b, 'mean': m, 'deaths': deaths,
                                  'weights': {n: round(x, 3) for n, x in zip(self.names, vec)}})
        (self.dir / 'best.json').write_text(json.dumps({'pw': self.st['checks'][-1]['weights']}))
        self.save()

    def run(self):
        import cma
        a, st = self.a, self.st
        t0 = time.time(); deadline = t0 + a.hours * 3600
        if a.until:
            hh, mm = map(int, a.until.split(':')); lt = time.localtime(t0)
            end = time.mktime((lt.tm_year, lt.tm_mon, lt.tm_mday, hh, mm, 0, 0, 0, -1))
            deadline = end if end > t0 else end + 86400
        self.par = a.par or self.t.ka.PAR
        pop, nseed = a.pop or POP, min(GEN_SEEDS, len(a.seeds))
        base = [0.0] * len(self.names)
        print(f"cma {self.t.fp}: {len(self.names)} weights, until {time.strftime('%m-%d %H:%M', time.localtime(deadline))}, "
              f"{self.par} games at once, pop {pop} x {nseed} seeds, resume at gen {st['gen']}", flush=True)
        if not self.run_games([(base, s) for s in a.seeds + a.unseen], deadline): return self.summary('stopped in base')
        if st['es']: es = pickle.loads(base64.b64decode(st['es']))
        else:
            es = cma.CMAEvolutionStrategy(base, SIGMA0, {'bounds': [-BOUND, BOUND], 'popsize': pop, 'CMA_diagonal': True,
                                                         'seed': 1, 'verbose': -9})
        why = 'time limit'
        while True:
            # keep time for this generation and for the unseen-seed check after it
            if time.time() + self.rounds(es.popsize * nseed) + self.rounds(len(a.unseen)) > deadline:
                if time.time() + self.rounds(es.popsize * nseed) > deadline or st['gen']: break
            if st['asked'] is None:
                st['asked'] = [[round(float(x), 3) for x in v] for v in es.ask()]
                st['es'] = base64.b64encode(pickle.dumps(es)).decode(); self.save()   # state after ask: tell() matches
            vecs = st['asked']
            seeds = [a.seeds[(st['gen'] * nseed + i) % len(a.seeds)] for i in range(nseed)]
            if not self.run_games([(v, s) for v in vecs for s in seeds], deadline): why = 'stopped mid-generation'; break
            fit = [statistics.mean(self.year(v, s) for s in seeds) for v in vecs]
            es.tell(vecs, fit)
            st['gen'] += 1; st['asked'] = None
            st['history'].append({'gen': st['gen'], 'seeds': seeds, 'best': min(fit), 'median': statistics.median(fit),
                                  'base': statistics.mean(self.year(base, s) for s in seeds)})
            st['es'] = base64.b64encode(pickle.dumps(es)).decode(); self.save()
            print(f"{time.strftime('%H:%M')} gen {st['gen']}: median {st['history'][-1]['median']:.1f} best {min(fit):.1f} "
                  f"base {st['history'][-1]['base']:.1f} (year of 130, seeds {seeds})", flush=True)
        if st['gen'] and not self.t.stopping:
            self.check([round(float(x), 3) for x in es.result.xfavorite], deadline + tune.GRACE)
        self.summary(why)

    def summary(self, why):
        st, a = self.st, self.a
        base = [0.0] * len(self.names)
        L = [f"CMA-ES {self.t.fp}: {st['gen']} generations, {len(st['games'])} games, stop: {why}"]
        if all(self.key(base, s) in st['games'] for s in a.seeds + a.unseen):
            for label, seeds in (('train', a.seeds), ('unseen', a.unseen)):
                ys = [self.year(base, s) for s in seeds]
                L.append(f"Base T(130) {label}: mean {statistics.mean(ys):.1f}, noise (sd) {statistics.stdev(ys):.1f}, per seed {ys}")
        if st['history']:
            L.append('Gain vs base per generation (median, years saved): '
                     + ' '.join(f"{h['base'] - h['median']:+.0f}" for h in st['history'][-10:]))
        if st['checks']:
            c = st['checks'][-1]
            d = [b - m for b, m in zip(c['base'], c['mean'])]
            se = statistics.stdev(d) / len(d) ** 0.5 if len(d) > 1 else 0
            L.append(f"UNSEEN check (gen {c['gen']}): {statistics.mean(d):+.1f} years saved (+-{se:.1f}), per seed {d}, deaths {c['deaths']}")
            top = sorted(c['weights'].items(), key=lambda x: -abs(x[1]))[:8]
            L.append('Biggest weights: ' + ', '.join(f'{k} {v:+.2f}' for k, v in top))
            L.append(f"Weights JSON: {(self.dir / 'best.json').as_posix()}")
        txt = '\n'.join(L) + '\n'
        (self.dir / 'summary.txt').write_text(txt, encoding='utf-8')
        (tune.H / 'out').mkdir(exist_ok=True); (tune.H / 'out' / 'tune-summary.txt').write_text(txt, encoding='utf-8')
        print(txt, end='', flush=True)


def main(a):
    c = Cma(a)
    if a.summary: return c.summary('summary only')
    c.run()
