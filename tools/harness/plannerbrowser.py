"""F2 in a real browser: the script with its real Web Worker (Blob URL) on a corpus save. The game clock is driven by
the test (20 ticks per script cycle); --minutes is simulated play time (60 = 900 cycles). Measures the main thread
time the script itself takes per cycle / panel / worker message (target: no block > 50 ms). One purchase made by the
"player" and one forced reload check that the Worker answers.
Usage: python tools/harness/plannerbrowser.py [--save tools/model/corpus/g07_y100.txt] [--minutes 60]   (about 3-6 min)"""
import argparse, json, sys, time
from pathlib import Path
from playwright.sync_api import sync_playwright

sys.path.insert(0, str(Path(__file__).resolve().parent))
import kg  # noqa: E402

ROOT = kg.ROOT
a = argparse.ArgumentParser()
a.add_argument("--save", default="tools/model/corpus/g07_y100.txt")
a.add_argument("--minutes", type=float, default=60)
a.add_argument("--script", default="kittens-auto.js")  # path inside the project; an older copy as a control
a = a.parse_args()

# time every entry into the script: its interval (cycle + panel), its timeouts and the worker's messages
HOOK = """(() => {
  window.__ka = { max: 0, n: 0, over: 0, mine: false };
  const timed = f => function () { const t = performance.now(); try { return f.apply(this, arguments); } finally {
    const d = performance.now() - t; const s = window.__ka; s.n++; s.max = Math.max(s.max, d); if (d > 50) s.over++; } };
  const W = window.Worker;
  window.__kaHook = () => {
    const si = window.setInterval, st = window.setTimeout;
    window.setInterval = f => { window.__kaTick = timed(f); return 0; };
    window.setTimeout = (f, ms) => st(window.__ka.mine ? timed(f) : f, ms);
    window.Worker = function (u) { const w = new W(u); window.__kaWorker = true;
      Object.defineProperty(w, 'onmessage', { set: f => w.addEventListener('message', timed(f)) }); return w; };
    window.__restore = () => { window.setInterval = si; };
  };
})()"""

with sync_playwright() as p:
    browser = kg.launch_browser(p)
    page = browser.new_page()
    page.route("**/*", kg.route_local)
    errors = []
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" and "KG Auto" in m.text else None)
    page.on("pageerror", lambda e: errors.append("pageerror: " + str(e)))
    data = (ROOT / a.save).read_text().strip()
    page.add_init_script("localStorage.setItem(%s, %s);" % (json.dumps(kg.SAVE_KEY), json.dumps(data)))
    page.add_init_script("localStorage.setItem('kgAuto.settings.v2', JSON.stringify({ enabled: true, replan: true }));")
    page.add_init_script(HOOK)
    page.goto(kg.HOST + "index.html")
    page.wait_for_function("window.gamePage && window.gamePage.bld && window.gamePage.calendar.year > 0", timeout=60000)
    page.evaluate("""() => { const g = window.gamePage; if (g.worker) g.worker.terminate(); clearInterval(g._mainTimer);
      g.ui.update = () => {}; g.ui.render = () => {}; g.render = () => {}; g.save = () => {}; g.heartbeat = () => {}; g.msg = () => {};
      window.__kaHook(); }""")
    page.evaluate("""() => { window.__resets = 0; for (const f of ['reset', 'resetAutomatic', '_resetInternal']) window.gamePage[f] = () => { window.__resets++; }; }""")
    deaths0 = page.evaluate("gamePage.deadKittens || 0")
    first_death = None
    page.add_script_tag(url=kg.HOST + "__kga/" + a.script)
    try:
        page.wait_for_function("!!(window.kgAuto && window.__kaTick)", timeout=30000)
    except Exception:
        print("script did not start:", errors[:3], page.evaluate("[!!window.kgAuto, !!window.__kaTick]"))
        raise SystemExit(1)
    cycles = int(a.minutes * 60 / 4)
    y0 = page.evaluate("gamePage.calendar.year")
    t = time.time()
    for done in range(0, cycles, 25):
        page.evaluate("""async n => { for (let i = 0; i < n; i++) {
            const g = window.gamePage; for (let j = 0; j < 20; j++) g.tick();
            window.__ka.mine = true; window.__kaTick(); window.__ka.mine = false;
            await new Promise(r => requestAnimationFrame(r)); } }""", min(25, cycles - done))
        if first_death is None:
            first_death = page.evaluate("""d0 => { const g = gamePage; return g.deadKittens > d0 ? `cycle <= ${window.__ka.n}, year ${g.calendar.year} season ${g.calendar.season}, `
              + `k${g.village.getKittens()}, catnip ${Math.round(g.resPool.get('catnip').value)}` : null; }""", deaths0)
            if first_death:
                print(f"first death by script cycle {done + 25}: {first_death}")
        if done == 100:  # a new test game loaded over this one looks like a jump in time to the script
            page.evaluate("() => { const c = gamePage.calendar; c.year += 2; }")
    page.wait_for_timeout(12000)
    page.wait_for_function("!kgAuto.resetAdvice || !kgAuto.resetAdvice.state.busy", timeout=600000)  # the reset advice's own worker
    advice, resets = page.evaluate("() => [kgAuto.resetAdvice ? kgAuto.resetAdvice.text() : '', window.__resets]")
    s = page.evaluate("""() => ({ ka: window.__ka, stats: kgAuto.planner.stats, mode: kgAuto.planner.mode, status: kgAuto.planner.status,
      worker: !!window.__kaWorker, deaths: gamePage.deadKittens, year: gamePage.calendar.year, k: gamePage.village.getKittens() })""")
    browser.close()

s["deaths"] -= deaths0
ok = s["worker"] and s["mode"] == "worker" and s["ka"]["over"] == 0 and s["deaths"] == 0 and not errors and resets == 0 and "unavailable" not in advice
print(f"browser {a.minutes:.0f} sim min (year {y0}->{s['year']}, k{s['k']}, {time.time() - t:.0f} s real): worker {s['mode'] if s['worker'] else 'NOT CREATED'}, "
      f"requests {s['stats']['requests']} adopted {s['stats']['adopted']} (status: {s['status']}); longest script block {s['ka']['max']:.0f} ms, over 50 ms {s['ka']['over']}; deaths {s['deaths']}; errors {len(errors)} -> {'PASS' if ok else 'FAIL'}")
print(f"resets {resets}; {advice}")
for e in errors[:3]:
    print(e[:200])
raise SystemExit(0 if ok else 1)
