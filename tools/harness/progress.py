#!/usr/bin/env python3
"""Job progress for the PC runner (2026-12-10). No gameplay effect.

job.py sets KA_PROGRESS = tools/runner/progress/<job name>/ for each runner job (and removes it when the job ends).
- kg.py writes <pid>.json there between tick chunks (atomic: temp file + rename, at most every ~3 s):
  {seed, part, ticks, done, year, start, updated}.
- ka.py may write plan.json {"games": N, "start": t} so the bar shows overall progress over all N games; without a
  plan only the running games are shown (and kg.py removes its file when its game ends).
`python tools/harness/progress.py` prints one line per running job (used by the runner window and `ka.py status`).
Every reader tolerates missing or broken files."""
import json, os, sys, time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent.parent
PDIR = ROOT / 'tools' / 'runner' / 'progress'
RESULTS = ROOT / 'tools' / 'runner' / 'results'


def _write(path, data):
    tmp = path.with_suffix(f'.tmp{os.getpid()}')
    try:
        tmp.write_text(json.dumps(data), encoding='utf-8')
        os.replace(tmp, path)
    except OSError:
        try: tmp.unlink()
        except OSError: pass


def plan(games):
    """ka.py: announce how many kg.py games this job will run (overall bar)."""
    d = os.environ.get('KA_PROGRESS')
    if d and games:
        Path(d).mkdir(parents=True, exist_ok=True)
        _write(Path(d) / 'plan.json', {'games': int(games), 'start': time.time()})


class Writer:
    """kg.py: report(done, year) between chunks; cheap no-op when not under the runner."""
    def __init__(self, seed, ticks):
        d = os.environ.get('KA_PROGRESS')
        self.path = Path(d) / f'{os.getpid()}-{seed}.json' if d else None  # seed: Windows reuses pids
        self.last = 0.0
        self.data = {'seed': seed, 'part': os.environ.get('KA_PART', ''), 'ticks': ticks, 'done': 0, 'year': None,
                     'start': time.time(), 'updated': time.time()}
        if self.path:
            try: self.path.parent.mkdir(parents=True, exist_ok=True)
            except OSError: self.path = None

    def report(self, done, year=None, force=False):
        if not self.path: return
        now = time.time()
        if not force and now - self.last < 3: return
        self.last = now
        self.data.update(done=done, year=year, updated=now)
        _write(self.path, self.data)

    def end(self, year=None):
        if not self.path: return
        if (self.path.parent / 'plan.json').exists():
            self.report(self.data['ticks'], year, force=True)
        else:
            try: self.path.unlink()
            except OSError: pass


def _load(f):
    try: return json.loads(f.read_text(encoding='utf-8'))
    except (OSError, ValueError): return None


def _dur(s):
    s = max(0, int(s))
    return f'{s}s' if s < 60 else f'{s // 60}m' if s < 3600 else f'{s // 3600}h{s % 3600 // 60:02d}m'


def job_state(d, now=None):
    """(fraction 0..1 or None, eta seconds or None, head text, running-games text) for one progress folder."""
    now = now or time.time()
    pl = _load(d / 'plan.json') or {}
    games = [g for g in (_load(f) for f in d.glob('*.json') if f.name != 'plan.json')
             if isinstance(g, dict) and g.get('ticks')]
    frac = lambda g: min(1.0, max(0.0, g.get('done', 0) / g['ticks']))
    running = [g for g in games if frac(g) < 1]
    n = int(pl.get('games') or 0)
    if n:
        p = min(1.0, sum(frac(g) for g in games) / n)
        t0 = pl.get('start') or min((g['start'] for g in games), default=now)
        head = f"{min(n, sum(1 for g in games if frac(g) >= 1))}/{n} games done"
    else:
        if not running: return None, None, 'starting...', ''
        p = sum(frac(g) for g in running) / len(running)
        t0 = min(g['start'] for g in running)
        head = f'{len(running)} running'
    eta = (now - t0) * (1 - p) / p if p > 0.05 else None  # too early to guess below 5%
    parts = ', '.join(f"s{g.get('seed')}{' ' + g['part'] if g.get('part') else ''} y{g.get('year')}"
                      for g in sorted(running, key=lambda g: (str(g.get('part')), g.get('seed') or 0))[:4])
    return p, eta, head, parts


