"""F2 in a real browser: the script with its real Web Worker (Blob URL) on a corpus save. The game clock is driven by
the test (20 ticks per script cycle); --minutes is simulated play time (60 = 900 cycles). Measures the main thread
time the script itself takes per cycle / panel / worker message (target: no block > 50 ms). One purchase made by the
"player" and one forced reload check that the Worker answers.
Usage: python tools/harness/plannerbrowser.py [--save tools/model/corpus/g07_y100.txt] [--minutes 60]   (about 3-6 min)"""
import argparse, json, sys, time
from collections import Counter
from pathlib import Path
from playwright.sync_api import sync_playwright

sys.path.insert(0, str(Path(__file__).resolve().parent))
import kg  # noqa: E402

ROOT = kg.ROOT
a = argparse.ArgumentParser()
a.add_argument("--save", default="tools/model/corpus/g07_y100.txt")
a.add_argument("--minutes", type=float, default=60)
a.add_argument("--script", default="kittens-auto.js")  # path inside the project; an older copy as a control
a.add_argument("--no-jump", action="store_true")  # diagnostics: skip the simulated 2-year jump
a.add_argument("--off", action="store_true")  # diagnostics: the script is loaded but disabled
a.add_argument("--trace", default="")  # diagnostics: FROM-TO script cycles, one read-only line per cycle
a.add_argument("--hidden", action="store_true")  # hidden tab: the script runs once every 60 s of game time
a.add_argument("--check", action="store_true")  # food().cons against the game's own consumption, per season
a.add_argument("--full-plan", action="store_true")  # test only: the served script's job default fullPlan = false becomes true
a = a.parse_args()
FULL_OLD = "offline = false, fullPlan = false }) {"
FULL_NEW = "offline = false, fullPlan = true }) {"  # same text the worker is built from (kaModel.toString())
PREFIXES = ["u", "b", "t", "x", "r", "p", "sm", "sp", "em", "tr", "am", "ex"]
if a.full_plan:  # fail early, before the browser starts
    _src = (ROOT / a.script).read_text(encoding="utf-8")
    if _src.count(FULL_OLD) != 1:
        raise SystemExit(f"--full-plan: trecho '{FULL_OLD}' nao encontrado (ou duplicado) em {a.script}")
    print("fullPlan: ligado")


def route_full(route):
    # serves the script with the test-only switch; every other URL goes to the normal local router
    if route.request.url.split("?")[0] == kg.HOST + "__kga/" + a.script:
        src = (ROOT / a.script).read_text(encoding="utf-8")
        if src.count(FULL_OLD) != 1:
            print(f"--full-plan: trecho '{FULL_OLD}' nao encontrado (ou duplicado) em {a.script}")
            raise SystemExit(2)
        route.fulfill(status=200, body=src.replace(FULL_OLD, FULL_NEW), headers={"Content-Type": "text/javascript"})
        return
    kg.route_local(route)
step = 60 if a.hidden else 4  # game seconds per script cycle (5 ticks a second)

# time every entry into the script: its interval (cycle + panel), its timeouts and the worker's messages
HOOK = """(() => {
  window.__ka = { max: 0, n: 0, over: 0, mine: false };
  const timed = f => function () { const t = performance.now(); try { return f.apply(this, arguments); } finally {
    const d = performance.now() - t; const s = window.__ka; s.n++; s.max = Math.max(s.max, d); if (d > 50) s.over++; } };
  const W = window.Worker;
  window.__kaHook = () => {
    const si = window.setInterval, st = window.setTimeout;
    window.setInterval = function (f, ms) {  // only the script's own interval (the first one); later callers keep a real timer
      if (window.__kaTick) { (window.__later = window.__later || []).push('after entry ' + window.__ka.n + ', ' + ms + ' ms: ' + String(f).slice(0, 160)); return si.apply(window, arguments); }
      window.__kaTick = timed(f); return 0; };
    window.setTimeout = (f, ms) => st(window.__ka.mine ? timed(f) : f, ms);
    window.Worker = function (u) { const w = new W(u); window.__kaWorker = true;
      Object.defineProperty(w, 'onmessage', { set: f => w.addEventListener('message', timed(f)) }); return w; };
    window.__restore = () => { window.setInterval = si; };
  };
})()"""

