// L1 probe: a function EXPRESSION run identically in Node (l1.js) and Chromium (l1.py).
// (function(game, save){...}) loads `save` (localStorage string, null = fresh game) and returns prices, effects,
// caps, perTick, converters and every field meta.json excludes (calculateEffects effects, job modifiers, ...).
(function (game, save) {
  const KEY = 'com.nuclearunicorn.kittengame.savedata';
  game.time.calculateRedshift = function () {};          // offline progress depends on the wall clock
  const store = window.LCstorage;
  if (save) { store[KEY] = save; if (game.load() === false) throw new Error('save failed to load'); }
  else { game.resetState(); game.calculateAllEffects(); }
  // Staged buildings keep a copy of their meta (BuildingMeta._metaCache); load()/resetState() on an already used game
  // leaves it stale (old val -> base price). Drop it. Any core code that reloads saves must do the same.
  for (const b of game.bld.buildingsData) game.bld.getBuildingExt(b.name)._metaCache = null;
  for (let i = 0; i < 2; i++) { game.village.updateHappines(); game.village.updateResourceProduction(); game.updateCaches(); }

  const num = v => (typeof v === 'number' && !isFinite(v)) ? String(v) : v;
  const plain = (v, d) => {
    if (typeof v === 'function') return undefined;
    if (v === null || typeof v !== 'object') return num(v);
    if (d > 4 || v === game || v.nodeType) return undefined;
    if (Array.isArray(v)) return v.map(e => plain(e, d + 1));
    const r = {}; for (const k of Object.keys(v).sort()) { const x = plain(v[k], d + 1); if (x !== undefined) r[k] = x; } return r;
  };
  const tryv = f => { try { return plain(f(), 0); } catch (e) { return 'ERR ' + String(e.message).slice(0, 80); } };
  const prices = a => (a || []).map(p => ({ name: p.name, val: num(p.val) }));
  const out = { res: {}, meta: {}, jobs: {}, bld: {}, tech: {}, upg: {}, policy: {}, craft: {}, other: {}, eff: {}, misc: {} };
  const keys = new Set(Object.keys(game.globalEffectsCached));

  for (const r of game.resPool.resources) {
    out.res[r.name] = { value: num(r.value), max: num(r.maxValue), unlocked: !!r.unlocked,
      perTick: tryv(() => game.calcResourcePerTick(r.name)), perTickConv: tryv(() => game.getResourcePerTick(r.name, true)),
      conv: tryv(() => game.getResourcePerTickConvertion(r.name)), craftRatio: tryv(() => game.getResCraftRatio(r.name)) };
  }

  const FIELDS = ['val', 'on', 'stage', 'unlocked', 'researched', 'effects', 'effectsCalculated', 'togglable', 'shortTitle', 'terraformingMaxKittensRatio'];
  for (const m of ['bld', 'workshop', 'science', 'religion', 'space', 'time', 'prestige', 'challenges', 'void']) {
    for (const sec of ((game[m] && game[m].meta) || [])) {
      for (const it of (sec.meta || [])) {
        const e = {};
        for (const f of FIELDS) if (it[f] !== undefined) e[f] = plain(it[f], 0);
        if (it.stages) e.stages = it.stages.map(s => plain({ effects: s.effects, unlocked: s.stageUnlocked, togglable: s.togglable }, 0));
        out.meta[m + '.' + it.name] = e;
        for (const o of [it, ...(it.stages || [])]) for (const k of Object.keys(o.effects || {})) keys.add(k);
      }
    }
  }
  for (const k of [...keys].sort()) out.eff[k] = tryv(() => game.getEffect(k));

  for (const j of game.village.jobs) {
    out.jobs[j.name] = { value: j.value, unlocked: !!j.unlocked, modifiers: plain(j.modifiers, 0) };
  }

  for (const b of game.bld.buildingsData) out.bld[b.name] = [0, 1, 5].map(k => tryv(() => prices(game.bld.getPrices(b.name, k))));
  for (const t of game.science.techs) out.tech[t.name] = tryv(() => prices(game.science.getPrices(t)));
  for (const u of game.workshop.upgrades) out.upg[u.name] = tryv(() => prices(game.village.getEffectLeader('scientist', u.prices.map(p => Object.assign({}, p)))));
  for (const p of game.science.policies) out.policy[p.name] = tryv(() => prices(p.prices.map(q => ({ name: q.name, val: q.val * Math.pow(1.25, game.getEffect('policyFakeBought')) }))));
  for (const c of game.workshop.crafts) out.craft[c.name] = tryv(() => ({ prices: prices(game.workshop.getCraftPrice ? game.workshop.getCraftPrice(c) : c.prices), unlocked: !!c.unlocked }));

  // Stackable things priced by UI controllers (space, religion, chronoforge, void, embassies).
  const ctl = (path, items, prefix) => {
    const C = path.split('.').reduce((o, k) => o && o[k], window);
    for (const it of items) out.other[prefix + '.' + it.name] = tryv(() => { const c = new C(game); return prices(c.getPrices(c.initModel({ id: it.name, planet: it.planet }))); });
  };
  const ui = 'com.nuclearunicorn.game.ui.';
  ctl(ui + 'SpaceProgramBtnController', game.space.programs, 'program');
  ctl('classes.ui.space.PlanetBuildingBtnController', [].concat(...game.space.planets.map(p => p.buildings)), 'planet');
  ctl(ui + 'ZigguratBtnController', game.religion.zigguratUpgrades, 'zig');
  ctl(ui + 'ReligionBtnController', game.religion.religionUpgrades, 'rel');
  ctl('classes.ui.TranscendenceBtnController', game.religion.transcendenceUpgrades, 'trans');
  ctl('classes.ui.time.ChronoforgeBtnController', game.time.chronoforgeUpgrades, 'cf');
  ctl('classes.ui.time.VoidSpaceBtnController', game.time.voidspaceUpgrades, 'vs');

  out.misc = { maxKittens: game.village.maxKittens, kittens: game.village.getKittens(), happiness: num(game.village.happiness),
    year: game.calendar.year, season: game.calendar.season, day: num(game.calendar.day), weather: game.calendar.weather };
  return out;
})
