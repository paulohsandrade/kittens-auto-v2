#!/usr/bin/env python3
"""ka.py - one command for the Kittens Auto harness. Prints <= ~10 lines; the full output goes to tools/harness/out/.

  ka.py status                        versions (dev/main), git, last gate, fixtures, runner (no game; runs anywhere)
  ka.py gate                          release check (gate.py); the result is kept for `status`
  ka.py bench [START] [--ticks N] [--seeds K] VARIANT ...
        VARIANT = name | name:key=val,key=val | 'name={"key":val}'   (val: number/true/false/JSON, else a string)
        one line per variant: avg kittens, techs, deaths, and kittens/techs per seed
  ka.py long [START] [--seeds 1 2] [--segments 4] [--ticks 400000]   segments with saves -> saves/local/long-s<seed>/
  ka.py probe NAME [START] [--ticks N] [--seed S]     run probes/NAME.js (or an inline JS expression) after N ticks
  ka.py ledger [START] [--ticks N] [--res wood]       where each resource went (kgAuto.state.spent)
  ka.py run [START] [--ticks N] [--seed S] [--set k=v,...] [--log N]   one game, short summary
  ka.py fixture [y50 y100 y200 y300] [--seeds 1 2]   checkpoint saves, rebuilt only when the code changed
  ka.py profile [START] [--ticks N]                    top functions by self time
  ka.py long ... --sim [--jump 300] [--sim-shim]   same, with the fast simulator (screening only)
  ka.py simcheck --real REPORT --sim REPORT   compare real vs sim long reports (SIMULATOR_PLAN section 5)
  ka.py simdiff [START] [--ticks 4000] [--seeds 1 2 3] [--jump 20]   real vs --sim on the same save, no script (lines >1% off)
  ka.py speed                                          ticks/s, boot time, script share + which speed options keep results
  ka.py tune --hours N | --until HH:MM [--mode settings|path|both] [--summary]   night tuner (tune.py): resumable settings search
  ka.py tune --core   seed racing on the core, 27 variants x 4 seeds -> 9 x 12 -> 3 x 36 (race.py)
START = --load SAVE | --fixture yNNN[:SEED] | nothing (fresh game). Short form: --load y300 = saves/local/long-s1/y300.txt
"""
import argparse, hashlib, json, os, re, subprocess, sys, time
from concurrent.futures import ThreadPoolExecutor, as_completed
import progress
from pathlib import Path

H = Path(__file__).resolve().parent
ROOT = H.parents[1]
OUT = H / 'out'
FIX = H / 'saves' / 'local' / 'fix'
PROBES = H / 'probes'
PAR = max(1, (os.cpu_count() or 2) - 1)
FIX_YEARS = [50, 100, 200, 300]   # checkpoint years; 4000 ticks per year


class Report:
    """Collects lines; prints at most `short` of them, writes all to out/<name>-<time>.txt."""
    def __init__(self, name):
        OUT.mkdir(exist_ok=True)
        self.path = OUT / f"{name}-{time.strftime('%m%d-%H%M%S')}-{os.getpid()}.txt"
        self.lines, self.t0 = [], time.time()

    def full(self, text):  # only to the file
        with open(self.path, 'a', encoding='utf-8') as f: f.write(text.rstrip('\n') + '\n')

    def say(self, line):  # screen + file
        print(line, flush=True); self.full(line)

    def end(self, extra=''):
        self.say(f"[{time.time() - self.t0:.0f} s] full output: {self.path.relative_to(ROOT).as_posix()} {extra}".rstrip())


def kg(args, timeout=3600, part=''):
    """One game through kg.py --json. Returns the final snapshot dict (or {'crash': text}). part: label for progress."""
    env = dict(os.environ, KA_PART=part) if part else None
    cmd = [sys.executable, str(H / 'kg.py'), '--json']
    if '--core' in args:  # native-sim P7: plain-Node core (tools/core/corerun.js); same JSON as kg.py
        cmd, args = ['node', str(ROOT / 'tools' / 'core' / 'corerun.js')], [x for x in args if x != '--core']
    r = subprocess.run(cmd + args, capture_output=True, text=True, timeout=timeout, env=env)
    try:
        return json.loads(r.stdout.strip().splitlines()[-1])
    except Exception:
        lines = [l for l in (r.stderr or r.stdout or 'no output').strip().splitlines() if l.strip()]
        return {'crash': (lines or ['no output'])[-1][-200:]}


def parse_val(v):
    try: return json.loads(v)
    except Exception: return v


def parse_variant(text):
    """name | name:k=v,k=v | name={json}"""
    if '=' in text and text.split('=', 1)[1].lstrip().startswith('{') and ':' not in text.split('=', 1)[0]:
        name, js = text.split('=', 1); return name, json.loads(js)
    name, _, rest = text.partition(':')
    s = {}
    for kv in filter(None, rest.split(',')):
        k, _, v = kv.partition('='); s[k.strip()] = parse_val(v.strip())
    return name, s


def parse_set(text):
    flat = parse_variant('x:' + text)[1] if text else {}
    out = {}
    for k, v in flat.items():  # 'pw.factory=2' -> {'pw': {'factory': 2}} (the script ignores dotted keys)
        d = out
        *head, last = k.split('.')
        for p in head:
            d = d.setdefault(p, {})
        d[last] = v
    return out


# ---------- fixtures (checkpoint saves with a fingerprint) ----------
def fingerprint(settings=None):
    h = hashlib.sha256()
    for f in (ROOT / 'kittens-auto.js', H / 'kg.py', H / 'scenarios' / 'fresh.js'):
        h.update(f.read_bytes().replace(b'\r\n', b'\n'))
    h.update(json.dumps(settings or {}, sort_keys=True).encode())
    return h.hexdigest()[:12]


def fix_path(year, seed): return FIX / f's{seed}' / f'y{year}.txt'


