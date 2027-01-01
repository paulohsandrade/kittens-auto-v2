#!/usr/bin/env python3
"""BACKLOG 10c.E: plays one campaign game's buy order in the REAL game (headless) with the userscript, and compares
the years to the kitten target with the model. Disposable game in memory; no save is read or written.

  python tools/harness/planrun.py --games 2 3 [--plans docs/plans/camp] [--seed 1] [--procs 2]
  --trace DIR: per game, the model's purchases and the real game's state each year (snapshot every --snap years).

For each game: planrun.js gives the bonuses carried in (paragon, karma, perks, religion), the whole order and the
model's years. A fresh game gets those bonuses, the userscript runs with that order in place of its own (the file is
not changed), replanning and reset advice off, praise/adore/transcend on. No Metaphysics purchases on either side.
PASS = target reached, 0 deaths, years within --tolerance (default 10%) of the model.
"""
import argparse, json, os, re, subprocess, sys, time
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
if not os.environ.get('KG_SRC'):  # also works from a git worktree
    for up in ROOT.parents:
        if (up / 'nuclear-unicorn' / 'kittensgame' / 'index.html').is_file():
            os.environ['KG_SRC'] = str(up / 'nuclear-unicorn' / 'kittensgame')
            break
sys.path.insert(0, str(Path(__file__).resolve().parent))
import kg, progress  # noqa: E402  (after KG_SRC)
from playwright.sync_api import sync_playwright  # noqa: E402

SETTINGS = {'replan': False, 'resetAdvice': False, 'tap': 1,
            'toggles': {'praise': True, 'adore': True, 'transcend': True}}
# the bonuses a reset keeps, written into the disposable game (the inverse of tools/model/reader.js)
CARRY_JS = """
(c) => {
  const g = window.gamePage, p = c.prestigio || {}, r = c.religiao || {}, res = n => g.resPool.get(n);
  res('paragon').value = p.paragon || 0;
  res('burnedParagon').value = p.burnedParagon || 0;
  res('karma').value = p.karma || 0;
  g.karmaKittens = 5 * (p.karma || 0) * ((p.karma || 0) + 1) / 2;
  for (const n of p.perks || []) { const x = g.prestige.getPerk(n); x.unlocked = true; x.researched = true; }
  g.religion.faithRatio = r.epifania || 0;
  g.religion.transcendenceTier = r.TT || 0;
  const tu = Object.assign({}, r.cripto);
  if (r.obeliscos) tu.blackObelisk = r.obeliscos;
  for (const [n, v] of Object.entries(tu)) { const x = g.religion.getTU(n); x.val = x.on = v; x.unlocked = true; }
  if (r.ateismo) g.challenges.getChallenge('atheism').on = r.ateismo;
  g.updateCaches();
  g.resPool.update();
  return { paragon: res('paragon').value, karma: res('karma').value, TT: g.religion.transcendenceTier,
    epiphany: g.religion.faithRatio, perks: g.prestige.perks.filter(x => x.researched).map(x => x.name),
    priceRatio: g.getEffect('priceRatio'), paragonRatio: g.getEffect('paragonRatio') };
}
"""
STATE_JS = """() => { const g = window.gamePage; return { k: g.village.getKittens(), max: g.village.maxKittens,
  dead: g.deadKittens || 0, tt: g.religion.transcendenceTier,
  bld: g.bld.buildingsData.filter(x => x.val).map(x => x.name + ' ' + x.val).join(', '),
  last: (window.kgAuto && window.kgAuto.logLines[0]) || '' }; }"""


