// Kittens Auto v2 — Phase 1: reading, food and early game (docs/ARCHITECTURE.md; contract in GAME_KNOWLEDGE part C).
// planejar() only reads and returns actions; agir() is the only code that touches the game.
(function () {
  'use strict';

  const VERSION = '0.1.0';
  if (window.__kgAutoLoaded) return;
  window.__kgAutoLoaded = VERSION;

  const STORAGE_KEY = 'kgAuto.settings.v2';
  const DEFAULTS = {
    enabled: false, intervalMs: 4000, modules: { observe: false },
    params: {   // ARCHITECTURE section 6; those for goals, storage and ships are only read from Phase 2 on
      foodReserve: 0.10, farmerMax: 0.50, jobDwell: 200, jobDeadband: 0.08, scienceFloor: 0.12, faithShare: 0.05,
      growthW: 1, prodW: 1, enablerW: 1, cultureW: 1, luxW: 1, noJobPrice: 1, minGain: 1.15, switchMargin: 0.15,
      sideDelay: 0.03, storageShare: 0.35, storageSlack: 1.05, shipW: 1, shipMax: 243, tradeReserve: 0.80,
    },
  };
  function merge(base, over) {
    const out = Object.assign({}, base);
    for (const k in over) {
      const v = over[k];
      out[k] = v && typeof v === 'object' && !Array.isArray(v) && base[k] && typeof base[k] === 'object' ? merge(base[k], v) : v;
    }
    return out;
  }
  let stored = {};
  try { stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); } catch (e) { console.error('[KG Auto] bad settings', e); }
  const settings = merge(DEFAULTS, stored);
  const state = { target: null, spent: {}, msYears: {} };
  const logLines = [];
  const mem = { caches: {}, lastPlanAt: 0, lastMoveAt: -1e9, diverged: 0 };

  const TECHS = ['calendar', 'agriculture', 'archery', 'mining', 'animal'];
  const SEASONS = 5;        // forecast: rest of this season plus this many whole ones
  const MAX_CLICKS = 20;    // gather clicks in one cycle (only before the first kitten)
  const MAX_REFINE = 100;

  function log(text) { logLines.unshift(text); if (logLines.length > 200) logLines.pop(); }
  function now(game) { const c = game.calendar; return (c.year * 400 + c.season * 100 + c.day) * 10; }

  // ------------------------------------------------------------------ food
  // Every number the forecast needs, read once per cycle.
  function readFood(game) {
    const E = n => game.getEffect(n), village = game.village, bld = game.bld, poll = bld.pollutionEffects;
    const catnip = game.resPool.get('catnip');
    const paragon = game.prestige.getParagonProductionRatio();
    const mult = (1 + E('catnipGlobalRatio')) * (1 + E('catnipRatio')) * (1 + E('catnipRatioReligion')) * (1 + E('catnipSuperRatio'))
      * (1 + (game.challenges.isActive('winterIsComing') ? 0 : paragon)) * (1 + poll.catnipPollutionRatio)
      * (1 + game.religion.getSolarRevolutionRatio() * (1 + poll.solarRevolutionPollution))
      * (game.opts.disableCMBR ? 1 : 1 + game.getCMBRBonus())
      * (1 + game.resPool.get('sorrow').value * E('blsProductionBonus')) * (1 + E('pyramidGlobalProductionRatio'))
      * (1 + E('catnipPolicyRatio'));
    const kittens = village.getKittens();
    return {
      kittens, maxKittens: village.maxKittens, stock: catnip.value, cap: catnip.maxValue,
      base: E('catnipPerTickBase'), mult, hg: game.religion.getHGScalingBonus(), jobRatio: E('catnipJobRatio'),
      auto: E('catnipPerTickAutoprod') + E('catnipPerTickProd') + E('catnipPerTick') * (1 + E('catnipPerTickRatio')),
      perKitten: village.catnipPerKitten * (1 + E('catnipDemandRatio')),
      workerDemand: 1 + E('catnipDemandWorkerRatioGlobal'), consumeRatio: 1 + E('hapinnessConsumptionRatio'),
      happyFlat: E('happiness') + E('environmentHappinessBonus') + E('environmentUnhappiness') + E('challengeHappiness')
        + poll.pollutionHappines + game.resPool.get('karma').value,
      unhappy: game.science.getPolicy('fascism').researched ? 0 : 2 * (1 + E('unhappinessRatio')),
      prodRatio: E('happinessKittenProductionRatio'),
    };
  }

  // consumption per tick (negative) of n kittens at happiness h, of which `free` have no job
  function eats(f, n, h, free) {
    if (!n) return 0;
    let c = f.perKitten * n;
    if (h > 1) c *= 1 + Math.max(h * f.consumeRatio - 1, 0) * f.workerDemand * (1 - free / n);
    return c;
  }
  const rate = (f, weather, workers, base, cons) => (base * weather + workers * (1 + f.jobRatio)) * f.mult + f.auto + cons;

  // seasons ahead as [catnip weather modifier, ticks]; every future season after year 3 is assumed cold
  function seasons(game) {
    const cal = game.calendar, list = [[cal.getWeatherMod(game.resPool.get('catnip')), (cal.daysPerSeason - cal.day) * cal.ticksPerDay]];
    let year = cal.year, s = cal.season;
    for (let i = 0; i < SEASONS; i++) {
      if (++s > 3) { s = 0; year++; }
      const mod = cal.seasons[s].modifiers.catnip || 1;
      list.push([year > 3 ? mod - 0.15 : mod, cal.daysPerSeason * cal.ticksPerDay]);
    }
    return list;
  }

  // Forecast with a full village of n kittens, `farmers` of them without skill and no luxuries.
  function forecast(f, ahead, n, farmers, fields, stock) {
    const h = Math.max(25, 100 - (n > 5 ? (n - 5) * f.unhappy : 0) + f.happyFlat) / 100;
    const workers = farmers * f.perFarmer * f.hg * (h + (h - 1) * f.prodRatio);
    const cons = eats(f, n, h, 0);
    const reserve = n > 0 ? Math.max(f.reserveShare * f.cap, -200 * cons) : 0;
    const base = f.base + fields * f.fieldBase;
    let slack = Infinity, clamped = false;
    for (let i = 0; i < ahead.length; i++) {
      stock += (rate(f, ahead[i][0], workers, base, cons) + f.offset) * ahead[i][1];
      if (stock > f.cap) { stock = f.cap; clamped = true; }
      if (stock - reserve < slack) slack = stock - reserve;
    }
    return { safe: slack >= 0, slack, clamped };
  }

  function analyseFood(game) {
    const f = readFood(game), village = game.village;
    const farmerJob = village.getJob('farmer');
    f.perFarmer = farmerJob.modifiers.catnip;
    f.fieldBase = game.bld.getBuildingExt('field').meta.effects.catnipPerTickBase;
    f.reserveShare = settings.params.foodReserve;
    // self check: the same formula with today's numbers against the game's own cached rate
    const free = f.kittens ? village.getFreeKittens() : 0;
    const prod = village.getResProduction().catnip || 0;
    const mine = rate(f, game.calendar.getWeatherMod(game.resPool.get('catnip')), prod * f.hg, f.base,
      eats(f, f.kittens, village.happiness, free));
    const theirs = game.getResourcePerTick('catnip', true);
    f.diverged = Math.abs(mine - theirs) > 0.01 * Math.max(Math.abs(theirs), 0.1);
    f.veto = f.diverged && mem.diverged >= 1;          // two cycles in a row (the game cache lags 5 ticks)
    f.offset = f.veto ? Math.min(0, theirs - mine) : 0;
    f.mine = mine; f.theirs = theirs;

    const ahead = seasons(game);
    const n = Math.max(f.kittens, f.maxKittens);
    f.canFarm = !!farmerJob.unlocked;
    let farmers = 0, result = forecast(f, ahead, n, 0, 0, f.stock);
    while (f.canFarm && !result.safe && farmers < f.kittens) result = forecast(f, ahead, n, ++farmers, 0, f.stock);
    f.farmers = farmers;
    f.safe = result.safe;
    f.free = result.safe ? Math.max(0, Math.min(result.slack, f.stock)) : 0;   // catnip that may be spent today
    // housing gate: would a full village with `extra` more kittens still get through?
    f.gate = extra => forecast(f, ahead, n + extra, f.canFarm ? Math.floor(settings.params.farmerMax * (n + extra)) : 0, 0, f.stock);
    return f;
  }

  // ------------------------------------------------------------------ planning (reads only)
  function priceOf(prices, name) { for (const p of prices) if (p.name === name) return p.val; return 0; }
  function affordable(game, prices, spent) {
    for (const p of prices) if (game.resPool.get(p.name).value - (spent[p.name] || 0) < p.val) return false;
    return true;
  }
  function pay(prices, spent) { for (const p of prices) spent[p.name] = (spent[p.name] || 0) + p.val; }

  function planejar() {
    const game = window.gamePage, actions = [];
    const food = analyseFood(game), village = game.village, bld = game.bld, science = game.science;
    const spent = {};
    const res = n => game.resPool.get(n);
    const unlocked = n => bld.get(n).unlocked;

    if (settings.modules.observe && game.calendar.observeRemainingTime > 0) actions.push({ type: 'observe' });

    // before the first house a player clicks "gather"
    if (!food.kittens && !food.maxKittens && food.stock < food.cap) {
      actions.push({ type: 'gather', n: MAX_CLICKS });
    }

    let nextTech = null, techPrice = 0;
    for (const name of TECHS) {
      const t = science.get(name);
      if (!t.unlocked || t.researched) continue;
      const prices = science.getPrices(t);
      if (affordable(game, prices, spent)) { actions.push({ type: 'tech', name }); pay(prices, spent); continue; }
      if (!nextTech) { nextTech = name; techPrice = priceOf(prices, 'science'); }
    }

    const woodMax = res('wood').maxValue;
    let woodTarget = 0;          // wood the next purchase needs
    const build = (name, prices) => { actions.push({ type: 'build', name }); pay(prices, spent); };
    const want = (name, prices) => {
      if (affordable(game, prices, spent)) build(name, prices);
      else if (!woodTarget) woodTarget = priceOf(prices, 'wood');
    };

    // the first hut only shows up once there is some wood
    if (!food.kittens && !unlocked('hut')) woodTarget = priceOf(bld.getPrices('hut'), 'wood');

    // housing, only through the food gate
    let needBarn = false;
    if (unlocked('hut') && !food.veto) {
      const prices = bld.getPrices('hut');
      const gate = food.gate(bld.getBuildingExt('hut').meta.effects.maxKittens);
      if (!gate.safe) needBarn = gate.clamped;                       // the catnip cap is what blocks winter
      else if (priceOf(prices, 'wood') > woodMax) needBarn = true;   // the hut does not fit in the wood cap
      else want('hut', prices);
    }
    if (needBarn && unlocked('barn')) {
      const prices = bld.getPrices('barn');
      if (priceOf(prices, 'wood') <= woodMax) want('barn', prices);
    }
    // library: the first one, then only when the next tech does not fit in the science cap
    if (unlocked('library') && (!bld.get('library').val || (nextTech && techPrice > res('science').maxValue))) {
      const prices = bld.getPrices('library');
      if (priceOf(prices, 'wood') <= woodMax) want('library', prices);
    }

    // catnip: refine while nobody cuts wood (or the store is about to overflow), fields with the rest
    let catnip = food.free - (spent.catnip || 0);
    const refinePrice = game.workshop.get('advancedRefinement').researched ? 50 : 100;
    const full = food.stock >= 0.95 * food.cap;
    if (woodTarget && (!village.getJob('woodcutter').value || full)) {
      const short = woodTarget - (res('wood').value - (spent.wood || 0));
      const n = Math.min(Math.ceil(short / (1 + game.getResCraftRatio('wood'))), Math.floor(catnip / refinePrice), MAX_REFINE);
      if (n > 0) { actions.push({ type: 'refine', n, price: refinePrice }); catnip -= n * refinePrice; }
    }
    if (unlocked('field')) {
      const meta = bld.getBuildingExt('field').meta;
      let price = priceOf(bld.getPrices('field'), 'catnip'), count = 0;
      // the wait-for-wood case keeps the catnip for refining
      const saving = woodTarget && !village.getJob('woodcutter').value && food.gate(0).safe && food.kittens > 0;
      while (!saving && count < 10 && price <= catnip) { catnip -= price; price *= meta.priceRatio; count++; }
      for (let i = 0; i < count; i++) actions.push({ type: 'build', name: 'field' });
    }

    planJobs(game, food, actions, { nextTech, techPrice, woodTarget });
    return { actions, food };
  }

  function planJobs(game, food, actions, goal) {
    const village = game.village, n = food.kittens;
    if (!n) return;
    const job = name => village.getJob(name);
    const res = name => game.resPool.get(name);
    const names = ['farmer', 'woodcutter', 'scholar'];
    const have = names.map(x => job(x).value);
    const farmers = food.farmers, rest = n - farmers;

    const wood = res('wood'), sci = res('science');
    const canWood = job('woodcutter').unlocked && wood.value < wood.maxValue;
    const canSci = job('scholar').unlocked && sci.value < sci.maxValue && !!goal.nextTech;
    let scholars = 0, cutters = 0;
    if (canWood && canSci) {
      // split so that the next tech and the next building are ready at about the same time
      const tS = Math.max(0, goal.techPrice - sci.value) / 0.035;
      const tW = Math.max(0, (goal.woodTarget || wood.maxValue) - wood.value) / 0.018;
      const share = Math.max(settings.params.scienceFloor, tS + tW > 0 ? tS / (tS + tW) : 0.5);
      scholars = Math.min(rest, Math.max(tS > 0 && rest > 1 ? 1 : 0, Math.round(rest * share)));
      cutters = rest - scholars;
    } else if (canWood) cutters = rest;
    else if (canSci) scholars = rest;
    const want = [n - cutters - scholars, cutters, scholars];
    if (!food.canFarm) want[0] = 0;

    const idle = village.getFreeKittens();
    const emergency = food.canFarm && have[0] < farmers;
    let moved = 0;
    for (let i = 0; i < 3; i++) moved += Math.abs(want[i] - have[i]);
    const due = now(game) - mem.lastMoveAt >= settings.params.jobDwell && moved / 2 / n > settings.params.jobDeadband;

    const removes = [], assigns = [];
    let pool = idle;
    if (due) {
      for (let i = 0; i < 3; i++) if (have[i] > want[i]) { removes.push([names[i], have[i] - want[i]]); pool += have[i] - want[i]; }
    } else if (emergency) {
      // food cannot wait: pull just enough hands from the other jobs
      let short = farmers - have[0] - pool;
      for (let i = 1; i < 3 && short > 0; i++) {
        const k = Math.min(short, have[i]);
        if (k > 0) { removes.push([names[i], k]); pool += k; short -= k; }
      }
    }
    for (let i = 0; i < 3 && pool > 0; i++) {
      let k = Math.min(pool, want[i] - have[i]);
      if (i === 0 && emergency) k = Math.min(pool, Math.max(k, farmers - have[0]));
      if (k > 0) { assigns.push([names[i], k]); pool -= k; }
    }
    if (removes.length || assigns.length) actions.push({ type: 'jobs', removes, assigns, rebalance: removes.length > 0 });
  }

  // ------------------------------------------------------------------ acting
  function buyBuilding(game, name) {
    const meta = game.bld.get(name);
    const Controller = meta.stages ? classes.ui.btn.StagingBldBtnController : classes.ui.btn.BuildingBtnModernController;
    const controller = new Controller(game);
    const model = controller.fetchModel({ key: name, name: meta.label || name, building: name });
    return controller.buyItem(model, {});
  }

  const DO = {
    observe(game) { game.calendar.observeHandler(); },
    gather(game, a) {
      const controller = new classes.game.ui.GatherCatnipButtonController(game);
      for (let i = 0; i < a.n; i++) controller.buyItem(null, {});
    },
    refine(game, a) {
      for (let i = 0; i < a.n; i++) {
        const controller = new classes.game.ui.RefineCatnipButtonController(game);
        const model = controller.fetchModel({ name: 'refine', prices: [{ name: 'catnip', val: a.price }], handler: () => game.bld.refineCatnip() });
        if (!controller.buyItem(model, {}).itemBought) break;
      }
    },
    tech(game, a) {
      const controller = new com.nuclearunicorn.game.ui.TechButtonController(game);
      const model = controller.fetchModel({ id: a.name });
      if (controller.buyItem(model, {}).itemBought) log('tech ' + a.name);
    },
    build(game, a) {
      if (buyBuilding(game, a.name).itemBought && a.name !== 'field') log('build ' + a.name);
    },
    jobs(game, a) {
      for (const [name, k] of a.removes) game.village.sim.removeJob(name, k);
      for (const [name, k] of a.assigns) game.village.assignJob(game.village.getJob(name), k);
      if (a.rebalance) mem.lastMoveAt = now(game);
    },
  };

  function agir(plan) {
    const game = window.gamePage, f = plan.food;
    if (f.veto && mem.diverged === 1) {
      console.error('[KG Auto] catnip forecast off: formula ' + f.mine.toFixed(3) + ' game ' + f.theirs.toFixed(3));
    }
    mem.diverged = f.diverged ? mem.diverged + 1 : 0;
    for (const a of plan.actions) {
      try { DO[a.type](game, a); }
      catch (e) { console.error('[KG Auto] ' + a.type + ' ' + (a.name || '') + ': ' + (e && e.stack || e)); }
    }
  }

  function cycle() {
    try {
      agir(planejar());
      const game = window.gamePage;
      if (!state.msYears.k130 && game.village.getKittens() >= 130) state.msYears.k130 = game.calendar.year;
    } catch (e) { console.error('[KG Auto] cycle: ' + (e && e.stack || e)); }
  }

  window.kgAuto = { VERSION, cycle, planejar, state, settings, logLines, mem };
  if (!window.KGA_MANUAL) setInterval(() => { if (settings.enabled) cycle(); }, settings.intervalMs);
})();