def _bar(p):
    k = round(p * 10)
    return '[' + '#' * k + '-' * (10 - k) + ']'


def job_line(d, now=None):
    p, eta, head, parts = job_state(d, now)
    if p is None: return f'{d.name} starting...'
    return (f"{d.name} {_bar(p)} {p * 100:3.0f}% {head}" + (f' | {parts}' if parts else '')
            + f" | ETA {_dur(eta) if eta is not None else '?'}")


def lines(now=None):
    """One line per running job; [] if none. Folders of finished/stale jobs are skipped."""
    out = []
    try: dirs = sorted(x for x in PDIR.iterdir() if x.is_dir())
    except OSError: return out
    for d in dirs:
        try:
            if (RESULTS / f'{d.name}.txt.done').exists(): continue
            if time.time() - max((f.stat().st_mtime for f in d.iterdir()), default=d.stat().st_mtime) > 900: continue
            out.append(job_line(d, now))
        except Exception as e:  # never break the runner or status
            out.append(f'{d.name} progress unreadable ({type(e).__name__})')
    return out


# ---------------------------------------------------------------------------------------------------------------
# Runner window display (2026-12-10 v2). watcher.ps1 calls `progress.py --start/--live/--final/--batch` and prints
# what comes back. Each output line is colored segments: COLOR<TAB>text<TAB>COLOR<TAB>text...
# Colors are PowerShell console colors (White, Gray, DarkGray, Green, Red, Yellow, Cyan).
# Job metadata from run.sh: tools/runner/results/<job>.meta, lines `desc=...` and `base=<other job name>`.
import re, shlex

BOOL_FLAGS = {'update', 'summary', 'no-script', 'no-runner-check', 'all'}
MULTI_INT = {'seeds', 'unseen', 'stages'}


def meta(name):
    m = {}
    try:
        for l in (RESULTS / f'{name}.meta').read_text(encoding='utf-8-sig').splitlines():
            k, _, v = l.partition('=')
            if v.strip(): m[k.strip()] = v.strip()
    except OSError: pass
    return m


def result_lines(name):
    """(command, output lines without COMMAND/[runner]/blank lines, exit code or None)."""
    try: txt = (RESULTS / f'{name}.txt').read_text(encoding='utf-8-sig', errors='replace').splitlines()
    except OSError: return '', [], None
    cmd, out, code = '', [], None
    for l in txt:
        if l.startswith('COMMAND: ') and not cmd: cmd = l[9:].strip()
        elif l.startswith('[runner] exit'):
            m = re.match(r'\[runner\] exit (-?\d+)', l); code = int(m.group(1)) if m else None
        elif l.strip(): out.append(l.rstrip())
    return cmd, out, code


def _parse_args(args):
    opts, pos, i = {}, [], 0
    while i < len(args):
        x = args[i]
        if x.startswith('--') and len(x) > 2:
            k = x[2:]
            if k in BOOL_FLAGS or i + 1 >= len(args) or args[i + 1].startswith('--'):
                opts[k] = True; i += 1
            elif k in MULTI_INT:
                j = i + 1
                while j < len(args) and re.fullmatch(r'-?\d+', args[j]): j += 1
                opts[k] = args[i + 1:j]; i = j
            else:
                opts[k] = args[i + 1]; i += 2
        else:
            pos.append(x); i += 1
    return opts, pos


def _kn(n):
    try: n = int(n)
    except (TypeError, ValueError): return str(n)
    return f'{n // 1000}k' if n >= 1000 and n % 1000 == 0 else str(n)


def _sets(s):
    out = []
    for kv in str(s).split(','):
        k, eq, v = kv.partition('=')
        if not k.strip(): continue
        out.append(k if not eq or v == 'true' else f'no {k}' if v == 'false' else f'{k}={v}')
    return '+'.join(out)