TRACE_JS = """(snap) => { const g = window.gamePage, a = window.kgAuto, res = {}, have = {};
  for (const r of g.resPool.resources) if (r.value || r.maxValue)
    res[r.name] = [Math.round(r.value * 100) / 100, Math.round(r.maxValue), +(g.getResourcePerTick(r.name, true) * 5).toPrecision(4)];
  for (const b of g.bld.buildingsData) if (b.val) have['b:' + b.name] = b.val;
  for (const x of g.science.techs) if (x.researched) have['t:' + x.name] = 1;
  for (const x of g.science.policies) if (x.researched) have['p:' + x.name] = 1;
  for (const x of g.workshop.upgrades) if (x.researched) have['u:' + x.name] = 1;
  for (const x of g.religion.religionUpgrades) if (x.val) have['r:' + x.name] = x.val;
  const jobs = {}; for (const j of g.village.jobs) if (j.value) jobs[j.name] = j.value;
  return { year: g.calendar.year, k: g.village.getKittens(), res, have, jobs, energy: [g.resPool.energyProd, g.resPool.energyCons],
    target: a.state.target, window: a.planejar(), resume: a.mem.resume, head: a.mem.head, shed: a.mem.shed,
    log: a.logLines.slice(0, 8), snap: snap ? a.snapshot() : undefined, why: snap ? a.why() : undefined, dbg: snap ? a.dbg() : undefined };
}"""


def spec_of(game, a):
    cmd = ['node', 'tools/harness/planrun.js', '--game', str(game), '--plans', a.plans]
    if a.carry: cmd += ['--carry', a.carry]
    if a.target: cmd += ['--target', str(a.target)]
    if a.trace:
        Path(a.trace).resolve().mkdir(parents=True, exist_ok=True)
        cmd += ['--trace', str(Path(a.trace).resolve() / ('g%d-model.json' % game))]
    p = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True, timeout=3600)
    if p.returncode or not p.stdout.strip():
        raise RuntimeError('planrun.js: ' + p.stderr.strip()[-600:])
    return json.loads(p.stdout.strip().splitlines()[-1])


# --trace only: read-only look, inside the script, at why each of the next order entries is not bought
WHY_JS = """dbg: () => mem.dbg, why: () => { bind(); const F = food(), k = vil.getKittens(), mk = vil.maxKittens, out = [], seen = {};
  for (let p = mem.head; p < mem.plan.length && out.length < 60; p++) { const x = mem.plan[p];
    if (!exists(x) || x.c <= 0 || done(x) || !open(x) || (seen[x.k + x.n] = (seen[x.k + x.n] || 0) + 1) > 3) continue;
    const pr = prices(x), n2 = {}, s2 = {}; let ok = true;
    for (const q of pr) ok = expand(q.name, q.val, s2, n2) && ok;
    out.push({ p, id: x.k + ':' + x.n, price: pr.map(q => [q.name, Math.round(q.val), Math.round(R(q.name).value)]),
      cap: pr.filter(q => q.val > lim(q.name)).map(q => q.name), house: HOUSES.has(x.n) && houseUnsafe(F, x, k, mk), ok, miss: n2, energy: energySafe(x) }); }
  return out; }, """


# --trace only: follow() notes what each window entry of its last pass waits for (mem.dbg)
WHY_PATCH = [
    (r'let again = false; need = \{\};', r'\g<0> mem.dbg = [];'),
    (r'if \(!ok\) continue;(\r?\n        if \(n2\.titanium)', r"if (!ok) { mem.dbg.push([x.n, 'nocraft', Object.keys(n2)]); continue; }\1"),
    (r'if \(!Object\.keys\(n2\)\.length\) \{(\r?\n          for \(const q of pr\) craftFor)', r'mem.dbg.push([x.n, Object.keys(n2).join() || (guard.canBuy(x) ? "buy" : "GUARD")]);\n        if (!Object.keys(n2).length) {\1'),
]


# --exp-gold only (experiment, not in the script): trades leave the gold of window entries that miss only gold
GOLD_PATCH = [
    (r'let again = false; need = \{\};', r'\g<0> mem.keepGold = 0;'),
    (r'if \(!Object\.keys\(n2\)\.length\) \{(\r?\n          for \(const q of pr\) craftFor)', r"if (Object.keys(n2).join() === 'gold') mem.keepGold = Math.max(mem.keepGold, pr.find(q => q.name === 'gold').val);\n        if (!Object.keys(n2).length) {\1"),
    (r"Math\.floor\(R\('gold'\)\.value / goldCost\)", r"Math.floor(Math.max(0, R('gold').value - (mem.keepGold || 0)) / goldCost)"),
    (r'gold\.value / goldCost,', r'Math.max(0, gold.value - (mem.keepGold || 0)) / goldCost,'),
]


