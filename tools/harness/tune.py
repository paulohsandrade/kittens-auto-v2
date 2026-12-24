#!/usr/bin/env python3
"""tune.py - night tuner behind `ka.py tune` (design: BACKLOG 0b, DECISIONS "Night tuner rules"). No AI, no code edits.

Plays settings variants of kittens-auto.js headless, staged y50 -> y200 -> y400 on fixed seeds; every variant plays
from a fresh game and continues from its own saves. State is resumable and lives in saves/local/tune/<code
fingerprint>/ (state.json, results.jsonl, summary.txt, best.json); a change to kittens-auto.js/kg.py starts a new one.
  ka.py tune --hours 8                run (stops at the time limit or when the runner window closes)
  ka.py tune --summary                print the morning summary only
  ka.py tune --hours 8 --mode both    also try small techPath moves (mode 2; prerequisites always first)
Phases: base (current defaults) -> one-at-a-time sweep (each setting x0.5 / x2, shares +-2 steps) -> mutate the most
important 5 settings from the best variant (x0.8 / x1.25, +-1 step; the range widens when the best sits at its edge).
Score m = avg kittens + avg techs. A stage passes if m >= best so far at that stage - TOL. Any death = out.
A new best at y400 is re-checked on unseen seeds (full chain, no cuts), with the base on the same seeds.
"""
import argparse, hashlib, json, random, re, shutil, subprocess, sys, threading, time
from concurrent.futures import ThreadPoolExecutor, wait, FIRST_COMPLETED
from pathlib import Path

H = Path(__file__).resolve().parent
ROOT = H.parents[1]
ALIVE = ROOT / 'tools' / 'runner' / 'runner.alive'
SRC = ROOT / 'kittens-auto.js'
SCI = ROOT.parent / 'nuclear-unicorn' / 'kittensgame' / 'js' / 'science.js'
TUNE = H / 'saves' / 'local' / 'tune'
TOL = 1.0            # stage gate tolerance (kittens+techs)
K_IMPORTANT = 5
GRACE = 900          # s after the deadline before running games are stopped
EST0 = [90, 300, 450]  # first guesses of seconds per game per stage (measured values replace them)

# Search space: the v2 genome (kittens-auto.js DEFAULTS.params; only the keys the script reads). kinds: mul
# (weights/times), int (counts), add (shares, with step): 'key': ('mul', lo, hi) / ('add', lo, hi, step).
SPACE = {
    'params.foodReserve': ('add', 0.05, 0.30, 0.05), 'params.farmerMax': ('add', 0.30, 0.80, 0.10),
    'params.jobDwell': ('int', 50, 800), 'params.jobDeadband': ('add', 0.0, 0.25, 0.04),
    'params.scienceFloor': ('add', 0.0, 0.40, 0.06), 'params.faithShare': ('add', 0.0, 0.20, 0.03),
    'params.prodW': ('mul', 0.25, 4), 'params.enablerW': ('mul', 0.25, 4), 'params.luxW': ('mul', 0.25, 4),
    'params.noJobPrice': ('mul', 0.25, 4), 'params.minGain': ('add', 1.0, 1.6, 0.10),
    'params.switchMargin': ('add', 0.0, 0.50, 0.08), 'params.storageShare': ('add', 0.10, 0.70, 0.10),
    'params.shipW': ('mul', 0.25, 4), 'params.shipMax': ('int', 60, 500),
    'params.tradeReserve': ('add', 0.40, 1.0, 0.10),
}


def script_value(key):
    """Current value of 'params.x' in kittens-auto.js DEFAULTS."""
    m = re.search(r'\b%s: (-?[\d.]+)' % key.split('.')[-1], SRC.read_text(encoding='utf-8'))
    v = float(m.group(1))
    return int(v) if SPACE[key][0] == 'int' else v