def label(cmd, width=100):
    """Short human label for a job command, e.g. `long y300, seeds 1 2 3, 5 segments, chainPlanner+storageBoosters`."""
    try: a = shlex.split(cmd)
    except ValueError: a = cmd.split()
    if len(a) < 2: return cmd[:width]
    script, rest = Path(a[1]).stem, a[2:]
    sub, args = (rest[0], rest[1:]) if script == 'ka' and rest else (script, rest)
    o, pos = _parse_args(args)
    start = ''
    if isinstance(o.get('load'), str):
        v = o['load']; start = v if re.fullmatch(r'y\d+', v) else Path(v).stem
    elif isinstance(o.get('fixture'), str): start = 'fixture ' + o['fixture']
    bits = []
    if sub == 'probe':
        nm = pos[0] if pos else '?'
        head = 'probe' + ('' if re.search(r'[^\w-]', nm) else ' ' + nm) + (' ' + start if start else '')
    elif sub == 'long':
        head = 'long' + (' ' + start if start else ' fresh')
        bits.append('seeds ' + ' '.join(o.get('seeds') or ['1', '2']))
        bits.append(f"{o.get('segments', 4)} segments")
        if 'set' in o and o['set'] is not True and _sets(o['set']): bits.append(_sets(o['set']))
    elif sub == 'bench':
        head = 'bench' + (' ' + start if start else ' fresh')
        sd = o.get('seeds', 4); sd = ' '.join(sd) if isinstance(sd, list) else sd
        bits.append(f"{sd} seeds, {_kn(o.get('ticks', 200000))} ticks")
        names = [re.split(r'[:=]', v, 1)[0] for v in pos]
        if names: bits.append('variants ' + ' '.join(names))
    elif sub == 'gate':
        head = 'gate' + (' --update' if o.get('update') else '')
    elif sub == 'tune':
        head = 'tune ' + (f"until {o['until']}" if isinstance(o.get('until'), str) else f"{o.get('hours', 8)}h")
    else:
        head = ' '.join([sub] + ([start] if start else []) + [p for p in pos[:2] if len(p) < 30])
        if 'set' in o and o['set'] is not True and _sets(o['set']): bits.append(_sets(o['set']))
    if 'ticks' in o and sub in ('probe', 'run', 'ledger', 'long') and o['ticks'] is not True:
        bits.append(f"{_kn(o['ticks'])} ticks")
    s = ', '.join([head] + bits)
    return s if len(s) <= width else s[:width - 3] + '...'


def _f(x):
    return f'{x:.1f}' if isinstance(x, float) and x != int(x) else f'{x:.0f}' if isinstance(x, float) else str(x)


def summarize(out):
    """Key numbers from a bench/long/gate output. -> (kind, segments, headline dict) or (None, [], {})."""
    long_rows = [m for m in (re.match(r'^s(\d+) y(\d+) kittens (\d+) techs (\d+) dead (\d+)', l) for l in out) if m]
    bench_rows = [m for m in (re.match(r'^(\S+)\s+y(\d+) kittens\s+([\d.]+) techs\s+([\d.]+) dead\s+([\d.]+)', l)
                              for l in out) if m]
    gate = [l for l in out if re.match(r'^(ok  |FAIL) ', l)]
    if long_rows:
        by_year, dead = {}, {}
        for m in long_rows:
            s, y, k, d = int(m.group(1)), int(m.group(2)), int(m.group(3)), int(m.group(5))
            by_year.setdefault(y, []).append(k); dead[s] = max(dead.get(s, 0), d)
        avg = {y: sum(v) / len(v) for y, v in sorted(by_year.items())}
        segs = [('Gray', 'kittens ' + ' '.join(f'y{y} {_f(round(a, 1))}' for y, a in avg.items()))]
        nd = sum(dead.values())
        segs.append(('Red' if nd else 'Gray', f' | dead {nd}'))
        return 'long', segs, {'kittens': avg, 'dead': nd}
    if bench_rows:
        rows = [(m.group(1), int(m.group(2)), float(m.group(3)), float(m.group(4)), float(m.group(5))) for m in bench_rows]
        ref = next((r for r in rows if r[0] == 'base'), None)
        segs = [('Gray', f'y{rows[0][1]} kittens')]
        for nm, y, k, t, d in rows:
            segs.append(('Gray', f' {nm} {_f(k)}'))
            if ref and nm != ref[0]:
                dk = k - ref[2]
                segs.append(('Green' if dk > 0.05 else 'Red' if dk < -0.05 else 'DarkGray', f' ({dk:+.1f})'))
        nd = sum(r[4] for r in rows)
        segs.append(('Red' if nd else 'Gray', f' | dead {_f(nd)}'))
        return 'bench', segs, {'kittens': {rows[0][1]: rows[0][2]}, 'dead': nd, 'rows': {r[0]: r[2] for r in rows}}
    if gate:
        verdict = next((l.strip() for l in reversed(out) if l.startswith(('PASS', 'FAIL'))), '?')
        segs = [('Green' if verdict.startswith('PASS') else 'Red', verdict.split()[0])]
        for l in gate:
            m = re.match(r'^(ok  |FAIL) (\w+)\s+(.*)', l)
            if not m: continue
            ok, nm, msg = m.group(1).strip() == 'ok', m.group(2), m.group(3)
            if nm in ('fresh', 'late'):
                a = re.search(r'avg ([\d.]+) \(baseline ([\d.]+)\)', msg)
                txt = f' {nm} {a.group(1)} (base {a.group(2)})' if a else f' {nm}'
            elif nm == 'deaths': txt = ' dead ' + (msg.split()[0] if msg else '?')
            else: txt = '' if ok else f' {nm}: {msg[:60]}'
            if txt: segs.append(('Gray' if ok else 'Red', txt))
        return 'gate', segs, {}
    return None, [], {}