with sync_playwright() as p:
    browser = kg.launch_browser(p)
    page = browser.new_page()
    page.route("**/*", route_full if a.full_plan else kg.route_local)
    errors = []
    unknown = []  # every "unknown plan item skipped" console message (any type)
    page.on("console", lambda m: unknown.append(m.text) if "unknown plan item skipped" in m.text else None)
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
    plan_start = None
    page.add_script_tag(url=kg.HOST + "__kga/" + a.script)
    try:
        page.wait_for_function("!!(window.kgAuto && window.__kaTick)", timeout=30000)
    except Exception:
        print("script did not start:", errors[:3], page.evaluate("[!!window.kgAuto, !!window.__kaTick]"))
        raise SystemExit(1)
    cycles = int(a.minutes * 60 / step)
    if a.hidden:
        page.evaluate("() => Object.defineProperty(document, 'hidden', { get: () => true })")
    y0 = page.evaluate("gamePage.calendar.year")
    t = time.time()
    page.evaluate("([off, trace]) => { window.__off = off; window.__trace = trace; window.__log = []; window.__min = Infinity; window.__chk = []; }", [a.off, bool(a.trace)])
    page.evaluate("([ticks, check]) => { window.__ticks = ticks; window.__check = check; }", [step * 5, a.check])
    for done in range(0, cycles, 25):
        page.evaluate("""async n => { for (let i = 0; i < n; i++) {
            const g = window.gamePage; for (let j = 0; j < window.__ticks; j++) g.tick();
            if (window.__check) { const v = g.village, F = window.kgAuto.planejar().food, C = g.resPool.get('catnip');
              const prod = (g.getEffect('catnipPerTickBase') * g.calendar.getWeatherMod(C) + (v.getResProduction().catnip || 0) * g.religion.getHGScalingBonus() * (1 + g.getEffect('catnipJobRatio'))) * F.mult;
              window.__chk.push([g.calendar.season, F.cons, prod - g.getResourcePerTick('catnip', true)]); }
            const T = () => { const v = g.village, c = g.calendar, R = n => g.resPool.get(n); return { cat: Math.round(R('catnip').value), net: +g.getResourcePerTick('catnip', true).toFixed(2), f: v.getJob('farmer').value }; };
            const b4 = T(); window.__ka.mine = true; if (!window.__off) window.__kaTick(); window.__ka.mine = false;
            const af = T(), c = g.calendar, v = g.village;
            window.__min = Math.min(window.__min, af.cat); if (window.__trace) window.__log.push(`y${c.year} s${c.season} d${Math.floor(c.day)} ${c.weather || '-'} k${v.getKittens()}/${v.maxKittens} dead${g.deadKittens} cat ${b4.cat}>${af.cat}/${Math.round(g.resPool.get('catnip').maxValue)} net ${b4.net}>${af.net} farm ${b4.f}>${af.f} free${v.getFreeKittens()} hap${v.happiness.toFixed(3)} base${(g.getEffect('catnipPerTickBase') * (1 + g.getEffect('catnipRatio'))).toFixed(1)} jr${g.getEffect('catnipJobRatio').toFixed(2)} dem${g.getEffect('catnipDemandRatio').toFixed(3)} fest${c.festivalDays} jobs ${v.jobs.map(j => j.name.slice(0, 3) + j.value).join(',')}`
              + ` | paused ${g.isPaused}/${window.kgAuto.state.paused} enabled ${window.kgAuto.settings.enabled} cycles ${window.kgAuto.state.count.cycles} t ${window.kgAuto.mem.t} food ${JSON.stringify(window.kgAuto.planejar().food, (k, x) => typeof x === 'number' ? (isFinite(x) ? +x.toFixed(3) : String(x)) : x)} queue ${window.kgAuto.state.queue} act ${JSON.stringify(window.kgAuto.planejar().actions)} log ${window.kgAuto.logLines.slice(-3).join('/')} sol${g.religion.getSolarRevolutionRatio().toFixed(3)} par${g.prestige.getParagonProductionRatio().toFixed(3)} glob${g.getEffect('catnipGlobalRatio')} rel${g.getEffect('catnipRatioReligion')} pol${g.getEffect('catnipPolicyRatio')} poll${g.bld.pollutionEffects.catnipPollutionRatio} cmbr${g.getCMBRBonus()}`);
            await new Promise(r => requestAnimationFrame(r)); } }""", min(25, cycles - done))
        if first_death is None:
            first_death = page.evaluate("""d0 => { const g = gamePage; return g.deadKittens > d0 ? `cycle <= ${window.__ka.n}, year ${g.calendar.year} season ${g.calendar.season}, `
              + `k${g.village.getKittens()}, catnip ${Math.round(g.resPool.get('catnip').value)}` : null; }""", deaths0)
            if first_death:
                print(f"first death by script cycle {done + 25}: {first_death}")
        if plan_start is None and page.evaluate("kgAuto.planner.stats.adopted > 0"):  # read-only: text after the first replan
            plan_start = page.evaluate("kgAuto.planText()")
            print(f"PLAN AFTER FIRST REPLAN (cycle {done + 25}):\n{plan_start}")
        if done == 100 and not a.no_jump:  # a new test game loaded over this one looks like a jump in time to the script
            page.evaluate("() => { const c = gamePage.calendar; c.year += 2; }")
    page.wait_for_timeout(12000)
    page.wait_for_function("!kgAuto.resetAdvice || !kgAuto.resetAdvice.state.busy", timeout=600000)  # the reset advice's own worker
    advice, resets = page.evaluate("() => [kgAuto.resetAdvice ? kgAuto.resetAdvice.text() : '', window.__resets]")
    s = page.evaluate("""() => ({ ka: window.__ka, stats: kgAuto.planner.stats, mode: kgAuto.planner.mode, status: kgAuto.planner.status,
      worker: !!window.__kaWorker, deaths: gamePage.deadKittens, year: gamePage.calendar.year, k: gamePage.village.getKittens(), min: window.__min, ran: kgAuto.state.count.cycles || 0 })""")
    plan_end = page.evaluate("kgAuto.planText()")  # read-only
    planner_stats = page.evaluate("kgAuto.planner.stats")
    later = page.evaluate("window.__later || []")
    chk = page.evaluate("window.__chk")
    if later: print(f"other setInterval calls during the run: {len(later)}; first: {later[0]}")
    if a.trace:
        lo, hi = map(int, a.trace.split("-"))
        for i, line in enumerate(page.evaluate("window.__log")[lo:hi], lo):
            print(i, line)
    browser.close()