def fix_fresh(year, seed):
    m = FIX / f's{seed}' / 'manifest.json'
    if not m.exists() or not fix_path(year, seed).exists(): return False
    return json.loads(m.read_text()).get(str(year)) == fingerprint()


def build_fixtures(years, seeds, rep):
    """Chain fresh -> y50 -> y100 -> ... per seed (seeds in parallel); reuses checkpoints whose fingerprint matches."""
    fp, top = fingerprint(), max(years)
    chain = [y for y in FIX_YEARS if y <= top] + ([top] if top not in FIX_YEARS else [])
    def one(seed):
        d = FIX / f's{seed}'; d.mkdir(parents=True, exist_ok=True)
        mf = d / 'manifest.json'
        man = json.loads(mf.read_text()) if mf.exists() else {}
        prev, py, out = None, 0, []
        for y in chain:
            if man.get(str(y)) == fp and fix_path(y, seed).exists():
                prev, py = fix_path(y, seed), y; continue
            args = ['--seed', str(seed), '--ticks', str((y - py) * 4000), '--save-out', str(fix_path(y, seed))]
            r = kg(args + (['--load', str(prev)] if prev else []))
            if 'crash' in r: out.append(f's{seed} y{y} CRASH {r["crash"][-150:]}'); break
            man[str(y)] = fp; mf.write_text(json.dumps(man))
            out.append(f's{seed} y{y} built: kittens {r["kittens"]} techs {len(r["techs"])} ({r["timing"]["totalMs"]/1000:.0f} s)')
            prev, py = fix_path(y, seed), y
        return out
    with ThreadPoolExecutor(len(seeds)) as ex:
        for lines in ex.map(one, seeds):
            for l in lines: rep.say(l)


def start_args(a, rep=None):
    """--load / --fixture -> kg.py args."""
    if getattr(a, 'fixture', None):
        y, _, sd = a.fixture.lstrip('y').partition(':'); y, sd = int(y), int(sd or 1)
        if not fix_fresh(y, sd):
            (rep.say if rep else print)(f'fixture y{y} s{sd} missing or stale (code changed): building it first')
            build_fixtures([y], [sd], rep or Report('fixture'))
        return ['--load', str(fix_path(y, sd))]
    if getattr(a, 'load', None):
        p = a.load
        if re.fullmatch(r'y\d+', p): p = str(H / 'saves' / 'local' / 'long-s1' / f'{p}.txt')
        return ['--load', p]
    return []


def add_start(ap):
    ap.add_argument('--load', help='save file (or yNNN = saves/local/long-s1/yNNN.txt)')
    ap.add_argument('--fixture', help='yNNN[:SEED] checkpoint built from a fresh game with the current code')


# ---------- subcommands ----------
def git(*args):
    try: return subprocess.run(['git', '-C', str(ROOT)] + list(args), capture_output=True, text=True, timeout=30).stdout.strip()
    except Exception: return ''


def cmd_status(a):
    ver = lambda text: (re.search(r"VERSION\s*=\s*['\"]([^'\"]+)", text or '') or [None, '?'])[1]
    print(f"script: dev(work tree) {ver((ROOT / 'kittens-auto.js').read_text(encoding='utf-8'))}, "
          f"origin/main (may be stale) {ver(git('show', 'main:kittens-auto.js') or git('show', 'origin/main:kittens-auto.js'))}")
    dirty = [l for l in git('status', '--short').splitlines() if l.strip()]
    print(f"git: {git('rev-parse', '--abbrev-ref', 'HEAD')} {git('log', '--oneline', '-1')[:70]} | {len(dirty)} changed files")
    last = OUT / 'gate-last.txt'
    print('last gate: ' + (' | '.join(last.read_text(encoding='utf-8').splitlines()[:1] + last.read_text(encoding='utf-8').splitlines()[-1:]) if last.exists() else 'none'))
    fp = fingerprint()
    fx = [f'y{y}s{s}' + ('' if fix_fresh(y, s) else '(stale)') for s in (1, 2) for y in FIX_YEARS if fix_path(y, s).exists()]
    print(f"fixtures (code {fp}): {' '.join(fx) or 'none'}")
    al = ROOT / 'tools' / 'runner' / 'runner.alive'
    print('runner: ' + ('open' if al.exists() and time.time() - al.stat().st_mtime < 15 else 'CLOSED (user: start tools\\runner\\start_runner.bat)'))
    for l in progress.lines(): print('  running: ' + l)


def cmd_gate(a):
    rep = Report('gate')
    r = subprocess.run([sys.executable, str(H / 'gate.py')] + (['--update'] if a.update else []), capture_output=True, text=True)
    lines = [l for l in r.stdout.splitlines() if l.strip()] or [(r.stderr or 'no output')[-300:]]
    for l in lines: rep.say(l)
    head = f"{time.strftime('%Y-%m-%d %H:%M')} commit {git('rev-parse', '--short', 'HEAD') or '?'} ({time.time() - rep.t0:.0f} s)"
    (OUT / 'gate-last.txt').write_text(head + '\n' + '\n'.join(lines) + '\n', encoding='utf-8')
    rep.end(); sys.exit(r.returncode)