def script_with(plan, why=False, gold=False):
    src = (ROOT / 'kittens-auto.js').read_text(encoding='utf-8')
    out, n = re.subn(r"const PLAN = '[^']*';", lambda m: "const PLAN = '%s';" % plan, src, count=1)
    if n != 1: raise RuntimeError('PLAN line not found in kittens-auto.js')
    if gold:
        for old, new in GOLD_PATCH:
            if len(re.findall(old, out)) != 1: raise RuntimeError(f'line not found in kittens-auto.js: {old}')
            out = re.sub(old, lambda m, new=new: m.expand(new), out)
    if why:
        if out.count('const api = { VERSION,') != 1: raise RuntimeError('api line not found in kittens-auto.js')
        out = out.replace('const api = { VERSION,', 'const api = { ' + WHY_JS + 'VERSION,')
        for old, new in WHY_PATCH:
            if len(re.findall(old, out)) != 1: raise RuntimeError(f'line not found in kittens-auto.js: {old}')
            out = re.sub(old, lambda m, new=new: m.expand(new), out)
    return out


def one(game, a):
    t0 = time.time()
    spec = spec_of(game, a)
    if spec['years'] is None:
        return {'game': game, 'error': 'model: %d kittens, target %d' % (spec['kittens'], spec['target'])}
    if spec['file'] is None:
        print('partida %d: sem gN.plan, usa a ordem padrao' % game, flush=True)
    source = script_with(spec['plan'], bool(a.trace), a.exp_gold)
    cap = a.years or spec['years'] * a.cap
    ticks = int(a.ticks or cap * 4000)
    print('partida %d: modelo %.1f anos ate %d gatinhos (ordem %s); jogo real ate %.0f anos'
          % (game, spec['years'], spec['target'], spec['file'], ticks / 4000), flush=True)
    with sync_playwright() as p:
        browser = kg.launch_browser(p)
        page = browser.new_page()
        errors, marks, diag = [], [], []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('console', lambda m: errors.append(m.text) if m.type == 'error' and '[KG Auto]' in m.text else None)
        page.route('**/*', kg.route_local)
        page.route('**/__kga/kittens-auto.js', lambda route: route.fulfill(
            status=200, body=source.encode('utf-8'), headers={'Content-Type': 'text/javascript; charset=utf-8'}))
        page.add_init_script('(() => { let a = %d >>> 0; Math.random = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; })()' % a.seed)
        page.add_init_script(kg.NO_XMAS_JS)
        # bonuses go in before the script starts: boot without it, then add it
        kg.boot(page, None, False, {})
        applied = page.evaluate(CARRY_JS, spec['carried'])
        # the local game is older than the version the script knows; unset, it holds policies, transcend, trade...
        known = re.search(r"KNOWN_GAME = \{[^}]*version: '([^']+)'", source).group(1)
        page.evaluate("(v) => { if (window.gamePage.telemetry) window.gamePage.telemetry.version = v; }", known)
        want = spec['carried'].get('prestigio', {})
        if want.get('perks') and sorted(want['perks']) != sorted(applied['perks']):
            raise RuntimeError('perks not applied: %s' % applied['perks'])
        print('partida %d: bonus aplicados %s' % (game, json.dumps(applied)), flush=True)
        page.evaluate("() => { window.KGA_MANUAL = true; localStorage.removeItem('kgAuto.settings.v2'); }")
        page.evaluate("(s) => localStorage.setItem('kgAuto.settings.v2', JSON.stringify(s))", dict({'enabled': True}, **SETTINGS))
        page.add_script_tag(url=kg.HOST + '__kga/kittens-auto.js')
        page.wait_for_function('window.kgAuto', timeout=30000)
        t1 = time.time()
        prog = progress.Writer(game, ticks)
        done, r, state, next_mark = 0, {'stopped': False, 'year': 0}, page.evaluate(STATE_JS), 50 * 4000
        step = 4000 if a.trace else kg.CHUNK
        trace = open(Path(a.trace) / ('g%d-real.jsonl' % game), 'w', encoding='utf-8') if a.trace else None
        for lo in range(0, ticks, step):
            r = page.evaluate(kg.RUN_JS, {'from': lo, 'ticks': min(ticks, lo + step), 'cycleEvery': 20,
                                         'useScript': True, 'reportEvery': 0, 'stopKittens': spec['target']})
            done = r['done']
            prog.report(min(ticks, lo + step), r['year'])
            if trace:
                trace.write(json.dumps(page.evaluate(TRACE_JS, (lo // step + 1) % a.snap == 0)) + '\n')
            state = page.evaluate(STATE_JS)
            if done >= next_mark:
                marks.append('y%d k%d/%d' % (done // 4000, state['k'], state['max']))
                diag.append('y%d k%d [%s] %s' % (done // 4000, state['k'], state['last'], state['bld']))
                next_mark += 50 * 4000
            if r['stopped'] or state['dead']: break
        prog.end(r['year'])
        loop = time.time() - t1
        if trace: trace.close()
        log = page.evaluate('window.kgAuto.logLines.slice(0, 8)')
        browser.close()
    years = done / 4000
    reached = state['k'] >= spec['target']
    diff = (years / spec['years'] - 1) * 100 if reached else None
    return {'game': game, 'target': spec['target'], 'model': spec['years'], 'years': years, 'reached': reached,
            'diff': diff, 'kittens': state['k'], 'maxKittens': state['max'], 'dead': state['dead'], 'tt': state['tt'],
            'marks': marks, 'diag': diag + ['end k%d %s' % (state['k'], state['bld'])], 'errors': errors[:3], 'log': log, 'seconds': time.time() - t0,
            'ticksPerS': done / max(1e-3, loop),
            'ok': reached and not state['dead'] and not errors and abs(diff) <= a.tolerance}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--games', type=int, nargs='+', default=[2])
    ap.add_argument('--plans', default='docs/plans/camp')
    ap.add_argument('--carry', default='', help='carried bonuses JSON (campaign.js --carry-out) instead of replaying')
    ap.add_argument('--target', type=int, default=0, help='kitten target instead of the campaign one')
    ap.add_argument('--seed', type=int, default=1)
    ap.add_argument('--procs', type=int, default=1, help='games played at the same time')
    ap.add_argument('--cap', type=float, default=1.3, help='real-game ceiling = model years x this')
    ap.add_argument('--years', type=float, default=0, help='real-game ceiling in years (overrides --cap)')
    ap.add_argument('--ticks', type=int, default=0, help='smoke test: stop after this many ticks')
    ap.add_argument('--tolerance', type=float, default=10, help='accepted difference to the model, percent')
    ap.add_argument('--trace', default='', help='folder for the purchase/state logs (diagnosis)')
    ap.add_argument('--snap', type=int, default=25, help='with --trace: full snapshot every N years')
    ap.add_argument('--exp-gold', action='store_true', help='experiment: trades keep the gold the window asks for')
    a = ap.parse_args()
    if a.carry and len(a.games) != 1: ap.error('--carry needs exactly one game')
    progress.plan(len(a.games))
    with ProcessPoolExecutor(max(1, a.procs)) as ex:
        res = list(ex.map(one, a.games, [a] * len(a.games)))
    for x in res:
        if 'error' in x:
            print('partida %d: ERRO %s' % (x['game'], x['error'])); continue
        if x['marks']: print('partida %d: %s' % (x['game'], ' | '.join(x['marks'])))
        if not x['ok']:
            for line in x['errors'] + x['log'][:4] + x['diag']: print('  ', line)
    for x in res:
        if 'error' in x: continue
        print('RESULTADO partida %d: %s | jogo %.1f anos, modelo %.1f, dif %s | gatinhos %d/%d (casas %d) | mortes %d | TT %d | %.0f min, %.0f ticks/s'
              % (x['game'], 'PASS' if x['ok'] else 'FAIL', x['years'], x['model'],
                 '-' if x['diff'] is None else '%+.1f%%' % x['diff'], x['kittens'], x['target'], x['maxKittens'],
                 x['dead'], x['tt'], x['seconds'] / 60, x['ticksPerS']))
    sys.exit(0 if all(x.get('ok') for x in res) else 1)


if __name__ == '__main__':
    main()