def compare(head, base_name):
    """Segments '+1.2 kittens vs <base>' (green/red) comparing headline kittens with another job's result."""
    _, bout, _ = result_lines(base_name)
    kind, _, bh = summarize(bout)
    if not bout: return [('Yellow', f' | base {base_name}: no result')]
    if not head.get('kittens') or not bh.get('kittens'): return [('Yellow', f' | base {base_name}: nothing to compare')]
    common = sorted(set(head['kittens']) & set(bh['kittens']))
    if common: y = common[-1]; yb = y
    else: y, yb = max(head['kittens']), max(bh['kittens'])
    dk = head['kittens'][y] - bh['kittens'][yb]
    yt = f'y{y}' if y == yb else f'y{y} vs y{yb}'
    segs = [('Green' if dk > 0.05 else 'Red' if dk < -0.05 else 'Gray', f' | {dk:+.1f} kittens vs {base_name} ({yt})')]
    dd = head.get('dead', 0) - bh.get('dead', 0)
    if dd: segs.append(('Red' if dd > 0 else 'Green', f', {dd:+.0f} deaths'))
    return segs


def first_error(out):
    if any(l.startswith('Traceback') for l in out):
        errs = [l for l in out if re.match(r'^\s*[\w.]*(Error|Exception|Interrupt)\b', l)]
        if errs: return errs[-1].strip()
    for l in out:
        if re.search(r'(?i)\b(error|exception|rejected|failed|not found|FAIL)\b', l): return l.strip()
    return out[-1].strip() if out else 'no output'


def _emit(segs, width=0):
    """Print one line of colored segments, cut to width (0 = no limit)."""
    out, used = [], 0
    for c, t in segs:
        t = str(t).replace('\t', ' ')
        if width and used + len(t) > width - 1:
            t = t[:max(0, width - 1 - used - 3)] + '...'; out += [c, t]; break
        out += [c, t]; used += len(t)
    print('\t'.join(out))


def show_start(name, slot, width):
    cmd, _, _ = result_lines(name)
    m = meta(name)
    segs = [('White', f'{name}'), ('DarkGray', f' ({slot})' if slot else '')]
    if m.get('desc'): segs.append(('Cyan', f" - {m['desc']}"))
    segs.append(('Gray', ': ' + label(cmd)))
    if m.get('base'): segs.append(('DarkGray', f" (vs {m['base']})"))
    _emit(segs, width)