def cmd_bench(a):
    rep = Report('bench')
    variants = dict(parse_variant(v) for v in (a.variants or ['base']))
    start = start_args(a, rep)
    jobs = [(n, s, sd) for n, s in variants.items() for sd in range(1, a.seeds + 1)]
    rep.full(f'start {start} ticks {a.ticks} seeds {a.seeds} variants {json.dumps(variants)}')
    run = lambda j: kg(start + ['--ticks', str(a.ticks), '--seed', str(j[2]), '--log', '0', '--settings', json.dumps(j[1])] + (['--core'] if a.core else []) + wake_args(a) + run_args(a))
    progress.plan(len(jobs))
    with ThreadPoolExecutor(min(PAR, len(jobs))) as ex:
        res = list(ex.map(run, jobs))
    by = {}
    for (n, _, sd), r in zip(jobs, res): by.setdefault(n, []).append(r)
    for n, rs in by.items():
        rep.full(n + ' ' + json.dumps(rs))
        bad = [r for r in rs if 'crash' in r]
        if bad: rep.say(f'{n:12} CRASH {bad[0]["crash"][-160:]!r}'); continue
        avg = lambda f: sum(f(r) for r in rs) / len(rs)
        errs = sorted({e for r in rs for e in r.get('errors', [])})
        rep.say(f"{n:12} y{rs[0]['year']} kittens {avg(lambda r: r['kittens']):5.1f} techs {avg(lambda r: len(r['techs'])):4.1f} "
                f"dead {avg(lambda r: r['deaths']):3.1f} | per seed k{[r['kittens'] for r in rs]} t{[len(r['techs']) for r in rs]}"
                + ''.join(f" {k[:4]}{[int(k in r['techs']) for r in rs]}" for k in ('electricity', 'industrialization'))
                + (f' ERR {errs[0][:60]}' if errs else ''))
    ms = [r['timing']['ticksMs'] for r in res if 'timing' in r]
    rep.end(f'| {a.ticks * len(ms) / max(1, sum(ms)) * 1000:.0f} ticks/s per game' if ms else '')


EVAL_LONG = ("(()=>{const b=game.bld,sp=window.kgAuto.state; return {kittens:game.village.getKittens(), "
             "techs:game.science.techs.filter(t=>t.researched).length, huts:b.get('hut').val, logH:b.get('logHouse').val, "
             "mansion:b.get('mansion').val, pol:game.science.policies.filter(p=>p.researched).length, "
             "target:sp.target&&sp.target.name, ship:Math.round(game.resPool.get('ship').value), "
             "tiy:(()=>{const d=game.diplomacy,z=d.get('zebras'),s=game.resPool.get('ship').value; if(!z||!z.unlocked) return 0; "
             "const st=Math.min(0,d.getFinalStanding(z)), tp=game.bld.getBuildingExt('tradepost').meta.effects, "
             "rel=game.getEffect('zebraRelationModifier')*((tp&&tp.tradeRatio)||0), "
             "tpt=(1+st)*(1.5+0.03*s)*(1+rel)*d.getTradeVolume()*Math.min(1,0.15+0.0035*s), "
             "g=Math.max(0,game.getResourcePerTick('gold',true))*4000/d.getGoldCost(); return Math.round(g*tpt);})(), "
             "shipLast:sp.shipLast, ms:sp.msYears||{}, chains:(sp.milestones||[]).join('; '), "
             "idle:sp.jobKC?Math.round(1000*(sp.idleKC||0)/sp.jobKC)/10:null, "
             "cap:Object.fromEntries(Object.entries(sp.capped||{}).map(([k,v])=>[k,Math.round(100*v/Math.max(1,sp.cycles))]))}})()")


def sim_args(a):
    """--sim / --jump / --sim-shim -> kg.py args (screening simulator; sim/jump.js)."""
    if not getattr(a, 'sim', False): return []
    return ['--sim', '--jump', str(a.jump)] + (['--sim-shim'] if a.sim_shim else [])


def wake_args(a):
    """--wake N -> corerun.js (P8: script runs only on change, at least every N ticks)."""
    if not a.wake: return []
    if not a.core: sys.exit('--wake needs --core')
    return ['--wake', str(a.wake)]


def run_args(a):
    """--stop-kittens / --cycle-every -> kg.py and corerun.js args (nothing when unset)."""
    s, c = getattr(a, 'stop_kittens', 0), getattr(a, 'cycle_every', 20)
    return (['--stop-kittens', str(s)] if s else []) + (['--cycle-every', str(c)] if c != 20 else [])


def eldermass():
    """Dec 15-31: the game grants +10 happiness, so measurements only compare inside the same window."""
    t = time.localtime(); return int(t.tm_mon == 12 and t.tm_mday >= 15)


def ref_header(a):
    return f"# ref side={'core' if a.core else 'real'} fp={fingerprint(parse_set(a.set))} eldermass={eldermass()} ticks={a.ticks}" + (f' wake={a.wake}' if a.wake else '') + (f" every={a.cycle_every}" if getattr(a, 'cycle_every', 20) != 20 else '')


def load_ref(a):
    """--reuse FILE: {seed: report lines} of saved games, refused unless they match this run's conditions."""
    lines = Path(a.reuse).read_text(encoding='utf-8-sig').splitlines()
    want = ref_header(a)
    if lines[0] != want or a.load or a.fixture or a.start_year is not None or a.sim:
        sys.exit(f'--reuse refused: file has "{lines[0]}", this run needs "{want}" from a fresh game without --sim')
    out = {}
    for l in lines[1:]:
        m = re.match(r's(\d+) y\d+ kittens ', l)
        if m: out.setdefault(int(m[1]), []).append(l)
    return out


def seed_run(a, rep, first, y0, seed):
    d = H / 'saves' / 'local' / f'long-s{seed}{a.tag}'; d.mkdir(parents=True, exist_ok=True)
    prev, out = first, []
    for i in range(1, a.segments + 1):
        year = y0 + i * a.ticks // 4000
        r = kg(prev + ['--seed', str(seed), '--ticks', str(a.ticks), '--log', '0', '--save-out', str(d / f'y{year}.txt'), '--eval', EVAL_LONG, '--settings', json.dumps(parse_set(a.set))] + sim_args(a) + (['--core'] if a.core else []) + wake_args(a) + run_args(a),
               part=f'seg {i}/{a.segments}')
        if 'crash' in r: out.append(f's{seed} y{year} CRASH {r["crash"][-150:]!r}'); break
        ev = json.loads(r.get('eval') or '{}')
        out.append(f"s{seed} y{year} kittens {r['kittens']} techs {len(r['techs'])} dead {r['deaths']} mansion {ev.get('mansion')} ship {ev.get('ship')} tiy {ev.get('tiy')} target {ev.get('target')} idle% {ev.get('idle')}"
                   + (' ms ' + ','.join(f'{k[:4]}:{v}' for k, v in (ev.get('ms') or {}).items()) if ev.get('ms') else ''))
        rep.full(f's{seed} y{year} ' + json.dumps(ev))
        prev = ['--load', str(d / f'y{year}.txt')]
        if (a.stop130 or getattr(a, 'stop_kittens', 0)) and ((ev.get('ms') or {}).get('k130') or r['kittens'] >= 130): break
    return out


