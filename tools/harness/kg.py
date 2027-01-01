#!/usr/bin/env python3
"""Headless test harness: runs the real Kittens Game source in Chromium and drives kittens-auto.js.

Usage:
  python3 tools/harness/kg.py --scenario fresh --ticks 20000
  python3 tools/harness/kg.py --scenario fresh --ticks 20000 --every 2000 --log 30
  python3 tools/harness/kg.py --scenario fresh --no-script --ticks 1000   # game only
  python3 tools/harness/kg.py --sim --ticks 200000                        # fast simulator (screening only, sim/jump.js)

Scenarios live in tools/harness/scenarios/<name>.js. Each is evaluated in the page after a
fresh game boots; it gets `game` in scope and may set resources/buildings/techs.

Env: KG_SRC = path to a nuclear-unicorn/kittensgame checkout (default ../nuclear-unicorn/kittensgame
relative to the repo's parent folder).
"""
import argparse, json, mimetypes, os, sys, time
import progress
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
KG_SRC = Path(os.environ.get('KG_SRC', ROOT.parent / 'nuclear-unicorn' / 'kittensgame'))
SCRIPT = ROOT / 'kittens-auto.js'
SCEN_DIR = Path(__file__).resolve().parent / 'scenarios'
HOST = 'http://localhost:8123/'
CACHE_EVERY = 25
CHUNK = 20000  # ticks per page.evaluate call (~5 s); progress is written between chunks
SAVE_KEY = 'com.nuclearunicorn.kittengame.savedata'
COUNT_MSGS = False
# Dec 15-31 the game gives a free elderBox (+10 happiness): the page reads those days as Dec 14 (same as corerun.js).
NO_XMAS_JS = '(() => { const m = Date.prototype.getMonth, d = Date.prototype.getDate; Date.prototype.getDate = function () { const x = d.call(this); return m.call(this) === 11 && x > 14 ? 14 : x; }; })()'

RUN_JS = """
async ({from, ticks, cycleEvery, useScript, reportEvery, stopKittens}) => {
  const g = window.gamePage;
  const snaps = [];
  const t0 = performance.now();
  let cyc = 0, done = from, stopped = false;
  for (let i = from + 1; i <= ticks; i++) {
    g.tick();
    done = i;
    if (useScript && window.kgAuto && i % cycleEvery === 0) { const c0 = performance.now(); window.kgAuto.cycle(); cyc += performance.now() - c0; }
    if (reportEvery && i % reportEvery === 0) snaps.push(window.__kgSnapshot());
    if (stopKittens && i % cycleEvery === 0 && g.village.getKittens() >= stopKittens) { stopped = true; break; }
  }
  return { ms: Math.round(performance.now() - t0), cycleMs: Math.round(cyc), snaps, year: g.calendar.year, done, stopped };
}
"""

# --sim: fast simulator (sim/jump.js). Same loop, but each step jumps N ticks; script cycle when a cycle tick is crossed.
SIM_RUN_JS = """
async ({from, ticks, cycleEvery, useScript, reportEvery, jumpN, shim, stopKittens}) => {
  const g = window.gamePage;
  const snaps = [];
  const t0 = performance.now();
  let cyc = 0, i = from, stopped = false;
  const obs = () => !!(useScript && window.kgAuto && window.kgAuto.settings.modules.observe);
  // Phase 2 shim (sim-only, --sim-shim): one cycle now stands for n/cycleEvery real cycles.
  // Job-weight EMA: alpha 0.2 per cycle -> 1-0.8^(n/cycleEvery); per-cycle meters weighted by n/cycleEvery.
  const cycle = (n) => {
    const S = window.kgAuto.state;
    if (!shim) { window.kgAuto.cycle(); return; }
    const k = n / cycleEvery;
    const prevW = Object.assign({}, S.wEma || {});
    const meters = { cycles: S.cycles || 0, jobKC: S.jobKC || 0, idleKC: S.idleKC || 0 };
    const capped = Object.assign({}, S.capped || {});
    window.kgAuto.cycle();
    if (S.wEma) {
      const a = 1 - Math.pow(0.8, k);
      for (const nm of Object.keys(S.wEma)) {
        const p = prevW[nm];
        if (p === undefined) continue;
        const raw = (S.wEma[nm] - 0.8 * p) / 0.2;
        S.wEma[nm] = p + a * (raw - p);
      }
    }
    for (const m of Object.keys(meters)) if (S[m] !== undefined) S[m] = meters[m] + (S[m] - meters[m]) * k;
    if (S.capped) for (const r of Object.keys(S.capped)) S.capped[r] = (capped[r] || 0) + (S.capped[r] - (capped[r] || 0)) * k;
  };
  while (i < ticks) {
    const n = window.__kgJumpN(Math.min(jumpN, ticks - i), Math.min(cycleEvery, ticks - i));
    window.__kgJump(n, obs());
    const prev = i; i += n;
    if (useScript && window.kgAuto) { const c0 = performance.now(); cycle(n); cyc += performance.now() - c0; }
    if (reportEvery && Math.floor(i / reportEvery) > Math.floor(prev / reportEvery)) snaps.push(window.__kgSnapshot());
    if (stopKittens && g.village.getKittens() >= stopKittens) { stopped = true; break; }
  }
  return { ms: Math.round(performance.now() - t0), cycleMs: Math.round(cyc), snaps, year: g.calendar.year, done: i, stopped };
}
"""
SIM_JS = Path(__file__).resolve().parent / 'sim' / 'jump.js'

