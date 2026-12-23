// Integrator (docs/plans/native-sim-p3.md): same result as n x game.tick(), much faster.
// slow() = one tick with the game's own functions, in the game's order (P3b).
// runFast() = flat per-tick kernel (resources with caps, smelter, cap hack) for segments where nothing else
// changes, plus a light refresh of only what drifts (skill buckets, pollution). P3c-2a: not yet L2-exact.
function createIntegrator(game, opts) {
  const maxGap = (opts && opts.maxGap) || 20;
  const resPool = game.resPool, village = game.village, sim = village.sim, bld = game.bld, cal = game.calendar;
  const stats = { ticks: 0, refreshes: 0, realTicks: 0 };
  let fresh = true;                 // caches changed: next resPool step must be the game's own (caps, energy)
  let xpTicks = 0;                  // skill XP owed to the kittens
  let lastRefresh = -Infinity, lastSig = null;
  let convSum = 0, convCount = 0;   // converter efficiency in the last tick

  const origCaches = game.updateCaches, origAmt = resPool.getAmtDependsOnStock;
  game.updateCaches = function () { origCaches.apply(this, arguments); fresh = true; stats.refreshes++; };
  resPool.getAmtDependsOnStock = function (from, amt) {
    const r = origAmt.call(this, from, amt); convSum += r; convCount++; return r;
  };

  // Skills, job limits and happiness, as village.update would have left them.
  function settle() {
    if (xpTicks > 0) { sim.update(0, xpTicks); xpTicks = 0; }
    for (const job of village.jobs) {
      const limit = village.getJobLimit(job.name);
      if (job.value > limit) sim.removeJob(job.name, job.value - limit);
    }
    if (village.getFreeKittens() < 0) village.clearJobs(true);
    village.updateHappines();
    game.workshop.fastforward(0);   // workshop caps from crafted resources
    for (const b of bld.buildingsData) {
      if (!b.unlocked) { if (bld.isUnlocked(b)) b.unlocked = true; }
      else if (!bld.isUnlockable(b)) b.unlocked = false;
    }
  }

  function signature() {
    let on = 0, bits = '', word = 0, i = 0;
    for (const b of bld.buildingsData) if (b.on) on += b.on;
    for (const r of resPool.resources) {   // a luxury running out changes happiness
      if (r.value > 0) word |= 1 << i;
      if (++i === 30) { bits += word + ','; word = 0; i = 0; }
    }
    return [village.getKittens(), game.deadKittens, cal.season, cal.year, cal.festivalDays > 0, cal.weather,
      Math.floor(resPool.get('compedium').value * 10), Math.floor(resPool.get('manuscript').value),
      resPool.get('tanker').value, convSum, convCount, bld.get('steamworks').jammed, on,
      bld.getPollutionLevel(), bits + word].join();
  }

  // The calendar's daily "policy hack" (upgrade authocracy) refreshes every cache once per game day;
  // skip that refresh under the same rule as the periodic one. Other upgrades always refresh.
  const origUpgrade = game.upgrade;
  game.upgrade = function (list) {
    const daily = list && list.policies && list.policies.length === 1 && list.policies[0] === 'authocracy';
    if (!daily || signature() !== lastSig || game.ticks - lastRefresh >= maxGap) return origUpgrade.apply(this, arguments);
    const wrapped = this.updateCaches;
    this.updateCaches = () => {};
    try { return origUpgrade.apply(this, arguments); } finally { this.updateCaches = wrapped; }
  };

  const handlers = game.timer.handlers;
  const production = handlers[0], caches = handlers[1];
  if (production.frequency !== 10 || caches.frequency !== 5) throw new Error('timer handlers moved');
  const origProduction = production.handler, origRefresh = caches.handler;
  production.handler = () => { settle(); origProduction(); };
  caches.handler = () => {
    const sig = signature();
    if (sig === lastSig && game.ticks - lastRefresh < maxGap) return;
    settle();
    origRefresh();
    lastSig = sig; lastRefresh = game.ticks;
  };

  // Timers that only feed the UI/achievements: once per season and at the end of run().
  const rare = handlers.filter(h => h.frequency === 25 || h.frequency === 50).map(h => [h, h.handler]);
  const queue = handlers.filter(h => h !== production && h.frequency === 10).map(h => [h, h.handler]);
  if (rare.length !== 3 || queue.length !== 1) throw new Error('timer handlers moved');
  for (const [h] of rare) h.handler = () => {};
  queue[0][0].handler = () => { if (game.time.queue.queueItems.length) queue[0][1](); };
  function flushRare() { for (const [, f] of rare) f(); }

  function resStep() {
    if (fresh) { fresh = false; resPool.update(); return; }
    for (const res of resPool.resources) {
      if (res.name === 'sorrow') continue;
      if (!res.unlocked && res.value > 0) res.unlocked = true;
      else if (res.unlocked && res.value === 0 && (res.name === 'zebras' || res.name === 'paragon' || res.name === 'elderBox')) res.unlocked = false;
      if (res.calculatePerTick && res.perTickCached) resPool.addRes(res, res.perTickCached);
    }
  }

  function villageStep() {
    const kpt = village.calculateKittensPerTick();
    sim.maxKittens = village.calculateSimMaxKittens();
    const resDiff = resPool.get('catnip').value + game.getResourcePerTick('catnip', true);
    const n = sim.getKittens();
    if (n > 0 && (resDiff < 0 || game.challenges.isActive('winterIsComing') && n > sim.maxKittens && cal.weather === 'cold')) {
      if (xpTicks > 0) { sim.update(0, xpTicks); xpTicks = 0; }
      village.update();             // starvation: the game's own path
      stats.realTicks++;
      return;
    }
    if (sim.kittens.length < sim.maxKittens) {
      sim.nextKittenProgress += kpt;
      if (sim.nextKittenProgress >= 1) {
        const add = Math.floor(sim.nextKittenProgress);
        sim.nextKittenProgress -= add;
        for (let i = 0; i < add && sim.kittens.length < sim.maxKittens; i++) sim.addKitten();
        if (sim.kittens.length >= sim.maxKittens) sim.nextKittenProgress = 0;
      }
    }
    const k = sim.kittens.length, freq = k > 100 ? 5 : 1;   // sim.update's own frequency rule
    if (game.ticks % freq === 0) xpTicks += freq;
    village.actionAmbassadors(1);
    village.map.update();
  }

  // Season/year change: onNewSeason/onNewYear refresh every cache 2-10x in a row; once at the end is enough.
  function seasonTick() {
    const wrapped = game.updateCaches, season = cal.season;
    let wanted = 0;
    game.updateCaches = () => { wanted++; };
    try { cal.tick(); } finally { game.updateCaches = wrapped; if (wanted) game.updateCaches(); }
    if (cal.season !== season) flushRare();
  }

  function tick() {
    convSum = 0; convCount = 0;
    resStep();
    for (const b of bld.buildingsData) {
      if (b.action && (b.on > 0 || b.name === 'biolab' || b.name === 'aiCore')) {
        const amt = b.action(b, game);
        if (amt !== undefined) b.lackResConvert = amt !== 1 && b.on !== 0;
      }
    }
    bld.calculatePollutionEffects();
    village.maxKittens = Math.floor(game.getEffect('maxKittens'));
    villageStep();
    if (game.workshop.crafts.some(c => c.value > 0)) game.workshop.craftByEngineers(1);
    game.diplomacy.update();
    game.religion.update();
    game.space.update();
    game.challenges.update();
    resPool.resConsHackForResTable();
    bld.cathPollution = Math.max(bld.cathPollution + bld.cathPollutionPerTick, 0);
    const kittens = resPool.get('kittens');
    kittens.value = village.getKittens(); kittens.maxValue = sim.maxKittens;
    game.timer.update();
    game.time.update();
    // season change refreshes caches inside calendar.tick: happiness must be current
    if (cal.day + 0.15 >= cal.daysPerSeason) { settle(); seasonTick(); } else cal.tick();
    game.ticks++;
    stats.ticks++;
  }


  // ---------- flat kernel ----------
  const TH = [100, 500, 1200, 2500, 5000, 9000];
  Object.assign(stats, { slow: 0, light: 0, why: {}, kt: 0 });
  let K = null;              // compiled segment; null = must recompile
  let needProd = false;      // a skill bucket was crossed: refresh production+rates at the next handler
  const RES = resPool.resources, catnip = resPool.get('catnip'), kittensRes = resPool.get('kittens');
  const karma = resPool.get('karma'), sorrow = resPool.get('sorrow');
  // converters the kernel handles: their action() only takes stock and sets effects that stay put while stocks last
  const FLAT = new Set(['smelter', 'calciner', 'mint', 'magneto', 'reactor']);
  // one action() pass that records the consumption instead of taking it; null = it would switch something off
  function trace(add) {
    const use = [], guard = [], take = resPool.getAmtDependsOnStock;
    resPool.getAmtDependsOnStock = (from, amt) => {
      for (const f of from) if (f.amt * amt > 0) use.push([add(resPool.get(f.res)), f.amt * amt]);
      return amt ? 1 : 0;
    };
    try {
      for (const b of bld.buildingsData) {
        if (!b.action || !(b.on > 0) || !FLAT.has(b.name)) continue;
        const low = b.name === 'magneto' ? ['oil', 'oilPerTick'] : b.name === 'reactor' ? ['uranium', 'uraniumPerTick'] : null;
        if (low) {
          const r = resPool.get(low[0]), min = -b.effects[low[1]];
          if (!(r.value > 2 * min)) return null;
          guard.push([add(r), min]);
        }
        const amt = b.action(b, game);
        if (amt !== undefined) b.lackResConvert = false;
      }
    } finally { resPool.getAmtDependsOnStock = take; }
    return { use, guard };
  }
  function unlockYear() { // diplomacy.update does nothing before this year while no race is known
    const perk = n => game.prestige.getPerk(n).researched;
    return perk('navigationDiplomacy') && resPool.get('ship').value > 0 ? 0 : perk('diplomacy') ? 1 : game.karmaKittens > 0 ? 5 : 20;
  }
  function simple() {
    for (const b of bld.buildingsData) if (b.action && b.on > 0 && !FLAT.has(b.name) && b.name !== 'amphitheatre' && b.name !== 'biolab') return 'bld ' + b.name;
    for (const p of game.space.planets) for (const b of p.buildings) if (b.action && b.val > 0) return 'space';
    if (game.workshop.crafts.some(c => c.value > 0)) return 'crafts';
    if (cal.day < 0 || game.time.isAccelerated || game.challenges.challenges.some(c => c.active && c.name !== 'ironWill')) return 'mode';
    if (game.village.map.currentBiome) return 'explore';
    if (!game.diplomacy.hasUnlockedRaces() && cal.year >= unlockYear()) return 'dipl';
    return '';
  }
  function xpRate() { // same as sim.update's skillXP for one tick
    const hg = sim.kittens.length <= sim.maxKittens ? 1 / (1 + game.getLimitedDR(game.getEffect('maxKittensRatio'), 1)) : 1;
    return (game.workshop.get('internet').researched ? Math.max(sim.getKittens() * hg / 10000, 0.01) : 0.01) + game.getEffect('skillXP');
  }
  function flushXp() { if (xpTicks > 0) { sim.update(0, xpTicks); xpTicks = 0; } }
  function nextSkill() { // ticks of XP until some working kitten enters the next skill bucket
    flushXp();
    const r = xpRate(); let m = Infinity;
    for (const k of sim.kittens) if (k.job) { const s = k.skills[k.job] || 0; for (const t of TH) if (s < t) { m = Math.min(m, (t - s) / r); break; } }
    return m;
  }
  function compile() {
    const why = simple(); if (why) { stats.why[why] = (stats.why[why] || 0) + 1; return { bad: true }; }
    const act = [], idx = new Map();
    const add = r => { if (!idx.has(r)) { idx.set(r, act.length); act.push(r); } return idx.get(r); };
    for (const r of RES) if (r.name !== 'sorrow' && r.calculatePerTick && r.perTickCached && !(r.value === 0 && r.perTickCached < 0)) {
      if (r.name === 'karma' || r.name === 'void') return { bad: true };
      add(r);
    }
    const tr = trace(add);
    if (!tr) return { bad: true };
    const hack = [];
    for (const r of RES) if (r.maxValue) { const c = game.getResourcePerTickConvertion(r.name); if (c < 0 && r.perTickCached + c > 0) hack.push([add(r), c]); }
    const n = act.length, v = new Float64Array(n), p = new Float64Array(n), cap = new Float64Array(n);
    act.forEach((r, i) => { p[i] = r.calculatePerTick ? r.perTickCached || 0 : 0; cap[i] = r.maxValue || Number.MAX_VALUE; });
    const cons = new Float64Array(n);
    for (const [i, c] of tr.use) cons[i] += c;
    return { act, n, v, p, cap, cons, use: tr.use, guard: tr.guard, hack, cat: idx.get(catnip), catCon: catnip.perTickCached + game.getResourcePerTickConvertion('catnip'),
      kpt: village.calculateKittensPerTick(), skill: nextSkill(), xp0: 0, dep: bld.pollutionEffects.catnipPollutionRatio, hap: bld.pollutionEffects.pollutionHappines };
  }
  // up to n production ticks (resources + converters + cap hack); returns ticks done, stops BEFORE a tick needing the game's own path
  function fast(k, n) {
    const { v, p, cap, cons, use, guard, hack, act } = k, N = k.n, nc = use.length, nh = hack.length;
    for (let i = 0; i < N; i++) v[i] = act[i].value;
    // how many ticks are safe from zero crossings
    let safe = n;
    for (let i = 0; i < N; i++) {
      const d = p[i] - cons[i];
      if (v[i] < 2 * cons[i]) return 0;
      if (v[i] === 0) { if (d !== 0) return 0; continue; }
      if (d < 0) safe = Math.min(safe, Math.floor(v[i] / -d) - 2);
    }
    for (const [i, min] of guard) {
      const d = p[i] - cons[i];
      if (!(v[i] > 2 * min)) return 0;
      if (d < 0) safe = Math.min(safe, Math.floor((v[i] - min) / -d) - 2);
    }
    if (safe <= 0) return 0;
    for (let t = 0; t < safe; t++) {
      for (let i = 0; i < N; i++) { const a = v[i], b = a + p[i], c = cap[i]; v[i] = b <= c ? b : (a > c ? (b < a ? b : a) : c); }
      for (let j = 0; j < nc; j++) v[use[j][0]] -= use[j][1];
      for (let j = 0; j < nh; j++) { const i = hack[j][0]; if (cap[i] + hack[j][1] <= v[i]) v[i] -= hack[j][1]; }
    }
    for (let i = 0; i < N; i++) act[i].value = v[i];
    return safe;
  }
  const authocracy = game.science.getPolicy('authocracy');
  // random events: a resource appearing from zero, or an upgrade (alicorn), needs a full refresh
  let eventDirty = false;
  const origEvent = resPool.addResEvent;
  resPool.addResEvent = function (name) {
    const r = resPool.get(name), zero = !r.value;
    const gain = origEvent.apply(this, arguments);
    if (zero && r.value) eventDirty = true;
    return gain;
  };
  function dayTick() { // calendar.tick at a day change, season/year excluded
    const w = game.updateCaches, u = game.upgrade;
    // no refresh either way; the daily authocracy recompute only matters once that policy is researched
    game.updateCaches = () => {};
    game.upgrade = function (list) {
      const daily = list.policies && list.policies.length === 1 && list.policies[0] === 'authocracy';
      if (daily && !authocracy.researched) return;
      if (!daily) eventDirty = true;
      return origUpgrade.apply(this, arguments);
    };
    try { cal.onNewDay(); } finally { game.updateCaches = w; game.upgrade = u; }
  }
  const prodT = game.timer.handlers[0], cacheT = game.timer.handlers[1];
  function runFast(n) {
    let left = n;
    while (left > 0) {
      if (fresh || !K) {
        if (fresh) { slow(); left--; if (left <= 0 || fresh) continue; }
        K = compile();
      }
      if (K.bad) { slow(); left--; continue; }
      // ticks until the next thing that the kernel does not do itself
      const phase = cacheT.phase;                              // handler fires in the phase-th tick from now
      const dayLeft = Math.round((Math.floor(cal.day) + 1 - cal.day) * 10);
      let m = Math.min(left, phase, dayLeft);
      if (Math.floor(cal.day) + 1 >= cal.daysPerSeason && dayLeft === m) m--;      // season change: slow tick
      if (sim.kittens.length < sim.maxKittens) m = Math.min(m, Math.floor((1 - sim.nextKittenProgress) / K.kpt) - 1);
      if (K.catCon < 0) m = Math.min(m, Math.floor(catnip.value / -K.catCon) - 2);
      if (cal.observeRemainingTime > 0) m = Math.min(m, cal.observeRemainingTime - 1);   // timeout: slow tick
      const done = m > 0 ? fast(K, m) : 0;
      if (!done) { slow(); left--; continue; }
      stats.kt += done;
      // the rest of those ticks, in bulk
      const len = sim.kittens.length;
      if (len < sim.maxKittens) sim.nextKittenProgress += K.kpt * done;
      if (len > 100) { for (let i = 0; i < done; i++) if ((game.ticks + i) % 5 === 0) xpTicks += 5; } else xpTicks += done;
      for (let i = 0; i < done; i++) bld.cathPollution = Math.max(bld.cathPollution + bld.cathPollutionPerTick, 0);
      for (const h of game.timer.handlers) h.phase -= done;
      cal.day = Math.round((cal.day + done * 0.1) * 100) / 100;
      stats.ticks += done; left -= done;
      if (cal.observeRemainingTime > 0) cal.observeRemainingTime -= done;
      mapRegen(done);
      // timers (they fire inside the last tick, before calendar)
      if (cacheT.phase <= 0) {
        cacheT.phase = 5;
        const prod = prodT.phase <= 0;
        for (const h of game.timer.handlers) if (h !== cacheT && h.phase <= 0) { h.phase = h.frequency; if (h !== prodT) h.handler(); }
       
        light(prod);
       
      }
      if (dayLeft === done) {   // random events: a new luxury or an ended festival needs a full refresh
        const f = cal.festivalDays > 0;
        eventDirty = false;
        dayTick();
        if (f !== cal.festivalDays > 0 || eventDirty) { dirty = FULL; K = null; }
      }
      game.ticks += done;
    }
  }
  // village.map.update's regeneration while nobody explores (fauna spawns only on slow ticks)
  function mapRegen(n) {
    const map = village.map, maxE = map.getMaxEnergy(), maxHp = map.getMaxHP();
    map.energy = Math.min(map.energy + 0.5 * n, maxE);
    map.squad.hp = Math.min(map.squad.hp + 0.2 * n, maxHp);
  }
  const SEASON = 1, FULL = 2;
  let dirty = FULL;
  // cache refresh without recomputing effects: they only change through slow() paths (signature)
  function light(prod) {
    if (dirty) {
      if (!prod) {                    // the next production handler refreshes everything once
        if (acted) { acted = false; settle(); origRefresh(); lastRefresh = game.ticks; K = null; }
        return;
      }
      acted = false;
      settle(); origProduction();
      if (dirty === SEASON) game.updateResources(); else origRefresh();   // the season change already refreshed
      lastSig = signature(); lastRefresh = game.ticks;
      dirty = false; K = null; return;
    }
    bld.calculatePollutionEffects();
    const pe = bld.pollutionEffects;
    if (prod) {
      if (K.skill < Infinity && xpTicks >= K.skill - 1e-6 || Math.abs(pe.pollutionHappines - K.hap) > 1e-9) {
        settle(); village.updateResourceProduction(); bld.cacheCathPollutionPerTick(); game.updateResources();
        stats.light++; K = null; return;
      }
    }
    bld.cacheCathPollutionPerTick();
    if (Math.abs(pe.catnipPollutionRatio - K.dep) > 1e-5) {   // smaller drift waits for the next refresh
      K.dep = pe.catnipPollutionRatio;
      catnip.perTickCached = game.fixFloatPointNumber(game.calcResourcePerTick('catnip'));
      if (K.cat === undefined) K = null; else { K.p[K.cat] = catnip.perTickCached; K.catCon = catnip.perTickCached + game.getResourcePerTickConvertion('catnip'); }
    }
  }
  function slow() {
    const s0 = signature(), season = cal.season, year = cal.year;
    tick(); stats.slow++;
    if (signature() !== s0) dirty = cal.season !== season && cal.year === year && dirty !== FULL ? SEASON : FULL;
    K = null;
  }

  // Player actions (craft, trade, hunt, praise, explore...) between run() calls move stocks: the game refreshes
  // every cache within 5 ticks, so do the same.
  const left0 = new Float64Array(RES.length);
  let faith0 = NaN, acted = false;
  // actions that move no stock: jobs, leader, building on/off, engineers
  function setup() {
    let s = village.leader ? village.leader.name + village.leader.surname + village.leader.trait.name : '';
    for (const j of village.jobs) s += ',' + j.value;
    for (const b of bld.buildingsData) s += ',' + b.val + ':' + b.on;
    for (const c of game.workshop.crafts) s += ',' + c.value;
    return s;
  }
  let setup0 = '';
  function remember() { for (let i = 0; i < RES.length; i++) left0[i] = RES[i].value; faith0 = game.religion.faith; setup0 = setup(); }
  function detectActions() {
    if (Number.isNaN(faith0)) return;
    let moved = game.religion.faith !== faith0 || setup() !== setup0;
    for (let i = 0; !moved && i < RES.length; i++) moved = RES[i].value !== left0[i];
    if (moved) { acted = true; dirty = FULL; lastSig = null; K = null; }
  }

  return {
    stats,
    run(n) {
      detectActions();
      runFast(n); if (xpTicks > 0) K = null;
      if (xpTicks > 0) { sim.update(0, xpTicks); xpTicks = 0; }
      village.updateHappines();   // village.update does it every tick; callers read it between runs
      flushRare();
      remember();
    },
    dispose() {
      game.updateCaches = origCaches; resPool.getAmtDependsOnStock = origAmt; resPool.addResEvent = origEvent; game.upgrade = origUpgrade;
      production.handler = origProduction; caches.handler = origRefresh;
      for (const [h, f] of rare.concat(queue)) h.handler = f;
    },
  };
}

module.exports = { createIntegrator };