def cmd_long(a):
    rep = Report('long')
    first = start_args(a, rep)
    y0 = a.start_year if a.start_year is not None else (int(re.search(r'y(\d+)', first[1]).group(1)) if first and re.search(r'y(\d+)\.txt$', first[1]) else 0)
    ref = load_ref(a) if a.reuse else {}
    new = [s for s in a.seeds if s not in ref]
    for seed in a.seeds:
        for l in ref.get(seed, []): rep.say(l)
    if a.reuse: rep.say(f'reused seeds {sorted(set(a.seeds) & set(ref))} from {a.reuse}; new: {new}')
    if new:
        progress.plan(len(new) * a.segments)
        with ThreadPoolExecutor(min(PAR, len(new))) as ex:
            for lines in ex.map(lambda s: seed_run(a, rep, first, y0, s), new):
                for l in lines: rep.say(l)
    rep.end()


def parse_long(path):
    """long report -> {seed: {year: {kittens,techs,dead,huts..,ms:{name:year|None}}}}"""
    out = {}
    for l in Path(path).read_text(encoding='utf-8-sig').splitlines():
        m = re.match(r's(\d+) y(\d+) kittens (\d+) techs (\d+) dead (\d+) mansion (\d+)', l)
        if not m: continue
        sd, y = int(m[1]), int(m[2])
        ms = {k: (int(v) if v.isdigit() else None) for k, v in re.findall(r'(\w{4}):(\w+)', l.split(' ms ')[1])} if ' ms ' in l else {}
        out.setdefault(sd, {})[y] = dict(kittens=int(m[3]), techs=int(m[4]), dead=int(m[5]), mansion=int(m[6]), ms=ms)
    return out


def first_year(runs, key):
    """per seed: first year milestone key got a real year (a 'pre' = reached before the segment, counted as None)."""
    res = []
    for sd, ys in runs.items():
        v = [m for y, r in sorted(ys.items()) for k, m in r['ms'].items() if k == key and m]
        res.append(min(v) if v else None)
    return res


def cmd_simcheck(a):
    """Phase 3: compare a real `long` report with a `long --sim` report (docs/SIMULATOR_PLAN.md section 5)."""
    rep = Report('simcheck')
    R, S = parse_long(a.real), parse_long(a.sim)
    avg = lambda xs: sum(xs) / len(xs) if xs else None
    years = sorted(set.intersection(*[set(v) for v in list(R.values()) + list(S.values())]))
    fails = []
    for y in years:
        rk, sk = avg([R[s][y]['kittens'] for s in R]), avg([S[s][y]['kittens'] for s in S])
        rt, st = avg([R[s][y]['techs'] for s in R]), avg([S[s][y]['techs'] for s in S])
        rm, sm = avg([R[s][y]['mansion'] for s in R]), avg([S[s][y]['mansion'] for s in S])
        dk, dt, dm = 100 * (sk - rk) / rk, st - rt, 100 * (sm - rm) / max(1, rm)
        bad = [n for n, b in (('kittens>8%', abs(dk) > 8), ('techs>2', abs(dt) > 2), ('mansion>15%', abs(dm) > 15)) if b]
        deaths = sum(S[s][y]['dead'] for s in S)
        if deaths and not sum(R[s][y]['dead'] for s in R): bad.append('deaths')
        if bad: fails.append(f'y{y}: ' + ','.join(bad))
        rep.say(f'y{y} kittens real {rk:.1f} sim {sk:.1f} ({dk:+.1f}%) | techs {rt:.1f}/{st:.1f} ({dt:+.1f}) | mansion {rm:.1f}/{sm:.1f} ({dm:+.0f}%) | dead sim {deaths}' + (' FAIL ' + ','.join(bad) if bad else ''))
    for k in ('indu', 'mech', 'fact', 'conc', 'fasc', 'k130'):
        r, s_ = first_year(R, k), first_year(S, k)
        ra, sa = avg([x for x in r if x]), avg([x for x in s_ if x])
        txt = f'{k}: real {r} avg {ra and round(ra)} | sim {s_} avg {sa and round(sa)}'
        if ra and sa and abs(sa - ra) > max(25, 0.05 * ra): fails.append(k + ' years'); txt += ' FAIL (>25y)'
        elif ra and not sa: fails.append(k + ' missing in sim'); txt += ' FAIL (sim never reached)'
        rep.say(txt)
    rep.say(f'simcheck: {"PASS" if not fails else "FAIL " + "; ".join(fails)}')
    rep.end()


def cmd_probe(a):
    rep = Report('probe-' + re.sub(r'\W', '', a.name)[:20])
    f = PROBES / f'{a.name}.js'
    js = f.read_text(encoding='utf-8').strip() if f.exists() else a.name
    r = kg(start_args(a, rep) + ['--ticks', str(a.ticks), '--seed', str(a.seed), '--log', '0', '--eval', js])
    if 'crash' in r: rep.say('CRASH ' + r['crash'][-300:]); rep.end(); return
    ev = r.get('eval') or 'null'
    rep.full(json.dumps(json.loads(ev), indent=1))
    rep.say(f"y{r['year']} kittens {r['kittens']} techs {len(r['techs'])} target {r['target']}")
    try:
        obj = json.loads(ev)
        items = obj.items() if isinstance(obj, dict) else enumerate(obj if isinstance(obj, list) else [obj])
        for k, v in list(items)[:a.lines]: rep.say(f'{k}: {json.dumps(v)[:a.width]}')
    except Exception: rep.say(ev[:a.width])
    rep.end()