s["deaths"] -= deaths0
ok = s["worker"] and s["mode"] == "worker" and s["ka"]["over"] == 0 and s["deaths"] == 0 and s["ran"] == cycles and not errors and resets == 0 and "unavailable" not in advice
print(f"browser {a.minutes:.0f} sim min (year {y0}->{s['year']}, k{s['k']}, {time.time() - t:.0f} s real): worker {s['mode'] if s['worker'] else 'NOT CREATED'}, "
      f"requests {s['stats']['requests']} adopted {s['stats']['adopted']} (status: {s['status']}); longest script block {s['ka']['max']:.0f} ms, over 50 ms {s['ka']['over']}; deaths {s['deaths']}; errors {len(errors)} -> {'PASS' if ok else 'FAIL'}")
print(f"script cycles run {s['ran']} of {cycles}; lowest catnip {s['min']}")
print(f"resets {resets}; {advice}")
for n, name in enumerate(("spring", "summer", "autumn", "winter")) if a.check else ():
    d = sorted(abs(c - r) / max(abs(r), 1e-9) for s_, c, r in chk if s_ == n)
    print(f"cons check {name}: {len(d)} cycles, median diff {100 * d[len(d) // 2]:.2f}%, max {100 * d[-1]:.2f}%" if d else f"cons check {name}: no cycles")
print(f"PLAN AT END:\n{plan_end}")
_cnt = Counter(it.split(":")[0] for it in plan_end.split(";") if it)
print("itens por prefixo: " + " ".join(f"{k} {_cnt.get(k, 0)}" for k in PREFIXES)
      + f" | fora da lista: {sum(v for k, v in _cnt.items() if k not in PREFIXES)} (total {sum(_cnt.values())})")
print(f"planner stats: {json.dumps(planner_stats)}")
print(f"desconhecidos: {len(unknown)}" + ("".join(f"\n  {u[:200]}" for u in unknown[:10])))
for e in errors[:3]:
    print(e[:200])
raise SystemExit(0 if ok else 1)
