// L5 helpers shared by the recorder (injected into the browser page) and the replayer (required in Node).
// "Actions" of a script cycle = everything it changed: resources, buildings, research, jobs, leader, races.
(function (root) {
  function rng(seed) { // mulberry32
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function capture(g) {
    const o = {};
    for (const r of g.resPool.resources) o['res:' + r.name] = r.value;
    for (const b of g.bld.buildingsData) { const x = g.bld.get(b.name); o['bld:' + b.name] = x.val || 0; o['on:' + b.name] = x.on || 0; }
    for (const t of g.science.techs) o['tech:' + t.name] = t.researched ? 1 : 0;
    for (const p of g.science.policies) o['policy:' + p.name] = p.researched ? 1 : 0;
    for (const u of g.workshop.upgrades) o['upg:' + u.name] = u.researched ? 1 : 0;
    for (const j of g.village.jobs) o['job:' + j.name] = j.value || 0;
    for (const r of g.diplomacy.races) { o['race:' + r.name] = r.unlocked ? 1 : 0; o['embassy:' + r.name] = r.embassyLevel || 0; }
    for (const u of g.religion.religionUpgrades) o['faith:' + u.name] = u.val || 0;
    for (const u of g.religion.zigguratUpgrades) o['zig:' + u.name] = u.val || 0;
    for (const p of g.space.programs) o['mission:' + p.name] = p.val || 0;
    for (const p of g.space.planets) for (const b of p.buildings) o['space:' + b.name] = b.val || 0;
    const l = g.village.leader;
    o.leader = l ? l.name + ' ' + l.surname : '';
    o.observe = g.calendar.observeRemainingTime > 0 ? 1 : 0;
    return o;
  }

  // derived values the script reads: not actions, but they must match for the load to be faithful
  function probe(g) {
    const o = {};
    for (const r of g.resPool.resources) { o['max:' + r.name] = r.maxValue || 0; o['rate:' + r.name] = g.getResourcePerTick(r.name, true) || 0; }
    o.kittens = g.village.getKittens(); o.maxKittens = g.village.maxKittens; o.happiness = g.village.happiness;
    o.freeKittens = g.village.getFreeKittens(); o.year = g.calendar.year; o.season = g.calendar.season; o.day = g.calendar.day;
    o.weather = String(g.calendar.weather);
    return o;
  }
  const target = ka => (ka.state.target ? ka.state.target.name : '');

  function delta(a, b) {
    const d = {};
    for (const k in b) if (a[k] !== b[k]) d[k] = typeof b[k] === 'number' && typeof a[k] === 'number' ? b[k] - a[k] : String(b[k]);
    return d;
  }

  // script state that survives between cycles (target/candidates are recomputed every cycle)
  function packState(state) {
    const seen = new WeakSet();
    return JSON.stringify(state, function (k, v) {
      if (this === state && (k === 'target' || k === 'goalCands' || k === 'm')) return undefined;
      if (typeof v === 'function') return undefined;
      if (typeof v === 'number' && !isFinite(v)) return { $num: String(v) };
      if (v && typeof v === 'object') { if (seen.has(v)) return undefined; seen.add(v); }
      return v;
    });
  }
  const unpackState = text => JSON.parse(text, (k, v) => (v && v.$num !== undefined ? Number(v.$num) : v));

  // memory the script keeps outside `state`: its forecast caches and the "moved recently" stamp on kittens
  const num = (k, v) => (typeof v === 'number' && !isFinite(v) ? { $num: String(v) } : v);
  const packMem = (g, ka) => JSON.stringify({ caches: ka.mem.caches, moved: g.village.sim.kittens.map(k => k.__kgaMoved || 0) }, num);
  function loadMem(g, ka, text) {
    const m = unpackState(text);
    for (const name in ka.mem.caches) { const c = ka.mem.caches[name]; for (const k in c) delete c[k]; Object.assign(c, m.caches[name]); }
    g.village.sim.kittens.forEach((k, i) => { if (m.moved[i]) k.__kgaMoved = m.moved[i]; else delete k.__kgaMoved; });
  }

  // the script exposes its private memory itself (kgAuto.mem); nothing to patch
  const patchScript = src => src;

  // one recorded script cycle: the state before it and what it did (browser side)
  function record(seed) {
    const g = root.gamePage, ka = root.kgAuto;
    const own = g.save; delete g.save; g.save();
    const save = root.localStorage.getItem('com.nuclearunicorn.kittengame.savedata');
    g.save = own;
    const rec = { seed, save, mem: packMem(g, ka), ticks: g.ticks, observeTime: g.calendar.observeRemainingTime, state: packState(ka.state),
      lastPlanAt: ka.mem.lastPlanAt, settings: JSON.stringify(ka.settings), before: capture(g), probe: probe(g) };
    const prev = Math.random; Math.random = rng(seed);
    try { ka.cycle(); } finally { Math.random = prev; }
    rec.did = delta(rec.before, capture(g)); rec.target = target(ka);
    return rec;
  }

  // Node only: values the running game derives each tick, not in the save (call after load)
  function settleLoad(game) {
    for (let i = 0; i < 2; i++) {
      game.calculateAllEffects();
      game.village.maxKittens = Math.floor(game.getEffect('maxKittens'));
      game.village.sim.maxKittens = game.village.calculateSimMaxKittens();
      game.updateCaches(); game.village.updateHappines(); game.village.updateResourceProduction(); game.updateCaches();
      game.resPool.updateMaxValueAll();
      game.resPool.get('kittens').maxValue = game.village.sim.maxKittens; // set by game.tick
    }
  }
  // Node only: the single DOM element the script acts on, the "Gather catnip" button
  function installDom(game) {
    const gather = { textContent: 'Gather catnip', click: () => game.bld.gatherCatnip() };
    const doc = root.document;
    root.document = new Proxy(function () {}, { get: (t, k) => (k === 'querySelectorAll' ? () => [gather] : doc[k]) });
  }

  const api = { settleLoad, installDom, rng, capture, probe, target, delta, packState, unpackState, packMem, loadMem, patchScript, record };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.__l5 = api;
})(typeof window !== 'undefined' ? window : global);