def cmd_ledger(a):
    rep = Report('ledger')
    js = ("Object.entries(window.kgAuto.state.spent).map(([k,v])=>[k,Math.round(v[%s]||0)]).filter(x=>x[1]>0)"
          ".sort((a,b)=>b[1]-a[1])" % json.dumps(a.res))
    r = kg(start_args(a, rep) + ['--ticks', str(a.ticks), '--log', '0', '--eval', js])
    if 'crash' in r: rep.say('CRASH ' + r['crash'][-300:]); rep.end(); return
    rows = json.loads(r.get('eval') or '[]'); tot = sum(v for _, v in rows) or 1
    rep.full(json.dumps(rows))
    rep.say(f"{a.res} spent by y{r['year']}: " + ', '.join(f'{k} {v} ({100*v/tot:.0f}%)' for k, v in rows[:12]))
    rep.end()


def cmd_run(a):
    rep = Report('run')
    args = start_args(a, rep) + ['--ticks', str(a.ticks), '--seed', str(a.seed), '--log', str(a.log), '--settings', json.dumps(parse_set(a.set))]
    if a.no_script: args.append('--no-script')
    if a.save_out: args += ['--save-out', a.save_out]
    if a.core: args.append('--core')
    args += wake_args(a) + run_args(a)
    r = kg(args)
    if 'crash' in r: rep.say('CRASH ' + r['crash'][-300:]); rep.end(); return
    rep.full(json.dumps(r))
    b = r['bld']
    rep.say(f"y{r['year']} kittens {r['kittens']}/{r['maxKittens']} dead {r['deaths']} techs {len(r['techs'])} happy {r['happy']} "
            f"target {r['target']} | v{r['scriptVersion']}")
    rep.say('bld ' + ' '.join(f'{k}:{v}' for k, v in sorted(b.items(), key=lambda x: -x[1])[:14]))
    for l in (r.get('log') or [])[:a.log]: rep.say('  ' + l[:150])
    for e in r.get('errors', [])[:2]: rep.say('ERROR ' + e[:150])
    t = r['timing']; rep.end(f"| {r.get('ticksRun', a.ticks) / max(1, t['ticksMs']) * 1000:.0f} ticks/s, boot {t.get('launchMs', 0) + t.get('bootMs', 0)} ms, script {t['cycleMs']} ms")


def cmd_coregen(a):
    rep = Report('coregen')
    r = subprocess.run(['node', str(ROOT / 'tools' / 'core' / 'coregen.js')], capture_output=True, text=True, cwd=str(ROOT))
    rep.say([l for l in r.stdout.splitlines() if 'meta.json' in l][-1] if 'meta.json' in r.stdout else 'coregen FAILED: ' + r.stderr[-300:])
    rep.end()


# native-sim P7c: A/B pairs, side B = default settings + one change (side A = saved games refs/l6<side>.txt)
L6_PAIRS = {'ff0': 'firstFactory=false', 'nojob': 'nonJobShare=0','eta': 'valueMode=eta',
            'store0': 'storageBoosters=false', 'legacy': 'economyMode=legacy'}
L6_END = 800  # a seed without 130 kittens by here counts as y800 (censored)


def l6_args(name, side):
    return argparse.Namespace(core=side == 'core', set=L6_PAIRS.get(name, ''), wake=0, ticks=400000, segments=8,
                              stop130=True, sim=False, tag=f'_l6{name}{side}')


def l6_t130(path, a):
    """saved games file -> {seed: (year of 130 kittens, censored)}; wrong header -> exit."""
    if not path.exists(): return {}
    lines = path.read_text(encoding='utf-8-sig').splitlines()
    if lines[0] != ref_header(a): sys.exit(f'{path.name} has "{lines[0]}", this run needs "{ref_header(a)}"')
    out = {}
    for l in lines[1:]:
        m = re.match(r's(\d+) y(\d+) kittens ', l)
        if not m: continue
        sd, y, k = int(m[1]), int(m[2]), re.search(r'k130:(\d+)', l)
        if k: out[sd] = (int(k[1]), False)
        elif y >= L6_END: out.setdefault(sd, (L6_END, True))
    return out


def l6_run(a, rep):
    refs = H / 'refs'
    refs.mkdir(exist_ok=True)
    sides = {'both': ['core', 'real'], 'none': []}.get(a.side, [a.side])
    jobs = []
    for side in sides:
        for name in a.pairs:
            args, path = l6_args(name, side), refs / f'l6b-{name}-{side}.txt'
            have = l6_t130(path, args)
            if not path.exists(): path.write_text(ref_header(args) + '\n', encoding='utf-8')
            jobs += [(args, path, s) for s in a.seeds if s not in have]
    if not jobs: return
    progress.plan(len(jobs) * 8)
    with ThreadPoolExecutor(min(PAR, len(jobs))) as ex:
        fut = {ex.submit(seed_run, args, rep, [], 0, s): (path, s) for args, path, s in jobs}
        for f in as_completed(fut):  # saved per finished game: an interrupted run resumes where it stopped
            path, s, lines = *fut[f], f.result()
            if any(' CRASH ' in l for l in lines): rep.say(f'{path.stem}: {lines[-1]}'); continue
            with open(path, 'a', encoding='utf-8') as out: out.write(''.join(l + '\n' for l in lines))
            rep.full(f'{path.stem} done s{s}')


