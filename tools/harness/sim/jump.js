// Fast simulator (docs/SIMULATOR_PLAN.md, Phase 0 + §8 day batching). Sim-only: injected by `kg.py --sim`, never by the real game.
// window.__kgJump(N, observe) advances the game N ticks with ONE model update instead of N:
//  - per-tick resource adds (production and converter consumption, both go through resPool.addResPerTick) are scaled xN;
//  - kitten arrival/skills: village.sim.update(kpt, times) gets times xN (same path as the game's own fastforward);
//  - game timer handlers (caches, job production...) advance their phase by N and fire at most once;
//    network handlers (server refresh, b-coin, heartbeat, update check: frequency >= 1 game minute) are skipped;
//  - calendar.tick() runs N times (days, seasons, festivals, observe windows stay exact); game.ticks += N.
//  - §8: onNewDay's daily `game.upgrade({policies:["authocracy"]})` (2x updateCaches) is skipped inside the day loop;
//    the authocracy policy is recomputed once per jump instead. Season/year upgrade calls stay real.
//  - observe=true (script's observe module on): an astro window opened inside the jump is observed at once.
// Exact fallback: if catnip could run out inside the jump (or N <= 1), it runs N real game.tick() calls instead,
// so starvation stays on the game's own path.
// Phase 2 (§3 step 2): variable jump size. N = min(maxN, ticks to season end, festival end, catnip to 0,
// next kitten), floored at `floor` ticks (today's script cadence) except when catnip runs out sooner.
window.__kgJumpN = (maxN, floor) => {
  const g = window.gamePage, cal = g.calendar, rp = g.resPool;
  const st = window.__kgJumpStats || (window.__kgJumpStats = { jumps: 0, realTicks: 0, observed: 0 });
  const caps = st.caps || (st.caps = { max: 0, season: 0, festival: 0, catnip: 0, kitten: 0 });
  const perDay = cal.ticksPerDay;
  let n = maxN, why = 'max';
  const cap = (t, w) => { t = Math.ceil(t); if (t < n) { n = t; why = w; } };
  cap((cal.daysPerSeason - cal.day) * perDay, 'season');
  if (cal.festivalDays > 0) cap(cal.festivalDays * perDay, 'festival');
  const v = g.village, sim = v.sim;
  if (sim.getKittens() < sim.maxKittens) {
    const kpt = v.calculateKittensPerTick();
    if (kpt > 0) cap((1 - sim.nextKittenProgress) / kpt, 'kitten');
  }
  n = Math.max(Math.min(floor, maxN), n);
  const cpt = g.getResourcePerTick('catnip', true);
  if (cpt < 0) { const t = Math.floor(rp.get('catnip').value / -cpt); if (t < n) { n = Math.max(1, t); why = 'catnip'; } }
  caps[why]++;
  return n;
};
window.__kgJump = (N, observe) => {
  const g = window.gamePage, rp = g.resPool, cal = g.calendar;
  const st = window.__kgJumpStats || (window.__kgJumpStats = { jumps: 0, realTicks: 0, observed: 0 });
  const cat = rp.get('catnip');
  const cpt = g.getResourcePerTick('catnip', true);
  if (N <= 1 || (cpt < 0 && cat.value + cpt * N * 2 <= 0)) {
    for (let i = 0; i < N; i++) g.tick();
    st.realTicks += N;
    return N;
  }
  // Prime once: after a load, job production is only filled by its 10-tick timer, so the first
  // (big) jump would otherwise run with no job output (simdiff y300 N=100: wood/minerals/catpower -1..2%).
  if (!st.primed) { g.village.updateResourceProduction(); g.updateCaches(); st.primed = true; }
  const auth = g.science.getPolicy('authocracy');
  if (auth) auth.calculateEffects(auth, g);
  const netMin = g.ticksPerSecond * 60;
  const origAdd = rp.addResPerTick, sim = g.village.sim, origSim = sim.update, timer = g.timer, origTimer = timer.update;
  rp.addResPerTick = function (name, v) { return origAdd.call(this, name, v * N); };
  sim.update = function (kpt, times) { return origSim.call(this, kpt, (times || 1) * N); };
  timer.update = function () {
    for (const h of this.handlers) {
      h.phase -= N;
      if (h.phase <= 0) { h.phase = h.frequency; if (h.frequency < netMin) h.handler(); }
    }
  };
  try {
    timer.updateScheduledEvents();
    g.update();
  } finally {
    rp.addResPerTick = origAdd; sim.update = origSim; timer.update = origTimer;
  }
  const origUpgrade = g.upgrade;
  g.upgrade = function (list) {
    const p = list && list.policies;
    if (p && p.length === 1 && p[0] === 'authocracy' && Object.keys(list).length === 1) return;
    return origUpgrade.call(this, list);
  };
  try {
    for (let i = 0; i < N; i++) {
      cal.tick();
      if (observe && cal.observeRemainingTime > 0) { cal.observeHandler(); st.observed++; }
    }
  } finally {
    g.upgrade = origUpgrade;
  }
  g.ticks += N;
  st.jumps++;
  st.simTicks = (st.simTicks || 0) + N;
  return N;
};
