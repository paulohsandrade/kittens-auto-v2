// Manual clicks of the player on a TEST game loaded from a corpus save (never saved over), script with replanning and
// the synchronous planner: intervention classes A/B/C and no back-and-forth. node tools/model/clicks.js [SAVE]
const { start } = require('./node_game');
const file = process.argv[2] || 'tools/model/corpus/g07_y100.txt';
(async () => {
  global.KGA_SYNC_PLANNER = { limitMs: 3000 };
  const G = await start({ seed: 5, load: file, script: 'kittens-auto.js', settings: { replan: true } });
  const { game, ka } = G, pl = ka.planner, st = pl.stats, ui = com.nuclearunicorn.game.ui;
  const year = () => game.calendar.year + (game.calendar.season * 100 + game.calendar.day) / 400;
  const requests = [], checks = [], plans = [];
  let wrapped = false, adopted = 0, expectC = false;
  const step = () => {
    const r = st.requests, y = year();
    G.step();
    if (st.requests > r) requests.push({ year: y, c: expectC });
    if (st.adopted > adopted) { adopted = st.adopted; plans.push(ka.planText().split(';').slice(0, 40).join(';')); }
    if (!wrapped && pl.policy) {
      wrapped = true;
      const check = pl.policy.check;
      pl.policy.check = function (cost, yr) { const bad = check.call(this, cost, yr); checks.push({ year: yr, strikes: this.strikes, bad }); return bad; };
    }
  };
  const steps = n => { for (let i = 0; i < n; i++) step(); };

  // ---- the player's clicks, through the game's own button controllers
  const grant = prices => { for (const p of prices) { const r = game.resPool.get(p.name); if (r.value < p.val) r.value = p.val; } };
  const press = (C, m) => { const c = new C(game), model = c.fetchModel(m); return !!c.buyItem(model, { }).itemBought; };
  const bldArgs = n => { const meta = game.bld.get(n); return [meta.stages ? classes.ui.btn.StagingBldBtnController : classes.ui.btn.BuildingBtnModernController, { key: n, name: meta.label || n, building: n }]; };
  const click = x => {
    if (x.k === 'b') { grant(game.bld.getPrices(x.n)); return press(...bldArgs(x.n)); }
    const src = x.k === 't' ? game.science.get(x.n) : x.k === 'u' ? game.workshop.get(x.n) : game.science.getPolicy(x.n);
    grant(src.prices);
    if (x.k === 'p') { const c = new classes.ui.PolicyBtnController(game); return !!c.buyItem(c.fetchModel({ id: x.n }), { boughtByQueue: true }).itemBought; }
    return press(x.k === 't' ? ui.TechButtonController : ui.UpgradeButtonController, { id: x.n });
  };
  const sell = n => {
    const [C, m] = bldArgs(n), c = new C(game), model = c.fetchModel(m), before = game.bld.get(n).val;
    c.sell({}, model);
    return game.bld.get(n).val < before;
  };
  const got = x => x.k === 'b' ? game.bld.get(x.n).val >= x.ord : x.k === 't' ? game.science.get(x.n).researched : x.k === 'u' ? game.workshop.get(x.n).researched : false;
  const upcoming = () => ka.mem.plan.filter(x => x.c > 0 && !got(x)).slice(0, 100);
  const sellable = () => game.bld.buildingsData.filter(b => b.val > 3 && !['hut', 'logHouse', 'mansion', 'field'].includes(b.name)).sort((a, b) => b.val - a.val).map(b => b.name);
  const offPlan = () => {
    const up = new Set(upcoming().map(x => x.k + ':' + x.n)), out = [];
    for (const x of game.workshop.upgrades) if (x.unlocked && !x.researched && !up.has('u:' + x.name)) out.push({ k: 'u', n: x.name, p: x.prices });
    for (const x of game.science.techs) if (x.unlocked && !x.researched && !up.has('t:' + x.name)) out.push({ k: 't', n: x.name, p: x.prices });
    for (const x of game.bld.buildingsData) if (x.unlocked && !up.has('b:' + x.name)) out.push({ k: 'b', n: x.name, p: game.bld.getPrices(x.name) });
    const size = x => Math.max(...x.p.map(p => { const r = game.resPool.get(p.name), rate = game.getResourcePerTick(p.name, true) * 4000; return rate > 0 ? p.val / rate : 0; }));
    return out.sort((a, b) => size(b) - size(a));
  };
  // one click, then 5 cycles: what the script saw and what it asked the planner
  const after = act => {
    const r = st.requests, e = st.evaluations;
    const done = act(); const seen = [];
    for (let i = 0; i < 5; i++) { step(); if (pl.pending) seen.push(...pl.pending.bought); }
    return { done, requests: st.requests - r, evaluations: st.evaluations - e, delay: Math.max(0, ...seen.filter(b => !b.planned).map(b => b.delayYears)) };
  };
  // wait until no evaluation is due for a while, so a periodic check is not blamed on the click
  const quiet = () => { steps(210); while (pl.policy && pl.policy.due(year() + .1)) steps(5); };

  let failed = 0;
  const report = (name, ok, text) => { if (!ok) failed++; process.stdout.write(`${ok ? 'PASS' : 'FAIL'} ${name}: ${text}\n`); };

  for (let i = 0; i < 30; i++) step();
  report('cold start', st.requests === 1, `requests ${st.requests} adopted ${st.adopted}`);

  // A: a planned building, then a cheap one outside the plan
  quiet();
  const open = x => x.k === 'b' ? game.bld.get(x.n).unlocked : x.k === 't' ? game.science.get(x.n).unlocked : x.k === 'u' && game.workshop.get(x.n).unlocked;
  const planned = upcoming().find(open);
  let a = after(() => !!planned && click(planned));
  report('A planned purchase', a.done && !a.requests && !a.evaluations, `${planned && planned.k + ':' + planned.n} bought ${a.done}, requests +${a.requests} evaluations +${a.evaluations}`);
  quiet();
  const cheap = { k: 'b', n: 'field' };
  a = after(() => click(cheap));
  report('A cheap purchase', a.done && a.delay < .5 && !a.requests && !a.evaluations, `${cheap.n} delay ${a.delay.toFixed(2)}y, requests +${a.requests} evaluations +${a.evaluations}`);

  // B: a costly purchase outside the plan (the first one that really delays the plan by 0.5 year), then a sale
  let b = null, what = '', tries = 0;
  const tried = new Set();
  while (tries < 8) {
    quiet();
    const x = offPlan().find(o => !tried.has(o.k + o.n));
    if (!x) break;
    tried.add(x.k + x.n); tries++;
    const got = after(() => click(x));
    if (got.done && got.delay >= .5) { b = got; what = x.k + ':' + x.n; break; }
  }
  if (b) report('B costly purchase', b.evaluations === 1 && !b.requests, `${what} delay ${b.delay.toFixed(2)}y, requests +${b.requests} evaluations +${b.evaluations}`);
  else report('B costly purchase', false, `no off-plan purchase with delay >= 0.5y in ${tries} tries (not tested)`);
  quiet();
  const sold = sellable()[0];
  a = after(() => sell(sold));
  report('B sale', a.done && a.evaluations === 1 && !a.requests, `${sold} sold ${a.done}, requests +${a.requests} evaluations +${a.evaluations}`);

  // anti-oscillation: 25 game years with a click per year
  const from = requests.length, y0 = year(), c0 = checks.length;
  for (let i = 0; i < 25; i++) {
    if (i % 2) { const n = sellable()[i % 3]; if (n) sell(n); } else { const x = offPlan()[i % 5]; if (x) click(x); }
    steps(200);
  }
  const mine = requests.slice(from), gaps = requests.map((q, i) => (i && !q.c ? q.year - requests[i - 1].year : Infinity)), min = Math.min(...gaps);
  const flips = plans.filter((p, i) => i >= 2 && p === plans[i - 2] && p !== plans[i - 1]).length;
  const bad = checks.slice(c0).filter(c => c.strikes > 0).length;
  // every replan outside class C was asked for by a forecast that found the plan worse
  const unasked = requests.slice(1).filter(q => !q.c).length - checks.filter(c => c.bad).length;
  report('no oscillation', min >= 4.99 && !flips && unasked <= 0, `${(year() - y0).toFixed(0)}y, ${mine.length} replans (shortest gap ${isFinite(min) ? min.toFixed(1) + 'y' : '-'}), ${checks.length - c0} forecasts (${bad} worse), flip-backs ${flips}, unasked ${Math.max(0, unasked)}`);

  // C: time jump, then a policy that blocks a planned one
  quiet(); expectC = true;
  a = after(() => { game.calendar.year += 2; return true; });
  report('C time jump', a.requests === 1, `requests +${a.requests} in 5 cycles`);
  quiet();
  const pols = game.science.policies, free = p => p && !p.researched && !p.blocked;
  let pair = null;
  for (const p of pols) { const q = free(p) && (p.blocks || []).map(n => game.science.getPolicy(n)).find(free); if (q) { pair = [p, q]; break; } }
  if (pair) {
    const [p, q] = pair;
    p.unlocked = true; q.unlocked = true;   // test game only
    const setup = ka.adopt('p:' + q.name + ';' + ka.planText(), ka.snapshot());
    adopted = st.adopted;
    a = after(() => click({ k: 'p', n: p.name }));
    report('C blocking policy', setup && a.done && a.requests === 1, `${p.name} blocks planned ${q.name}: bought ${a.done}, requests +${a.requests} in 5 cycles`);
  } else report('C blocking policy', false, 'no free pair of blocking policies in this save (not tested)');

  report('deaths', game.deadKittens === 0, `${game.deadKittens}`);
  process.stdout.write(`clicks: ${failed ? 'FAIL (' + failed + ')' : 'PASS'}\n`, () => process.exit(failed ? 1 : 0));
})().catch(e => { process.stderr.write(e.stack + '\n'); process.exit(1); });