def l6_report(a, rep):
    A = {side: l6_t130(H / 'refs' / f'l6{side}.txt', l6_args('', side)) for side in ('core', 'real')}
    good = full = 0
    for name in L6_PAIRS:
        d, txt = {}, []
        for side in ('real', 'core'):
            B = l6_t130(H / 'refs' / f'l6b-{name}-{side}.txt', l6_args(name, side))
            seeds = sorted(set(A[side]) & set(B) & set(a.seeds))
            if len(seeds) < 2: txt.append(f'{side} -'); continue
            diff = [B[s][0] - A[side][s][0] for s in seeds]
            m = sum(diff) / len(diff)
            se = (sum((x - m) ** 2 for x in diff) / (len(diff) - 1) / len(diff)) ** 0.5
            d[side] = m
            txt.append(f'{side} {m:+.1f} y (se {se:.1f}, n {len(seeds)}, censored {sum(B[s][1] for s in seeds)})' + (' WEAK' if abs(m) < 2 * se else ''))
        if len(d) == 2:
            full += 1
            ratio = d['core'] / d['real'] if d['real'] else 0
            ok = 0.7 <= ratio <= 1.4  # a negative ratio = wrong winner
            good += ok
            txt.append(f'ratio {ratio:.2f} ' + ('OK' if ok else 'BAD RANK' if ratio <= 0 else 'BAD SIZE'))
        rep.say(f'{name} ({L6_PAIRS[name]}): ' + ' | '.join(txt))
    rep.say(f'L6: {"PASS" if good == len(L6_PAIRS) else "FAIL" if full == len(L6_PAIRS) else "incomplete"} ({good} good of {full} compared, {len(L6_PAIRS)} pairs)')


def cmd_coretest(a):
    if a.layer == 'L6':
        rep = Report('coretest-l6')
        l6_run(a, rep); l6_report(a, rep); rep.end()
        return
    if a.fast_core: os.environ['KG_FAST_CORE'] = '1'   # inherited by every node child (loadgame.js)
    cmd = ['node', str(ROOT / 'tools' / 'core' / 'l2.js')] if a.layer == 'L2' else [sys.executable, str(ROOT / 'tools' / 'core' / 'l1.py')]
    if a.layer == 'L3':
        cmd = ['node', str(ROOT / 'tools' / 'core' / 'l3.js')]
    if a.layer == 'L4':
        cmd = ['node', str(ROOT / 'tools' / 'core' / 'l4.js')]
    if a.layer == 'L5':
        cmd = [sys.executable, str(ROOT / 'tools' / 'core' / 'l5rec.py'), '--cycles', str(a.cycles)] + (['--replay-only'] if a.replay_only else [])
    r = subprocess.run(cmd, capture_output=True, text=True, cwd=str(ROOT))
    rep = Report('coretest-' + a.layer.lower())
    for l in (r.stdout or a.layer + ' CRASH ' + r.stderr[-600:]).splitlines(): rep.say(l[:600 if a.layer == 'L5' else 220])
    rep.end()


def cmd_fixture(a):
    rep = Report('fixture')
    years = [int(y.lstrip('y')) for y in a.years] or FIX_YEARS
    build_fixtures(years, a.seeds, rep)
    rep.say('fixtures: ' + ' '.join(f'y{y}s{s}' + ('' if fix_fresh(y, s) else '(missing)') for s in a.seeds for y in FIX_YEARS if y <= max(years)))
    rep.end()


def cmd_profile(a):
    rep = Report('profile')
    r = subprocess.run([sys.executable, str(H / 'profile.py'), '--ticks', str(a.ticks)] + start_args(a, rep), capture_output=True, text=True)
    lines = [l for l in r.stdout.splitlines() if l.strip()] or [(r.stderr or '')[-300:]]
    rep.full('\n'.join(lines))
    for l in lines[:a.lines]: rep.say(l)
    rep.end()


LEAN = '--disable-gpu --disable-extensions --no-first-run --disable-background-networking --disable-dev-shm-usage'


def cmd_speed(a):
    """Speed check in one job: timings of single games (alone, so the CPU is free), then result-identity tests."""
    rep = Report('speed')
    y300 = str(H / 'saves' / 'local' / 'long-s1' / 'y300.txt')
    def timed(label, args, env=None):
        old = os.environ.get('KG_ARGS')
        if env is not None: os.environ['KG_ARGS'] = env
        r = kg(args + ['--log', '0'])
        if env is not None:
            if old is None: os.environ.pop('KG_ARGS', None)
            else: os.environ['KG_ARGS'] = old
        if 'crash' in r: rep.say(f'{label}: CRASH {r["crash"][-120:]!r}'); return
        t = r['timing']; n = int(args[args.index('--ticks') + 1])
        rep.say(f"{label:16} {n / max(1, t['ticksMs']) * 1000:6.0f} ticks/s | launch {t['launchMs']} ms boot {t['bootMs']} ms "
                f"| script {100 * t['cycleMs'] / max(1, t['ticksMs']):.0f}% of tick time | total {t['totalMs'] / 1000:.1f} s")
    timed('fresh 40k', ['--ticks', '40000'])
    timed('fresh noscript', ['--ticks', '40000', '--no-script'])
    timed('y300 40k', ['--load', y300, '--ticks', '40000'])
    timed('fresh lean-chrome', ['--ticks', '40000'], LEAN)
    # identity tests: same per-seed result as the default (cache-every 25, cycle-every 20)?
    tests = {'base': [], 'cache50': ['--cache-every', '50'], 'cache100': ['--cache-every', '100'], 'cycle10': ['--cycle-every', '10']}
    starts = {'y50': ['--ticks', '200000'], 'y300+25': ['--load', y300, '--ticks', '100000']}
    jobs = [(t, st, sd) for t in tests for st in starts for sd in (1, 2)]
    with ThreadPoolExecutor(min(PAR, len(jobs))) as ex:
        res = list(ex.map(lambda j: kg(starts[j[1]] + tests[j[0]] + ['--seed', str(j[2]), '--log', '0']), jobs))
    got = {j: r for j, r in zip(jobs, res)}
    key = lambda r: None if 'crash' in r else (r['kittens'], len(r['techs']), r['deaths'], json.dumps(r['bld'], sort_keys=True), r['wood'], r['science'])
    for t in tests:
        parts, ms = [], 0
        for st in starts:
            rs = [got[(t, st, sd)] for sd in (1, 2)]
            same = all(key(got[(t, st, sd)]) == key(got[('base', st, sd)]) for sd in (1, 2))
            parts.append(f"{st} k{[r.get('kittens') for r in rs]} t{[len(r.get('techs', [])) for r in rs]}" + ('' if t == 'base' else (' SAME' if same else ' DIFF')))
            ms += sum(r['timing']['ticksMs'] for r in rs if 'timing' in r)
        rep.full(t + ' ' + json.dumps([got[(t, st, sd)] for st in starts for sd in (1, 2)]))
        rep.say(f"{t:8} {' | '.join(parts)} | tick time {ms / 1000:.0f} s")
    # wall times of the two standard jobs (current defaults)
    t0 = time.time(); g = subprocess.run([sys.executable, str(H / 'gate.py')], capture_output=True, text=True)
    gl = [l for l in g.stdout.splitlines() if l.strip()]
    rep.full('\n'.join(gl))
    rep.say(f"gate {gl[-1] if gl else 'NO OUTPUT'} in {time.time() - t0:.0f} s | " + ' | '.join(l.split(' per seed')[0][5:] for l in gl if 'fresh' in l or ' late' in l))
    t0 = time.time()
    with ThreadPoolExecutor(2) as ex:
        rs = list(ex.map(lambda sd: kg(['--load', y300, '--ticks', '400000', '--seed', str(sd), '--log', '0']), (1, 2)))
    rep.say(f"y300->y400 2 seeds in {time.time() - t0:.0f} s: kittens {[r.get('kittens') for r in rs]} techs {[len(r.get('techs', [])) for r in rs]}")
    rep.end()