DEFAULTS = {}   # filled from the script (below SRC), so it never goes stale
OPENING = []    # keys swept first (early gains compound)
HARD = {}       # key -> (lo, hi) limit the range never widens past; default: add 0..1, mul lo/4..hi*4
CORE = ['node', str(ROOT / 'tools' / 'core' / 'corerun.js'), '--fast-core']   # plain Node, no browser
DEFAULTS.update({k: script_value(k) for k in SPACE})

# --t130 mode: score = year of 130 kittens, one fresh game per seed on the Node core; a game that does not reach 130
# by y800 counts 800; any death = out. The score m is stored as the NEGATIVE mean year (res['k'] = -year, techs 0), so
# "higher m is better" and every gain printed is years saved.
T130 = SPACE
T130_END, CYCLE_EVERY = 800, 40          # last year played; script cycle while screening (finalists: 20)
T130_EVAL = "(()=>({k:(window.kgAuto.state.msYears||{}).k130}))()"


def hard(key):
    kind, lo, hi = SPACE[key][:3]
    return HARD.get(key, (0.0, 1.0) if kind == 'add' else (lo / 4, hi * 4))


def fmt(v): return f'{v:g}' if isinstance(v, (int, float)) else str(v)


def short(k): return k.split('.')[-1] if '.' in k else k


def defaults():
    """(current value of each SPACE key, tech order to try moves on)."""
    return dict(DEFAULTS), []


def tech_prereqs():
    """tech -> set of techs that unlock it (game source js/science.js)."""
    try: txt = SCI.read_text(encoding='utf-8')
    except OSError: return {}
    txt = txt[txt.index('techs:'):]
    end = re.search(r'\n\t\}\]', txt); txt = txt[:end.start()] if end else txt
    pre = {}
    for ch in re.split(r'\n\t\tname:\s*"', txt)[1:]:
        name = re.match(r'(\w+)"', ch).group(1)
        m = re.search(r'unlocks:\s*\{[^}]*?\btech:\s*\[([^\]]*)\]', ch)
        for t in re.findall(r'"(\w+)"', m.group(1)) if m else []: pre.setdefault(t, set()).add(name)
    return pre


def path_bad(path, pre):
    """Techs listed before every unlocker that is also in the path (a tech is unlocked by ANY one of its unlockers).
    The current path already has one (animal before archery: the script skips it until it unlocks)."""
    pos = {t: i for i, t in enumerate(path)}
    return {t for i, t in enumerate(path) if [p for p in pre.get(t, ()) if p in pos] and min(pos[p] for p in pre[t] if p in pos) > i}


def nest(flat):
    s = {}
    for k, v in flat.items():
        parts = k.split('.'); d = s
        for p in parts[:-1]: d = d.setdefault(p, {})
        d[parts[-1]] = int(v) if SPACE.get(k, ('',))[0] == 'int' else v
    return s