SNAPSHOT_JS = """
window.__kgSnapshot = () => {
  const g = window.gamePage;
  const r = (n) => { const x = g.resPool.get(n); return x ? Math.round(x.value) : 0; };
  const bld = {};
  for (const b of g.bld.buildingsData) if (b.val > 0) bld[b.name] = b.val;
  const jobs = {};
  for (const j of g.village.jobs) if (j.value > 0) jobs[j.name] = j.value;
  return {
    year: g.calendar.year, season: g.calendar.season, day: Math.floor(g.calendar.day),
    kittens: g.village.getKittens(), maxKittens: g.village.maxKittens,
    deaths: g.deadKittens || 0,
    catnip: r('catnip'), catnipMax: Math.round(g.resPool.get('catnip').maxValue),
    wood: r('wood'), minerals: r('minerals'), science: r('science'), iron: r('iron'),
    techs: g.science.techs.filter(t => t.researched).map(t => t.name),
    bld, jobs,
    happy: Math.round(g.village.happiness*100)/100,
    target: window.kgAuto && window.kgAuto.state.target ? window.kgAuto.state.target.name : null,
  };
};
"""


def launch_browser(p):
    """Chrome from KG_CHROME, then common install paths, then the system Chrome channel, then Playwright's Chromium."""
    paths = [os.environ.get('KG_CHROME'), '/usr/bin/google-chrome',
             r'C:\Program Files\Google\Chrome\Application\chrome.exe',
             r'C:\Program Files (x86)\Google\Chrome\Application\chrome.exe']
    args = ['--no-sandbox'] + os.environ.get('KG_ARGS', '').split()  # KG_ARGS: extra Chrome flags (speed tests)
    for path in paths:
        if path and Path(path).is_file():
            return p.chromium.launch(executable_path=path, args=args)
    try:
        return p.chromium.launch(channel='chrome', args=args)
    except Exception:
        return p.chromium.launch(args=args)


def route_local(route):
    url = route.request.url
    if not url.startswith(HOST):
        return route.abort()  # no outside network: analytics, servers
    rel = url[len(HOST):].split('?')[0] or 'index.html'
    path = (ROOT / rel[len('__kga/'):]) if rel.startswith('__kga/') else (KG_SRC / rel)
    if not path.is_file():
        return route.fulfill(status=404, body='')
    ctype = mimetypes.guess_type(str(path))[0] or 'application/octet-stream'
    route.fulfill(status=200, body=path.read_bytes(), headers={'Content-Type': ctype})