def cmd_tune(a):
    if a.core:  # seed racing (race.py)
        import race
        return race.main(a)
    if a.t130:
        import cmaes
        return cmaes.main(a)
    import tune
    tune.main(a)


SIMDIFF_JS = """(() => { const g = game, o = {};
  for (const r of g.resPool.resources) if (r.value) o['res.' + r.name] = r.value;
  for (const b of g.bld.buildingsData) if (b.val) o['bld.' + b.name] = b.val;
  o['max.catnip'] = g.resPool.get('catnip').maxValue;
  o['kittens'] = g.village.getKittens(); o['deaths'] = g.deadKittens || 0;
  o['ticks'] = g.ticks; o['day'] = g.calendar.year * 400 + g.calendar.season * 100 + g.calendar.day;
  const ev = {}; for (const [k, v] of Object.entries(window.__kgMsg || {})) ev['ev.' + k] = v;
  return {v: o, ev}; })()"""


def cmd_simdiff(a):
    """Phase 1 differential test: same save, real ticks vs --sim jump, no script; seed means compared."""
    rep = Report('simdiff')
    start = start_args(a, rep)
    base = start + ['--no-script', '--count-msgs', '--ticks', str(a.ticks), '--log', '0', '--eval', SIMDIFF_JS]
    jobs = [(mode, sd) for sd in a.seeds for mode in ('real', 'sim')]
    def one(j):
        mode, sd = j
        r = kg(base + ['--seed', str(sd)] + (['--sim', '--jump', str(a.jump)] if mode == 'sim' else []), part=f'{mode} s{sd}')
        return j, r
    out = {'real': [], 'sim': []}; ms = {'real': 0, 'sim': 0}
    with ThreadPoolExecutor(min(PAR, len(jobs))) as ex:
        for (mode, sd), r in ex.map(one, jobs):
            if 'crash' in r: rep.say(f'{mode} s{sd} CRASH {r["crash"][-200:]}'); rep.end(); return
            if r.get('errors'): rep.say(f'{mode} s{sd} ERROR {r["errors"][0][:150]}')
            out[mode].append(json.loads(r['eval'])); ms[mode] += r['timing']['ticksMs']
    rep.full(json.dumps(out))
    def mean(mode, part, k): return sum(x[part].get(k, 0) for x in out[mode]) / len(out[mode])
    miss = []
    for part, tol in (('v', a.tol), ('ev', a.ev_tol)):
        keys = sorted(set().union(*(x[part] for m in out for x in out[m])))
        for k in keys:
            rv, sv = mean('real', part, k), mean('sim', part, k)
            d = (sv - rv) / max(abs(rv), 1e-9)
            line = f'{k}: real {rv:.6g} sim {sv:.6g} ({100 * d:+.2f}%)'
            if abs(d) > tol: miss.append((abs(d), line))
            else: rep.full('ok ' + line)
    src = a.load or a.fixture or 'fresh'
    rep.say(f'simdiff {src} {a.ticks} ticks, seeds {a.seeds}, jump {a.jump}: {len(miss)} off (>{100 * a.tol:g}% / events >{100 * a.ev_tol:g}%) | '
            f'speed real {ms["real"]} ms, sim {ms["sim"]} ms')
    for _, l in sorted(miss, reverse=True)[:a.lines]: rep.say('  ' + l)
    for _, l in sorted(miss, reverse=True)[a.lines:]: rep.full('  ' + l)
    rep.end()


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sp = ap.add_subparsers(dest='cmd', required=True)
    sp.add_parser('status')
    sp.add_parser('coregen')
    ct = sp.add_parser('coretest'); ct.add_argument('layer', choices=['L1', 'L2', 'L3', 'L4', 'L5', 'L6'])
    ct.add_argument('--fast-core', action='store_true', help='test the faster core (tools/core/fastcore.js)')
    ct.add_argument('--side', choices=['core', 'real', 'both', 'none'], default='none', help='L6: which side B games to run (none = report only)')
    ct.add_argument('--pairs', nargs='+', default=list(L6_PAIRS), choices=list(L6_PAIRS))
    ct.add_argument('--seeds', type=int, nargs='+', default=list(range(1, 13)), help='L6')
    ct.add_argument('--cycles', type=int, default=2000, help='L5: recorded script cycles')
    ct.add_argument('--replay-only', action='store_true', help='L5: reuse the last recording')
    g = sp.add_parser('gate'); g.add_argument('--update', action='store_true')
    b = sp.add_parser('bench'); add_start(b); b.add_argument('variants', nargs='*')
    b.add_argument('--ticks', type=int, default=200000); b.add_argument('--seeds', type=int, default=4)
    b.add_argument('--core', action='store_true', help='plain-Node core instead of the real game in Chrome')
    b.add_argument('--wake', type=int, default=0, help='--core: max ticks the script may sleep (0 = off)')
    l = sp.add_parser('long'); add_start(l); l.add_argument('--seeds', type=int, nargs='+', default=[1, 2])
    l.add_argument('--segments', type=int, default=4); l.add_argument('--ticks', type=int, default=400000)
    l.add_argument('--start-year', type=int); l.add_argument('--set', default='', help='k=v,k=v settings'); l.add_argument('--tag', default='', help='suffix for the save folder (long-s<seed><tag>), keeps variants apart')
    l.add_argument('--core', action='store_true', help='plain-Node core instead of the real game in Chrome')
    l.add_argument('--wake', type=int, default=0, help='--core: max ticks the script may sleep (0 = off)')
    l.add_argument('--stop130', action='store_true', help='end a seed after the segment where it reaches 130 kittens')
    l.add_argument('--reuse', help='saved reference (tools/harness/refs/*.txt): its seeds are not run again')
    l.add_argument('--sim', action='store_true'); l.add_argument('--jump', type=int, default=300); l.add_argument('--sim-shim', action='store_true')
    sc = sp.add_parser('simcheck'); sc.add_argument('--real', required=True, help='long report (real game)'); sc.add_argument('--sim', required=True, help='long --sim report')
    p = sp.add_parser('probe'); p.add_argument('name'); add_start(p); p.add_argument('--ticks', type=int, default=4000)
    p.add_argument('--seed', type=int, default=1); p.add_argument('--lines', type=int, default=8); p.add_argument('--width', type=int, default=160)
    d = sp.add_parser('ledger'); add_start(d); d.add_argument('--ticks', type=int, default=40000); d.add_argument('--res', default='wood')
    for q in (b, l):
        q.add_argument('--stop-kittens', type=int, default=0, help='end each game at this many kittens (130 for T(130) searches)')
        q.add_argument('--cycle-every', type=int, default=20, help='ticks between script cycles (20 = default 4 s)')
    r = sp.add_parser('run'); add_start(r); r.add_argument('--stop-kittens', type=int, default=0); r.add_argument('--cycle-every', type=int, default=20); r.add_argument('--ticks', type=int, default=40000); r.add_argument('--seed', type=int, default=1)
    r.add_argument('--set', default=''); r.add_argument('--log', type=int, default=5); r.add_argument('--no-script', action='store_true')
    r.add_argument('--save-out'); r.add_argument('--core', action='store_true')
    r.add_argument('--wake', type=int, default=0, help='--core: max ticks the script may sleep (0 = off)')
    f = sp.add_parser('fixture'); f.add_argument('years', nargs='*'); f.add_argument('--seeds', type=int, nargs='+', default=[1, 2])
    sd = sp.add_parser('simdiff'); add_start(sd); sd.add_argument('--ticks', type=int, default=4000); sd.add_argument('--seeds', type=int, nargs='+', default=[1, 2, 3])
    sd.add_argument('--jump', type=int, default=20); sd.add_argument('--tol', type=float, default=0.01); sd.add_argument('--ev-tol', type=float, default=0.10)
    sd.add_argument('--lines', type=int, default=12)
    sp.add_parser('speed')
    pr = sp.add_parser('profile'); add_start(pr); pr.add_argument('--ticks', type=int, default=20000); pr.add_argument('--lines', type=int, default=10)
    t = sp.add_parser('tune'); t.add_argument('--hours', type=float, default=8); t.add_argument('--until', help='HH:MM local end time (instead of --hours)'); t.add_argument('--summary', action='store_true')
    t.add_argument('--mode', choices=['settings', 'path', 'both'], default='settings')
    t.add_argument('--seeds', type=int, nargs='+', default=None); t.add_argument('--unseen', type=int, nargs='+', default=None)
    t.add_argument('--stages', type=int, nargs='+', default=None); t.add_argument('--par', type=int, default=0)
    t.add_argument('--t130', action='store_true', help='CMA-ES on the S.pw priority weights (cmaes.py): score = year of 130 on the simulator from --fixture (seeds 1-6, unseen 11-14)')
    t.add_argument('--core', action='store_true', help='seed racing on the core, fresh games to 130 kittens (race.py)')
    t.add_argument('--cycle-every', type=int, default=40, help='ticks between script cycles while screening (finalists: 20)'); t.add_argument('--limit', type=int, default=0, help='--core: only the first N variants (smoke test)')
    t.add_argument('--race-seeds', type=int, nargs='+', default=[4, 12, 36]); t.add_argument('--keep', type=int, nargs='+', default=[9, 3], help='--core: variants kept after each stage')
    t.add_argument('--pop', type=int, default=0, help='--t130: CMA-ES variants per generation (default 12)')
    t.add_argument('--fixture', default='y300:1', help='--t130 start save')
    t.add_argument('--opening-share', type=float, default=0.25, help='max share of the run for the opening phase')
    t.add_argument('--noise', type=float, default=0, help='an opening pass must gain at least this at y50 (kittens+techs); 0 = measured seed noise, min 0.5')
    t.add_argument('--opening', nargs='+', help='opening settings to sweep first (default: tune.OPENING)')
    t.add_argument('--no-runner-check', action='store_true')
    a = ap.parse_args()
    globals()['cmd_' + a.cmd](a)


if __name__ == '__main__':
    main()