def show_final(name, code, secs, width):
    cmd, out, c2 = result_lines(name)
    code = code if code is not None else c2
    m = meta(name)
    t = f'{secs:.1f}s' if secs < 60 else f'{int(secs) // 60}m{int(secs) % 60:02d}s' if secs < 3600 else _dur(secs)
    if code not in (0, None):
        kind, segs, _ = summarize(out)
        _emit([('Red', f'{name} FAILED (exit {code}) after {t}'), ('Gray', ' - ' + m['desc'] if m.get('desc') else '')], width)
        _emit([('Red', '   ' + (first_error(out) if kind != 'gate' else
                                 ' | '.join(l.strip() for l in out if l.startswith('FAIL'))))], width)
        _emit([('DarkGray', f'   log: tools/runner/results/{name}.txt')], width)
        return
    kind, segs, head = summarize(out)
    line = [('Green', f'{name} {_bar(1)} 100% done in {t}')]
    if kind:
        line += [('Gray', ' | ')] + segs
        if m.get('base'): line += compare(head, m['base'])
    elif out:
        first = next((l for l in out if not l.startswith('[') and 'full output' not in l), out[0])
        line += [('DarkGray', ' | ' + first.strip())]
    _emit(line, width)


def show_live(running, waiting, done, avg, par, width, now=None):
    """running: [(name, start_epoch)]. One line per running job + one queue line."""
    now = now or time.time()
    etas = []
    for name, t0 in running:
        el = now - t0
        try: p, eta, head, parts = job_state(PDIR / name, now) if (PDIR / name).is_dir() else (None, None, '', '')
        except Exception: p, eta, head, parts = None, None, '', ''
        if p is None and avg: eta = max(0, avg - el)
        etas.append(eta)
        if p is None: segs = [('White', f'  {name} '), ('Cyan', 'running')]
        else: segs = [('White', f'  {name} '), ('Cyan', _bar(p)), ('White', f' {p * 100:3.0f}%')]
        if head and p is not None: segs.append(('Gray', f' {head}'))
        if parts: segs.append(('DarkGray', f' | {parts}'))
        segs.append(('Gray', f" | {_dur(el)} so far | ETA {('~' if p is None else '') + _dur(eta) if eta is not None else '?'}"))
        _emit(segs, width)
    q = f'  queue: running {len(running)}, waiting {waiting}, done {done}'
    known = [e for e in etas if e is not None]
    if (waiting and not avg) or len(known) < len(etas): beta = None
    else:
        beta = max(known + [0])
        if waiting: beta = max(beta, (sum(known) + waiting * avg) / max(1, par))
    _emit([('DarkGray', q + (f" | all done in ~{_dur(beta)}" if beta is not None and (running or waiting) else
                             ' | all done in ?' if running or waiting else ''))], width)


def show_batch(text, names, width):
    n = len(names)
    _emit([('Cyan', '== batch: '), ('White', text), ('DarkGray', f" ({n} job{'s' if n != 1 else ''}: {' '.join(names)})" if n else '')], width)


def _main(argv):
    import argparse
    ap = argparse.ArgumentParser()
    ap.add_argument('--start'); ap.add_argument('--slot', default='')
    ap.add_argument('--final'); ap.add_argument('--exit', type=int); ap.add_argument('--secs', type=float, default=0)
    ap.add_argument('--live', action='store_true'); ap.add_argument('--running', default='')
    ap.add_argument('--waiting', type=int, default=0); ap.add_argument('--done', type=int, default=0)
    ap.add_argument('--avg', type=float, default=0); ap.add_argument('--par', type=int, default=2)
    ap.add_argument('--batch'); ap.add_argument('--label'); ap.add_argument('--width', type=int, default=0)
    a = ap.parse_args(argv)
    if a.label is not None: print(label(a.label)); return
    if a.start: show_start(a.start, a.slot, a.width); return
    if a.final: show_final(a.final, a.exit, a.secs, a.width); return
    if a.batch:
        try: l = Path(a.batch).read_text(encoding='utf-8-sig').splitlines()
        except OSError: return
        show_batch(l[0].strip() if l else '', (l[1].split() if len(l) > 1 else []), a.width); return
    if a.live:
        run = []
        for x in filter(None, a.running.split(',')):
            n, _, t = x.rpartition(':')
            try: run.append((n, float(t)))
            except ValueError: run.append((x, time.time()))
        show_live(run, a.waiting, a.done, a.avg, a.par, a.width); return
    for l in lines(): print(l)


if __name__ == '__main__':
    try: _main(sys.argv[1:])
    except Exception as e: print(f'Gray\tprogress.py: {type(e).__name__}: {e}')  # never break the runner
    sys.exit(0)