def boot(page, scenario, use_script, settings):
    page.goto(HOST + 'index.html')
    page.wait_for_function('window.gamePage && window.gamePage.resPool && window.gamePage.bld', timeout=60000)
    # Freeze the game's own clock and UI; the harness calls tick() itself.
    page.evaluate("""() => {
      const g = window.gamePage;
      if (g.worker) g.worker.terminate();
      clearInterval(g._mainTimer);
      g.ui.update = () => {}; g.ui.render = () => {};
      g.render = () => {}; g.save = () => {};
      if (g.server) { g.server.refresh = () => {}; }
      g.heartbeat = () => {};
      g.msg = () => {};
    }""")
    if COUNT_MSGS:  # simdiff: count game messages by type (astronomicalEvent, meteor, ...); no effect on the game
        page.evaluate("() => { const c = window.__kgMsg = {}; window.gamePage.msg = (m, k, type) => { if (type) c[type] = (c[type] || 0) + 1; }; }")
    if CACHE_EVERY != 5:
        # Effect caches refresh on a 5-tick timer (and after every purchase via game.upgrade). In tests,
        # refreshing them less often is a big speed-up (profile: ~35-40% of a tick).
        found = page.evaluate('''(n) => { const g = window.gamePage, t = g.timer, orig = g.updateCaches; let hit = 0;
          for (const h of (t.handlers || [])) {
            if (h.frequency !== 5) continue;
            let called = false; g.updateCaches = () => { called = true; };
            try { h.handler(); } catch (e) {}
            g.updateCaches = orig;
            if (called) { h.frequency = n; hit++; }
          }
          return hit; }''', CACHE_EVERY)
        if found != 1:
            print(f'WARNING: cache timer handlers patched: {found}', file=sys.stderr)
    page.evaluate(SNAPSHOT_JS)
    if scenario:
        code = (SCEN_DIR / f'{scenario}.js').read_text()
        page.evaluate(f'() => {{ const game = window.gamePage; {code}\n }}')
    if use_script:
        page.evaluate("() => { window.KGA_MANUAL = true; localStorage.removeItem('kgAuto.settings.v2'); }")
        page.evaluate("(s) => localStorage.setItem('kgAuto.settings.v2', JSON.stringify(s))", dict({'enabled': True}, **settings))
        page.add_script_tag(url=HOST + '__kga/kittens-auto.js')
        page.wait_for_function('window.kgAuto', timeout=30000)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--scenario', default='fresh')
    ap.add_argument('--ticks', type=int, default=10000)
    ap.add_argument('--cycle-every', type=int, default=20, help='ticks between script cycles (20 = every 4s game time = intervalMs 4000)')
    ap.add_argument('--stop-kittens', type=int, default=0, help='end the game at the first cycle with this many kittens (0 = off)')
    ap.add_argument('--every', type=int, default=0, help='print a snapshot every N ticks')
    ap.add_argument('--log', type=int, default=15, help='script log lines to print at the end')
    ap.add_argument('--no-script', action='store_true')
    ap.add_argument('--seed', type=int, default=1)
    ap.add_argument('--cache-every', type=int, default=25, help='effect-cache refresh interval in ticks (game: 5; 25 verified identical, ~1.2x faster)')
    ap.add_argument('--save-out', help='write the game save to this file at the end')
    ap.add_argument('--export-out', help='write an in-game Import string (base64) to this file at the end')
    ap.add_argument('--load', help='boot from a save file written by --save-out (scenario still applies after)')
    ap.add_argument('--settings', default='{}', help='JSON merged into script settings')
    ap.add_argument('--json', action='store_true', help='print final snapshot as JSON only')
    ap.add_argument('--eval', default='', help='JS expression evaluated at the end (game = gamePage); result printed as JSON')
    ap.add_argument('--eval-file', help='like --eval, read from a file (runner jobs cannot pass long JS)')
    ap.add_argument('--sim', action='store_true', help='fast simulator (screening only): jump N ticks per model update (tools/harness/sim/jump.js)')
    ap.add_argument('--jump', type=int, default=20, help='--sim: max ticks per jump (capped by season/festival/kitten/catnip; script cycles once per jump)')
    ap.add_argument('--sim-shim', action='store_true', help='--sim: scale script job-weight EMA and per-cycle meters by jump size (sim-only)')
    ap.add_argument('--count-msgs', action='store_true', help='count game messages by type in window.__kgMsg (simdiff)')
    a = ap.parse_args()
    if a.eval_file: a.eval = Path(a.eval_file).read_text(encoding="utf-8").strip()
    global CACHE_EVERY, COUNT_MSGS
    CACHE_EVERY = a.cache_every
    COUNT_MSGS = a.count_msgs

    t_start = time.time()
    with sync_playwright() as p:
        browser = launch_browser(p)
        t_launch = time.time()
        page = browser.new_page()
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('console', lambda m: errors.append(m.text) if m.type == 'error' and '[KG Auto]' in m.text else None)
        page.route('**/*', route_local)
        if a.load:
            data = Path(a.load).read_text()
            page.add_init_script('localStorage.setItem(%s, %s);' % (json.dumps(SAVE_KEY), json.dumps(data)))
        page.add_init_script(NO_XMAS_JS)
        # Deterministic randomness (mulberry32) so variants can be compared fairly.
        page.add_init_script('(() => { let a = %d >>> 0; Math.random = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; })()' % a.seed)
        boot(page, a.scenario, not a.no_script, json.loads(a.settings))
        if a.sim:
            page.evaluate('() => {' + SIM_JS.read_text(encoding='utf-8') + '\n}')
        t_boot = time.time()
        start_deaths = page.evaluate('window.gamePage.deadKittens || 0')
        # Ticks run in chunks (tick index i stays global, so cycles/snapshots fall on the same ticks as one call) so
        # the runner can show progress (progress.py). The game's own timers are stopped, so nothing runs in between.
        prog = progress.Writer(a.seed, a.ticks)
        res = {'ms': 0, 'cycleMs': 0, 'snaps': []}
        done = 0
        for lo in range(0, a.ticks, CHUNK):
            args = {'from': lo, 'ticks': min(a.ticks, lo + CHUNK), 'cycleEvery': a.cycle_every, 'useScript': not a.no_script, 'reportEvery': a.every, 'stopKittens': a.stop_kittens}
            r = page.evaluate(SIM_RUN_JS, dict(args, jumpN=a.jump, shim=a.sim_shim)) if a.sim else page.evaluate(RUN_JS, args)
            res['ms'] += r['ms']; res['cycleMs'] += r['cycleMs']; res['snaps'] += r['snaps']
            done = r['done']
            prog.report(min(a.ticks, lo + CHUNK), r['year'])
            if r['stopped']: break
        prog.end(r['year'] if a.ticks > 0 else None)
        final = page.evaluate('window.__kgSnapshot()')
        if a.export_out:
            Path(a.export_out).write_text(page.evaluate('() => { const g = window.gamePage; delete g.save; return g.compressLZData(JSON.stringify(g.save())); }'))
        if a.save_out:
            page.evaluate('() => { const g = window.gamePage; delete g.save; g.save(); }')
            Path(a.save_out).write_text(page.evaluate('(k) => localStorage.getItem(k)', SAVE_KEY))
        logs = page.evaluate('window.kgAuto ? window.kgAuto.logLines.slice(0, %d) : []' % a.log)
        final['scriptVersion'] = page.evaluate('window.kgAuto ? window.kgAuto.VERSION : null')
        jstats = page.evaluate('window.__kgJumpStats || null') if a.sim else None
        evald = page.evaluate('() => { const game = window.gamePage; return JSON.stringify(' + a.eval + '); }') if a.eval else None
        browser.close()

    final['startDeaths'] = start_deaths
    final['ticksRun'] = done
    final['timing'] = {'launchMs': round((t_launch - t_start) * 1000), 'bootMs': round((t_boot - t_launch) * 1000),
                       'ticksMs': res['ms'], 'cycleMs': res['cycleMs'], 'totalMs': round((time.time() - t_start) * 1000),
                       'ticksPerS': round(done * 1000 / max(1, res['ms']))}
    if a.sim:
        final['timing']['sim'] = {'jump': a.jump, **(jstats or {})}
    if a.json:
        final['errors'] = errors[:5]
        final['log'] = logs
        final['eval'] = evald
        print(json.dumps(final)); return
    def line(s):
        b = ' '.join(f'{k}:{v}' for k, v in s['bld'].items())
        j = ' '.join(f'{k}:{v}' for k, v in s['jobs'].items())
        return (f"y{s['year']} s{s['season']} d{s['day']} | kittens {s['kittens']}/{s['maxKittens']} dead {s['deaths']} | "
                f"catnip {s['catnip']}/{s['catnipMax']} wood {s['wood']} min {s['minerals']} sci {s['science']} | "
                f"target {s['target']}\n    bld {b}\n    jobs {j}")
    for s in res['snaps']:
        print(line(s))
    print(f"FINAL ({a.ticks} ticks in {res['ms']} ms):\n" + line(final))
    print('    timing ' + json.dumps(final['timing']))
    print('    techs ' + ','.join(final['techs']))
    if logs:
        print('LOG (newest first):\n  ' + '\n  '.join(logs))
    if evald is not None:
        print('EVAL:', evald)
    if errors:
        print('ERRORS:\n  ' + '\n  '.join(errors[:20]))


if __name__ == '__main__':
    main()