class Tuner:
    def __init__(self, a):
        import ka
        self.a, self.ka = a, ka
        self.t130 = bool(getattr(a, 't130', False))
        if self.t130:
            a.stages = a.stages or [T130_END]; a.seeds = a.seeds or [1, 2, 3, 4, 5, 6]; a.unseen = a.unseen or [11, 12, 13, 14]
            a.opening = a.opening or list(T130)
        else:
            a.stages = a.stages or [50, 200, 400]; a.seeds = a.seeds or [1, 2, 3]; a.unseen = a.unseen or [11, 12]
        self.fp = ka.fingerprint()
        self.dir = TUNE / (('t130-' if self.t130 else '') + self.fp + f"-c{getattr(a, 'cycle_every', CYCLE_EVERY)}"); self.dir.mkdir(parents=True, exist_ok=True)
        self.sf = self.dir / 'state.json'
        self.defs, self.path0 = defaults()
        self.pre = tech_prereqs()
        if self.sf.exists():
            self.st = json.loads(self.sf.read_text())
        else:
            self.st = {'fp': self.fp, 'years': a.stages, 'seeds': a.seeds, 'unseen': a.unseen, 'variants': {},
                       'order': [], 'sweep': [], 'phase': 'opening', 'center': 'base', 'pass': 0, 'pass_queue': [],
                       'pass_vids': [], 'pass_combo': False, 'opening_end': None, 'ranges': {k: list(v[1:3]) for k, v in SPACE.items()},
                       'est': [300] if self.t130 else EST0[:len(a.stages)], 'combo_done': False, 'sessions': []}
        self.years, self.V = self.st['years'], self.st['variants']
        self.opening = [k for k in (a.opening or OPENING) if k in SPACE]
        self.t0 = self.deadline = time.time()
        self.lock, self.procs, self.stopping = threading.Lock(), set(), False
        self.rng = random.Random()

    # ---------- variants ----------
    def add_variant(self, kind, delta, path=None, seeds=None, cut=True, **extra):
        delta = {k: v for k, v in delta.items() if abs(v - self.defs[k]) > 1e-9}
        path = path if path and path != self.path0 else None
        key = json.dumps([delta, path, seeds or self.st['seeds']], sort_keys=True)
        vid = 'base' if kind == 'base' else hashlib.sha1(key.encode()).hexdigest()[:8]
        if kind == 'recheck': vid = extra['of'] + '~u'
        if vid in self.V or (kind == 'mut' and not delta and not path): return None
        name = ','.join(f'{short(k)}={fmt(v)}' for k, v in sorted(delta.items())) or 'current'
        move = extra.pop('move', None)
        if path: name += ' path:' + (move or 'as parent')
        self.V[vid] = dict(id=vid, kind=kind, name=name, delta=delta, path=path, seeds=seeds or self.st['seeds'], cut=cut,
                           stage=-1, res={}, partial={}, status='open', **extra)
        self.st['order'].append(vid)
        return vid

    def settings(self, v):
        s = nest(v['delta'])
        if v['path']: s['techPath'] = v['path']
        return s

    def m(self, v, y):
        r = v['res'].get(str(y)); return r['m'] if r else None

    def best_m(self, si):
        ms = [self.m(v, self.years[si]) for v in self.V.values() if v['seeds'] == self.st['seeds'] and v['status'] not in ('dead', 'crash')]
        ms = [x for x in ms if x is not None]
        return max(ms) if ms else None

    def done_main(self):
        return sorted((v for v in self.V.values() if v['status'] == 'done' and v['kind'] != 'recheck'),
                      key=lambda v: -self.m(v, self.years[-1]))

    def importance(self):
        base, imp = self.V.get('base'), {}
        for v in self.V.values():
            if v.get('key') is None or not base: continue
            r = self.V[v.get('ref', 'base')]
            ys = [y for y in self.years if str(y) in v['res'] and str(y) in r['res']]
            if ys: imp[v['key']] = max(imp.get(v['key'], 0), abs(self.m(v, ys[-1]) - self.m(r, ys[-1])))
        return imp

    def mutate_val(self, k, v):
        kind, (lo, hi) = SPACE[k][0], self.st['ranges'][k]
        up = self.rng.random() < 0.5
        if kind == 'add': nv = round(v + (SPACE[k][3] if up else -SPACE[k][3]), 6)
        else:
            nv = v * (1.25 if up else 0.8)
            if kind == 'int': nv = round(nv) if round(nv) != v else v + (1 if up else -1)
        hlo, hhi = hard(k)
        if nv > hi:
            if v >= hi - 1e-9 and nv <= hhi: self.st['ranges'][k][1] = nv   # best at the edge: widen
            else: nv = hi
        if nv < lo:
            if v <= lo + 1e-9 and nv >= hlo: self.st['ranges'][k][0] = nv
            else: nv = lo
        return nv

    def move_path(self, path):
        for _ in range(50):
            i = self.rng.randrange(len(path)); d = self.rng.choice([-3, -2, -1, 1, 2, 3]); j = i + d
            if not 0 <= j < len(path): continue
            p = path[:]; t = p.pop(i); p.insert(j, t)
            if p != path and path_bad(p, self.pre) <= path_bad(path, self.pre): return p, f'{t}{d:+d}'
        return None, None

    def vals_of(self, vid):
        return dict(self.defs, **self.V[vid]['delta'])

    def around(self, keys, center, coarse):
        """One-at-a-time values around the center: x0.5/x2 (shares +-2 steps) when coarse, else x0.8/x1.25 (+-1 step)."""
        out, vals = [], self.vals_of(center)
        for k in keys:
            if k not in self.defs: continue
            kind, lo, hi, *rest = SPACE[k]; v = vals[k]; lo, hi = self.st['ranges'][k]
            f = (0.5, 2) if coarse else (0.8, 1.25); n = 2 if coarse else 1
            for nv in ([v * f[0], v * f[1]] if kind != 'add' else [v - n * rest[0], v + n * rest[0]]):
                nv = min(hi, max(lo, nv)); nv = round(nv) if kind == 'int' else round(nv, 6)
                if abs(nv - v) > 1e-9 and [k, nv] not in out: out.append([k, nv])
        return out

    def waiting(self, vids):
        return any(self.V[x]['stage'] < 0 and self.V[x]['status'] == 'open' for x in vids)

    def improving(self, vids, ref):
        """key -> (gain, value) of the best direction per key that beat ref at the deepest common stage."""
        good, r = {}, self.V[ref]
        for x in vids:
            v = self.V[x]
            if v.get('key') is None or v['status'] in ('dead', 'crash'): continue
            ys = [y for y in self.years if str(y) in v['res'] and str(y) in r['res']]
            g = self.m(v, ys[-1]) - self.m(r, ys[-1]) if ys else 0
            if g > 0 and g > good.get(v['key'], (0,))[0]: good[v['key']] = (g, v['delta'][v['key']])
        return good

    def end_opening(self, why):
        st = self.st; st['phase'] = 'rest'
        st['opening_end'] = why
        st['sweep'] = self.around([k for k in SPACE if k not in self.opening], st['center'], True)
        print(f"opening phase ended ({why}); center: {self.V[st['center']]['name'][:80]}", flush=True)

    def next_variant(self):
        st = self.st
        if 'base' not in self.V: st['center'] = 'base'; return self.add_variant('base', {})
        if st['phase'] == 'opening':
            if time.time() - self.t0 >= self.a.opening_share * (self.deadline - self.t0):
                self.end_opening(f"time cap {self.a.opening_share:.0%} of the run")
        while st['phase'] == 'opening':
            if not st['pass_queue'] and not st['pass_vids']:
                st['pass'] += 1; st['pass_combo'] = False
                st['pass_queue'] = self.around(self.opening, st['center'], st['pass'] == 1)
            c = st['center']
            while st['pass_queue']:
                k, nv = st['pass_queue'].pop(0)
                vid = self.add_variant('open', dict(self.vals_of(c), **{k: nv}), key=k, ref=c)
                if vid: st['pass_vids'].append(vid); return vid
            if self.waiting(st['pass_vids'] + [c]): return None
            if not st['pass_combo']:   # every improving direction of this pass, together
                st['pass_combo'] = True
                good = self.improving(st['pass_vids'], c)
                if len(good) > 1:
                    vid = self.add_variant('open', dict(self.vals_of(c), **{k: g[1] for k, g in good.items()}), ref=c, combo=True)
                    if vid: st['pass_vids'].append(vid); return vid
            y = self.years[0]
            ok = [self.V[x] for x in st['pass_vids'] if self.V[x]['status'] not in ('dead', 'crash') and self.m(self.V[x], y) is not None]
            best = max(ok, key=lambda v: self.m(v, y), default=None)
            gain = self.m(best, y) - self.m(self.V[c], y) if best else 0
            print(f"opening pass {st['pass']}: best y50 {gain:+.1f} vs center ({best['name'][:60] if best else '-'})", flush=True)
            st['pass_vids'] = []
            if gain >= self.noise_limit(): st['center'] = best['id']   # carry the best opening forward
            else: self.end_opening(f"pass {st['pass']} gained {gain:+.1f} < noise {self.noise_limit():.1f}")
        c = st['center']
        while st['sweep']:
            k, nv = st['sweep'].pop(0)
            vid = self.add_variant('sweep', dict(self.vals_of(c), **{k: nv}), key=k, ref=c)
            if vid: return vid
        if self.waiting([v['id'] for v in self.V.values() if v['kind'] == 'sweep'] + [c]): return None
        if not st['combo_done']:
            st['combo_done'] = True
            good = self.improving([v['id'] for v in self.V.values() if v['kind'] == 'sweep'], c)
            if len(good) > 1:
                vid = self.add_variant('mut', dict(self.vals_of(c), **{k: g[1] for k, g in good.items()}), parent=c)
                if vid: return vid
        imp = self.importance()
        keys = [k for k, _ in sorted(imp.items(), key=lambda x: -x[1])[:K_IMPORTANT]] or self.opening[:K_IMPORTANT]
        done, cv = self.done_main(), self.V[c]
        for i in range(90):
            if i == 30: keys = [k for k in SPACE if k in self.defs]   # the important ones are exhausted: try all
            par = done[0] if done and self.rng.random() < 0.75 else (self.rng.choice(done[:3]) if done else cv)
            vals = self.vals_of(par['id']); path = par['path'] or self.path0
            move = None
            if self.a.mode in ('path', 'both') and (self.a.mode == 'path' or self.rng.random() < 0.4):
                path, move = self.move_path(path)
                if not path: continue
            else:
                for k in self.rng.sample(keys, min(len(keys), self.rng.choice([1, 1, 2, 2, 3]))):
                    vals[k] = self.mutate_val(k, vals[k])
            vid = self.add_variant('mut', vals, path=path, parent=par['id'], move=move)
            if vid: return vid
        return None

    # ---------- games ----------
    def save(self, vid, seed, y): return self.dir / 'saves' / vid / f's{seed}-y{y}.txt'

    def tasks(self, v):
        si = v['stage'] + 1
        return [(v['id'], si, s) for s in v['seeds'] if str(s) not in v['partial']]

    def play_t130(self, task):
        """One fresh game until 130 kittens. r['kittens'] = -year (see T130)."""
        vid, si, seed = task
        args = CORE + ['--seed', str(seed), '--ticks', str(T130_END * 4000), '--log', '0', '--settings', json.dumps(self.settings(self.V[vid])),
                       '--eval', T130_EVAL, '--stop-kittens', '130', '--cycle-every', str(getattr(self.a, 'cycle_every', CYCLE_EVERY))]
        t0 = time.time()
        p = subprocess.Popen(args, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
        with self.lock: self.procs.add(p)
        try: out, err = p.communicate(timeout=3600)
        except subprocess.TimeoutExpired: p.kill(); out, err = '', 'timeout'
        with self.lock: self.procs.discard(p)
        if self.stopping: return task, None, 0
        try:
            r = json.loads(out.strip().splitlines()[-1])
            year = json.loads(r.get('eval') or '{}').get('k')
        except Exception: return task, {'crash': ((err or out or 'no output').strip().splitlines() or ['?'])[-1][-160:]}, time.time() - t0
        return task, {'kittens': -(year if isinstance(year, int) else T130_END), 'techs': [],
                      'deaths': r['deaths'] - r.get('startDeaths', 0)}, time.time() - t0

    def play(self, task):
        if self.t130: return self.play_t130(task)
        vid, si, seed = task
        v, y = self.V[vid], self.years[si]
        prev = self.years[si - 1] if si else 0
        args = CORE + ['--seed', str(seed), '--ticks', str((y - prev) * 4000), '--log', '0', '--settings', json.dumps(self.settings(v)),
                       '--cycle-every', str(20 if v['kind'] == 'recheck' else getattr(self.a, 'cycle_every', CYCLE_EVERY))]
        if si: args += ['--load', str(self.save(vid, seed, prev))]
        if si < len(self.years) - 1:
            self.save(vid, seed, y).parent.mkdir(parents=True, exist_ok=True); args += ['--save-out', str(self.save(vid, seed, y))]
        t0 = time.time()
        p = subprocess.Popen(args, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
        with self.lock: self.procs.add(p)
        try: out, err = p.communicate(timeout=max(1800, 6 * self.st['est'][si]))
        except subprocess.TimeoutExpired: p.kill(); out, err = '', 'timeout'
        with self.lock: self.procs.discard(p)
        if self.stopping: return task, None, 0
        try: r = json.loads(out.strip().splitlines()[-1])
        except Exception: r = {'crash': ((err or out or 'no output').strip().splitlines() or ['?'])[-1][-160:]}
        return task, r, time.time() - t0

    def finish_stage(self, v):
        si = v['stage'] + 1; y = self.years[si]
        rs = [v['partial'][str(s)] for s in v['seeds']]
        crash = [r['crash'] for r in rs if 'crash' in r]
        res = {'k': [r.get('kittens', 0) for r in rs], 't': [len(r.get('techs', [])) for r in rs], 'd': [r.get('deaths', 0) for r in rs]}
        res['m'] = round((sum(res['k']) + sum(res['t'])) / len(rs), 2)
        best = self.best_m(si)
        v['res'][str(y)] = res; v['stage'] = si; v['partial'] = {}
        if crash: v['status'] = 'crash'; res['crash'] = crash[0]
        elif any(res['d']): v['status'] = 'dead'
        elif si == len(self.years) - 1: v['status'] = 'done'
        elif v['cut'] and best is not None and res['m'] < best - TOL: v['status'] = 'cut'
        if v['status'] != 'open': shutil.rmtree(self.dir / 'saves' / v['id'], ignore_errors=True)
        line = {'time': time.strftime('%m-%d %H:%M'), 'id': v['id'], 'kind': v['kind'], 'name': v['name'], 'y': y, **res,
                'best': best, 'status': v['status']}
        with open(self.dir / 'results.jsonl', 'a', encoding='utf-8') as f: f.write(json.dumps(line) + '\n')
        print(f"{line['time']} {v['id']} y{y} m {res['m']:.1f} (best {fmt(best) if best is not None else '-'}) {v['status']} {v['name'][:70]}", flush=True)
        # a new best at the last stage -> re-check it on unseen seeds (and the current settings there)
        if v['status'] == 'done' and v['kind'] != 'recheck' and v['id'] != 'base':
            d, base = self.done_main(), self.V['base']
            if d and d[0] is v and self.m(base, y) is not None and res['m'] > self.m(base, y):
                self.add_variant('recheck', {}, seeds=self.st['unseen'], cut=False, of='base')
                self.add_variant('recheck', v['delta'], path=v['path'], seeds=self.st['unseen'], cut=False, of=v['id'])

    def runner_alive(self):
        if self.a.no_runner_check: return True
        try: return time.time() - ALIVE.stat().st_mtime < 60
        except OSError: return False

    def write_state(self):
        tmp = self.sf.with_suffix('.tmp'); tmp.write_text(json.dumps(self.st)); tmp.replace(self.sf)

    def run(self):
        t0 = self.t0 = time.time(); deadline = t0 + self.a.hours * 3600
        if self.a.until:   # local clock time HH:MM, the next one (tonight or tomorrow morning)
            hh, mm = map(int, self.a.until.split(':')); lt = time.localtime(t0)
            end = time.mktime((lt.tm_year, lt.tm_mon, lt.tm_mday, hh, mm, 0, 0, 0, -1))
            deadline = end if end > t0 else end + 86400
        self.deadline = deadline
        par = self.a.par or self.ka.PAR
        games = stages = 0
        print(f"tuner {self.fp}: until {time.strftime('%m-%d %H:%M', time.localtime(deadline))}, {par} games at once, seeds {self.st['seeds']}, stages {self.years}, mode {self.a.mode}", flush=True)
        running, why = {}, 'time limit'
        ex = ThreadPoolExecutor(par)
        while True:
            if not self.runner_alive(): why = 'runner closed'; break
            now = time.time()
            while len(running) < par and now < deadline:
                busy = set(running.values())
                ready = [t for v in self.V.values() if v['status'] == 'open' for t in self.tasks(v)
                         if t not in busy and now + 1.15 * self.st['est'][t[1]] < deadline]
                if not ready:
                    if now + 1.15 * self.st['est'][0] >= deadline or not self.next_variant(): break
                    continue
                t = max(ready, key=lambda t: (t[1], -self.st['order'].index(t[0])))
                running[ex.submit(self.play, t)] = t
            if not running: why = 'time limit' if time.time() + 1.15 * self.st['est'][0] >= deadline else 'nothing left to try'; break
            if time.time() > deadline + GRACE: why = 'time limit (late games stopped)'; break
            done, _ = wait(list(running), timeout=10, return_when=FIRST_COMPLETED)
            for f in done:
                (vid, si, seed), r, sec = f.result(); running.pop(f)
                v = self.V[vid]; v['partial'][str(seed)] = r; games += 1
                if 'crash' not in r: self.st['est'][si] = round(0.7 * self.st['est'][si] + 0.3 * sec)
                if all(str(s) in v['partial'] for s in v['seeds']): self.finish_stage(v); stages += 1
            if done: self.write_state()
        self.stopping = True
        with self.lock:
            for p in self.procs: p.kill()
        ex.shutdown(wait=True, cancel_futures=True)
        self.st['sessions'].append({'start': time.strftime('%Y-%m-%d %H:%M', time.localtime(t0)), 'hours': round((time.time() - t0) / 3600, 2),
                                    'games': games, 'stages': stages, 'stop': why})
        self.write_state()
        print(f'stopped: {why}; {games} games, {stages} stage results this session', flush=True)
        self.summary()

    # ---------- summary (<= 10 lines) ----------
    def summary(self):
        V, Y = self.V, self.years
        base = V.get('base'); main = [v for v in V.values() if v['kind'] != 'recheck']
        n = lambda st: sum(1 for v in main if v['status'] == st)
        s = self.st['sessions'][-1] if self.st['sessions'] else {}
        L = [f"Tuner {self.fp} (last run {s.get('hours', 0)} h, stop: {s.get('stop', '-')}): {len(main)} variants; reached "
             + ' / '.join(f"y{y} {sum(1 for v in main if str(y) in v['res'])}" for y in Y)
             + f"; out: cut {n('cut')}, deaths {n('dead')}, crash {n('crash')}; open {n('open')}"]
        if not base or not base['res']:
            L.append('Current settings not measured yet.'); return self.emit(L)
        avg = lambda r, f: sum(r[f]) / len(r[f])
        if self.t130:
            L.append('T(130) mode: score = -year of 130 kittens, so "kittens +X" below = X YEARS SAVED. Current T(130) mean year '
                     + ', '.join(f"{-avg(base['res'][str(y)], 'k'):.1f}" for y in Y if str(y) in base['res']) + (' (DEATHS in current!)' if base['status'] == 'dead' else ''))
        else: L.append('Current: ' + ', '.join(f"y{y} {avg(base['res'][str(y)], 'k'):.1f} kittens {avg(base['res'][str(y)], 't'):.1f} techs"
                                         for y in Y if str(y) in base['res']) + (' (DEATHS in current!)' if base['status'] == 'dead' else ''))
        cand = [v for v in main if v['id'] != 'base' and v['status'] not in ('dead', 'crash', 'cut') and v['stage'] >= 0
                and str(Y[v['stage']]) in base['res']]
        cand.sort(key=lambda v: (v['stage'], self.m(v, Y[v['stage']]) - self.m(base, Y[v['stage']])), reverse=True)
        for i, v in enumerate(cand[:3]):
            y = Y[v['stage']]; r, b = v['res'][str(y)], base['res'][str(y)]
            ps = [round(r['k'][j] + r['t'][j] - b['k'][j] - b['t'][j], 1) for j in range(len(r['k']))]
            g = self.m(v, y) - self.m(base, y)
            if v['stage'] < len(Y) - 1: verdict = f'not finished (only to y{y})'
            elif g >= 1 and min(ps) > 0:
                u, ub = V.get(v['id'] + '~u'), V.get('base~u')
                if u and ub and u['status'] == 'done' and ub['status'] == 'done':
                    gu = self.m(u, Y[-1]) - self.m(ub, Y[-1])
                    verdict = f'REAL (unseen seeds {gu:+.1f})' if gu > 0 else f'noise (unseen seeds {gu:+.1f})'
                else: verdict = 'likely real (unseen-seed check not finished)'
            elif g > 0: verdict = 'maybe noise (not better on every seed)'
            else: verdict = 'no gain'
            L.append(f"#{i+1} y{y} {g:+.1f} (kittens {avg(r, 'k') - avg(b, 'k'):+.1f}, techs {avg(r, 't') - avg(b, 't'):+.1f}; "
                     f"per seed {ps}) {verdict} | {v['name'][:80]}")
        imp = sorted(self.importance().items(), key=lambda x: -x[1])[:6]
        if imp: L.append('Matters most (sweep, |change| vs current): ' + ', '.join(f'{short(k)} {x:.1f}' for k, x in imp))
        st, op = self.st, [v for v in V.values() if v['kind'] == 'open']
        L.append(f"Opening: {len(op)} variants, {st['pass']} pass(es), " + (f"ended: {st['opening_end']}" if st['opening_end'] else 'still running')
                 + f"; center now: {V[st['center']]['name'][:60]}; seed noise y{Y[0]} ~{self.noise():.1f}")
        sw = [v for v in V.values() if v['kind'] == 'sweep']
        L.append(f"Other settings sweep: {sum(1 for v in sw if v['stage'] >= 0)}/{len(sw) + len(st['sweep'])} measured; mutants "
                 f"{sum(1 for v in V.values() if v['kind'] == 'mut')}; s/game {dict(zip(Y, st['est']))}; runs {len(st['sessions'])}")
        if cand:
            (self.dir / 'best.json').write_text(json.dumps(self.settings(cand[0])))
            L.append(f"#1 settings JSON: {(self.dir / 'best.json').as_posix().split('kittens-auto-git/')[-1]}")
        return self.emit(L)

    def noise_limit(self):
        """--noise N, or auto (0): the measured seed noise once there are >= 6 comparisons, at least 0.5; 1.0 before."""
        if self.a.noise: return self.a.noise
        return max(0.5, self.noise()) if self._n_noise() >= 6 else 1.0

    def _n_noise(self):
        y = str(self.years[0])
        return sum(1 for v in self.V.values() if v.get('ref') in self.V and y in v['res'] and y in self.V[v['ref']]['res'])

    def noise(self):
        """Seed noise of a difference of two y50 averages: median spread of per-seed differences / sqrt(seeds)."""
        y, sds = str(self.years[0]), []
        for v in self.V.values():
            r = self.V.get(v.get('ref') or '', {}).get('res', {}).get(y) if v.get('ref') else None
            if not r or y not in v['res'] or len(r['k']) < 2: continue
            d = [a + b - c - e for a, b, c, e in zip(v['res'][y]['k'], v['res'][y]['t'], r['k'], r['t'])]
            mu = sum(d) / len(d); sds.append((sum((x - mu) ** 2 for x in d) / (len(d) - 1)) ** 0.5 / len(d) ** 0.5)
        return sorted(sds)[len(sds) // 2] if sds else 0.0

    def emit(self, L):
        txt = '\n'.join(L[:10]) + '\n'
        (self.dir / 'summary.txt').write_text(txt, encoding='utf-8')
        (H / 'out').mkdir(exist_ok=True); (H / 'out' / 'tune-summary.txt').write_text(txt, encoding='utf-8')
        print(txt, end='', flush=True)


def main(a):
    t = Tuner(a)
    if a.summary: t.summary(); return
    t.run()
