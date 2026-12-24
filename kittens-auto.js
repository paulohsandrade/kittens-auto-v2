// Kittens Auto v2 — Phase 3a: food, goals graded by T(130), storage, hunting, leader, policy, religion, iron, trades (docs/ARCHITECTURE.md; contract in GAME_KNOWLEDGE part C).
// planejar() only reads and returns actions; agir() is the only code that touches the game.
(function () {
  'use strict';

  const VERSION = '0.18.0';
  if (window.__kgAutoLoaded) return;
  window.__kgAutoLoaded = VERSION;

  const STORAGE_KEY = 'kgAuto.settings.v2';
  const DEFAULTS = {
    enabled: false, intervalMs: 4000, modules: { observe: true },
    params: {   // ARCHITECTURE section 6; those for goals, storage and ships are only read from Phase 2 on
      foodReserve: 0.10, farmerMax: 0.50, jobDwell: 200, jobDeadband: 0.08, scienceFloor: 0.12, faithShare: 0.05,
      growthW: 1, prodW: 1, enablerW: 1, cultureW: 1, luxW: 1, noJobPrice: 1, minGain: 1.15, switchMargin: 0.15,
      sideDelay: 0.03, storageShare: 0.35, storageSlack: 1.05, shipW: 1, shipMax: 243, tradeReserve: 0.80,
      leaderTraits: ['engineer', 'scientist', 'merchant', 'wise'],   // best first; engineer = "Artisan"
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
  const mem = { caches: {}, lastPlanAt: 0, lastMoveAt: -1e9, diverged: 0, goal: null, fleet: 0, fleetNeed: 0 };
  let concreteOn = false;   // worked out again at the start of every plan
  let fascismOn = false;    // worked out again at the start of every plan
  let craftExtra = 0;       // craft ratio pretended on top of today's, only inside craftBill

  const TECHS = ['calendar', 'agriculture', 'archery', 'mining', 'animal', 'construction', 'metal', 'math', 'engineering', 'civil', 'writing', 'currency', 'philosophy', 'theology', 'astronomy', 'steel', 'navigation', 'architecture', 'physics', 'electricity', 'archeology', 'industrialization', 'mechanization', 'metalurgy', 'acoustics'];
  const LATE_TECHS = ['metal', 'currency'];   // cheap, but never ahead of an earlier pending one
  const TRADE_RACES = ['lizards', 'griffins'];   // sharks would turn iron into a one-off pile of catnip
  const TRADE_GOODS = ['wood', 'iron'];
  const POLICIES = ['tradition', 'monarchy', 'fascism'];   // the only ones ever bought; all paid in culture
  const DEEP_TECHS = ['philosophy', 'theology', 'astronomy', 'navigation', 'architecture', 'physics', 'electricity', 'archeology', 'industrialization', 'mechanization', 'metalurgy', 'acoustics'];   // far above the science cap: cap buildings first
  const HUNT_GEAR = ['bolas', 'compositeBow', 'huntingArmor'];   // bought on the way to theology's manuscripts
  const FURS_KEPT = 20;      // parchment is made one hunt at a time; this much stays as a luxury
  const TITANIUM_KEPT = 1;  // at least one lucky trade is wanted even when nothing is priced in titanium
  const PAPER_SHARE = 0.20;  // least share of hunters while a tech still needs compendiums
  // upgrades bought after navigation when their titanium and starcharts are already there
  const TITANIUM_CHAIN = ['cargoShips', 'steelArmor', 'titaniumMirrors', 'astrolabe', 'titaniumAxe', 'silos', 'titaniumBarns',
    'titaniumWarehouses', 'titaniumSaw'];
  // more coal and iron: bought, like the titanium chain, once what they ask for is already there
  const METAL_CHAIN = ['pyrolysis', 'geodesy', 'electrolyticSmelting'];
  const SEASONS = 5;        // forecast: rest of this season plus this many whole ones
  const MAX_CLICKS = 20;    // gather clicks in one cycle (only before the first kitten)
  const MAX_REFINE = 100;
  const TARGET = 130;
  const YEAR_WEATHER = 0.79;                               // mean catnip weather of a cold year
  // improvements graded by the time they save; `food` ones also unblock the housing gate
  const UPGRADES = [
    { name: 'pasture', food: true }, { name: 'aqueduct', food: true }, { name: 'academy' },
    { name: 'mine' }, { name: 'lumberMill' },
    { name: 'mineralHoes', food: true, tool: true }, { name: 'ironHoes', food: true, tool: true },
    { name: 'mineralAxes', tool: true }, { name: 'ironAxes', tool: true },
    { name: 'bolas', tool: true, hunt: true },
    // `late` ones wait for theology: earlier their iron would light the smelter too soon
    { name: 'steelAxe', tool: true, late: true }, { name: 'reinforcedSaw', tool: true, late: true },
    { name: 'steelSaw', tool: true, late: true },
  ];
  const PRICED = ['catnip', 'wood', 'minerals', 'science', 'beam', 'slab', 'iron', 'steel'];

  function log(text) { logLines.unshift(text); if (logLines.length > 200) logLines.pop(); }
  // the stretch from Writing to Theology: its storage, manuscripts and furs
  const inChain = game => game.science.get('writing').researched && !game.science.get('theology').researched;
  // the first temple, raised after theology
  const templeWanted = game => game.science.get('theology').researched && game.bld.get('temple').unlocked
    && !game.bld.get('temple').val && !game.challenges.isActive('atheism');
  // the manuscripts of the later techs come after the temple's; returns the pending one
  const scriptTech = game => !templeWanted(game) && ['astronomy', 'navigation']
    .find(n => game.science.get(n).unlocked && !game.science.get(n).researched);
  // trade ships: the first one makes the zebras show up, the rest of the fleet (mem.fleet) brings titanium
  const shipWanted = game => game.workshop.getCraft('ship').unlocked && game.resPool.get('ship').value < Math.max(1, mem.fleet);
  const CONCRETE_CHAIN = ['strenghtenBuild', 'concreteHuts', 'concreteWarehouses', 'concreteBarns'];
  const concreteLeft = game => CONCRETE_CHAIN.map(n => game.workshop.get(n)).filter(u => !u.researched);
  // Concrete Huts are worth their chain when the houses left get cheaper by more than the chain costs
  function concreteWorth(game, food) {
    if (!game.science.get('mechanization').researched || !food.kittens) return false;
    // once the huts are cheap, the next ones only wait for the storage that the other two concretes give
    if (game.workshop.get('concreteHuts').researched) return concreteLeft(game).length > 0;
    const fields = game.bld.get('field').val;
    const saved = timeLeft(houses(game), food, fields, 1, 1) - timeLeft(houses(game, 0.3), food, fields, 1, 1);
    const cost = concreteLeft(game).reduce((sum, u) => sum + labour(game, u.prices), 0);
    return saved > cost / workers(food, fields, food.kittens);
  }
  // acoustics only opens the chapel: of no use unless the culture cap has to be raised for fascism
  const skipTech = name => name === 'acoustics' && !fascismOn;
  const factoryWanted = game => fascismOn && !game.bld.get('factory').val;
  // kitten-ticks of hunting per fur
  const furLabour = game => 100 / (game.village.getJob('hunter').modifiers.manpower * (1 + game.getEffect('manpowerJobRatio'))
    * (40 + 32.5 * game.getEffect('hunterRatio')));
  // the building that raises the culture cap for the least work, and the labour to take the cap up to `target`.
  // `planning` also counts a chapel still behind acoustics, adding its science.
  function cultureRaise(game, target, planning) {
    const short = target - game.resPool.get('culture').maxValue;
    const furs = priceOf(game.workshop.getCraftPrice(game.workshop.getCraft('parchment')), 'furs')
      / (1 + craftRatio(game, 'parchment'));
    let best = null;
    for (const [name, cap] of [['amphitheatre', 50], ['chapel', 200]]) {
      const unlocked = game.bld.get(name).unlocked;
      if (!unlocked && !(planning && name === 'chapel')) continue;
      const meta = metaOf(game, name), gain = (meta.effects.cultureMax || cap) * (1 + game.getEffect('cultureMaxRatio'));
      const prices = bldPrices(game, name);
      const each = labour(game, prices.filter(p => p.name !== 'parchment'))
        + priceOf(prices, 'parchment') * furs * furLabour(game);
      const n = Math.max(0, Math.ceil(short / gain)), ratio = meta.priceRatio || 1.15;
      let cost = each * (Math.pow(ratio, n) - 1) / (ratio - 1);
      if (!unlocked) cost += 60000 * unitLabour(game, 'science');
      if (!best || cost < best.cost || cost === best.cost && each / gain < best.rate) best = { name, cost, rate: each / gain };
    }
    return best;
  }
  // Fascism (half-price log houses) is worth it when the houses left get cheaper by more than
  // the factory it needs and the culture cap it is paid with cost
  function fascismWorth(game, food) {
    const policy = game.science.getPolicy('fascism');
    if (!game.science.get('mechanization').researched || !game.science.getPolicy('monarchy').researched
      || policy.researched || policy.blocked || !food.kittens) return false;
    const fields = game.bld.get('field').val;
    const saved = timeLeft(houses(game), food, fields, 1, 1) - timeLeft(houses(game, 0, 0.5), food, fields, 1, 1);
    const factory = game.bld.get('factory').val ? 0 : labour(game, bldPrices(game, 'factory'));
    const raise = cultureRaise(game, priceOf(policy.prices, 'culture'), true);
    return !!raise && saved > (factory + raise.cost) / workers(food, fields, food.kittens);
  }
  // the one factory fascism asks for; concrete huts come first
  function factoryStep(game) {
    if (!factoryWanted(game) || concreteOn || !game.bld.get('factory').unlocked) return null;
    const prices = bldPrices(game, 'factory'), ti = game.resPool.get('titanium');
    if (game.resPool.get('concrate').value < priceOf(prices, 'concrate')) return null;
    if (ti.value < Math.min(priceOf(prices, 'titanium'), ti.maxValue)) return null;
    const store = storageFor(game, prices);
    if (!store) return null;
    return store.name ? { name: store.name, prices: store.prices } : { name: 'factory', prices };
  }
  // the building that raises the science cap for the least work (its storage counted)
  function capBuilding_(game) {
    const bld = game.bld;
    let best = null, least = Infinity;
    for (const name of ['library', 'academy', 'observatory']) {
      if (!bld.get(name).unlocked) continue;
      const prices = bldPrices(game, name), store = storageFor(game, prices);
      if (!store) continue;
      const gain = name === 'observatory' ? observatoryGain(game) : metaOf(game, name).effects.scienceMax;
      const each = (labour(game, prices) + store.cost) / gain;
      if (each < least) { least = each; best = { name, prices, store }; }
    }
    return best;
  }
  // concrete huts cost more science than the cap holds: raise it first
  function capStep(game) {
    if (!concreteOn || concreteLeft(game).every(u => priceOf(u.prices, 'science') <= scienceCap(game, u.prices))) return null;
    const best = capBuilding(game);
    if (!best) return null;
    return best.store.name ? { name: best.store.name, prices: best.store.prices } : { name: best.name, prices: best.prices };
  }
  // the steel that the goal and the concrete ask for still waits for coal
  function coalShort(game, goal) {
    const craft = game.workshop.getCraft('steel');
    if (!craft.unlocked) return false;
    return coalFor(game, goal ? priceOf(goal.prices, 'steel') : 0) > game.resPool.get('coal').value;
  }
  // coal that `steel` still asks for, over the steel already made
  function coalFor(game, steel) {
    const units = Math.ceil(Math.max(0, steel - game.resPool.get('steel').value) / (1 + craftRatio(game, 'steel')));
    return units * priceOf(game.workshop.getCraftPrice(game.workshop.getCraft('steel')), 'coal');
  }
  // becomes a goal only with its concrete made and its titanium in stock (or the titanium store full)
  function concreteStep(game) {
    const up = concreteOn && concreteLeft(game)[0];
    if (!up || !up.unlocked || game.resPool.get('concrate').value < priceOf(up.prices, 'concrate')) return null;
    const ti = game.resPool.get('titanium');
    if (ti.value < Math.min(priceOf(up.prices, 'titanium'), ti.maxValue)) return null;
    const store = storageFor(game, up.prices);
    if (!store) return null;
    return store.name ? { name: store.name, prices: store.prices } : { name: up.name, prices: up.prices, type: 'upgrade' };
  }
  // concrete, and the steel in it, made bit by bit from what the goal leaves over
  function planConcrete(game, goal, spent, need, actions) {
    if (!concreteOn && !factoryWanted(game)) return;
    const res = n => game.resPool.get(n);
    const spare = n => res(n).value - (spent[n] || 0) - (goal ? priceOf(goal.prices, n) : 0);
    const missing = (concreteOn ? concreteLeft(game).reduce((sum, u) => sum + priceOf(u.prices, 'concrate'), 0) : 0)
      + (factoryWanted(game) ? priceOf(bldPrices(game, 'factory'), 'concrate') : 0) - res('concrate').value;
    if (missing <= 0) return;
    const make = (name, want) => {
      const craft = game.workshop.getCraft(name);
      if (want <= 0 || !craft.unlocked) return 0;
      const prices = game.workshop.getCraftPrice(craft);
      const units = Math.ceil(want / (1 + craftRatio(game, name)));
      const n = Math.max(0, Math.min(units, ...prices.map(p => Math.floor(spare(p.name) / p.val))));
      if (n > 0) { actions.push({ type: 'craft', name, n }); pay(prices.map(p => ({ name: p.name, val: p.val * n })), spent); }
      return units;
    };
    const units = Math.ceil(missing / (1 + craftRatio(game, 'concrate')));
    const price = game.workshop.getCraftPrice(game.workshop.getCraft('concrate'));
    make('steel', units * priceOf(price, 'steel') - res('steel').value);
    // slabs are only cut for the goal or at the cap: the concrete's own are asked for here
    const slabs = units * priceOf(price, 'slab') - Math.max(0, spare('slab'));
    if (slabs > 0) {
      const made = make('slab', slabs) || 0;
      const minerals = made * craftCost(game, 'slab') - Math.max(0, spare('minerals'));
      if (minerals > 0) need.minerals = Math.max(need.minerals, Math.min(res('minerals').maxValue - res('minerals').value, minerals));
    }
    make('concrate', missing);
  }
  // how many ships to aim for: the lot whose building plus the titanium trades still needed costs the least work
  function fleetTarget(game, food) {
    const res = n => game.resPool.get(n), p = settings.params, s = res('ship').value, d = game.diplomacy;
    const zebras = d.get('zebras');
    if (s < 1 || !zebras.unlocked || !game.workshop.getCraft('ship').unlocked || !food.kittens) return null;
    const need = titaniumNeed(game);
    if (mem.fleet > s && Math.abs(need - mem.fleetNeed) <= 0.5 * mem.fleetNeed) return null;   // the lot stands
    const hands = workers(food, game.bld.get('field').val, food.kittens);
    const prices = shipPrices(game);
    const hull = labour(game, prices.filter(x => x.name !== 'starchart'));
    const chartIncome = (0.0025 + 0.002 * game.bld.get('observatory').val) / 10;
    const goldIncome = 0.001 * Math.max(1, game.bld.get('smelter').val);
    const buy = zebras.buys[0];
    const trade = buy.val * unitLabour(game, buy.name) + d.getGoldCost() * p.noJobPrice * hands / goldIncome;
    const short = Math.max(0, need - res('titanium').value);
    let best = null;
    for (const lot of [0, 5, 25, 60, p.shipMax - s]) {
      if (lot < 0 || lot && s + lot > p.shipMax) continue;
      const crafts = Math.ceil(lot / (1 + craftRatio(game, 'ship'))), ships = s + lot;
      const charts = Math.max(0, crafts * priceOf(prices, 'starchart') - res('starchart').value);
      const perTrade = 0.7 * Math.min(1, 0.15 + 0.0035 * ships) * (1.5 + 0.03 * ships);
      const cost = crafts * hull + charts * p.noJobPrice * hands / chartIncome + p.shipW * short / perTrade * trade;
      if (!best || cost < best.cost) best = { cost, ships, need };
    }
    return best;
  }
  // fixed path to Ironwood Huts, in order; starts after astronomy
  const HOUSE_CHAIN = ['stoneBarns', 'reinforcedBarns', 'deepMining', 'coalFurnace', 'reinforcedWarehouses', 'ironwood'];
  function chainStep(game) {
    if (!game.science.get('astronomy').researched || !game.bld.get('workshop').val || !game.bld.get('smelter').val) return null;
    const name = HOUSE_CHAIN.find(n => !game.workshop.get(n).researched);
    const up = name && game.workshop.get(name);
    if (!up || !up.unlocked) return null;
    const store = storageFor(game, up.prices);   // null: science cap short, normal goals raise it
    if (!store) return null;
    return store.name ? { name: store.name, prices: store.prices } : { name, prices: up.prices, type: 'upgrade' };
  }
  function chain2Step(game) {
    if (!game.science.get('navigation').researched || !game.bld.get('workshop').val) return null;
    for (const name of METAL_CHAIN.concat(TITANIUM_CHAIN)) {
      const up = game.workshop.get(name);
      if (!up.unlocked || up.researched) continue;
      if (priceOf(up.prices, 'compedium') > game.resPool.get('compedium').value) continue;
      if (['titanium', 'starchart'].some(r => priceOf(up.prices, r) > game.resPool.get(r).value)) continue;
      const prints = priceOf(up.prices, 'blueprint');   // a few stay for the factory chain
      if (prints && game.resPool.get('blueprint').value < prints + 25) continue;
      const store = storageFor(game, up.prices);   // null: also when its science is over the cap
      if (!store) continue;
      return store.name ? { name: store.name, prices: store.prices } : { name, prices: up.prices, type: 'upgrade' };
    }
    return null;
  }
  // a mansion only counts once steel can be made and its titanium is in stock
  const mansionReady_ = game => game.bld.get('mansion').unlocked && game.workshop.getCraft('steel').unlocked
    && game.resPool.get('titanium').value >= priceOf(bldPrices(game, 'mansion'), 'titanium');
  // titanium that the released upgrades and the next mansion still ask for
  function titaniumNeed_(game) {
    let need = game.bld.get('mansion').unlocked ? priceOf(bldPrices(game, 'mansion'), 'titanium') : 0;
    for (const name of METAL_CHAIN.concat(TITANIUM_CHAIN)) {
      const up = game.workshop.get(name);
      if (up.unlocked && !up.researched) need += priceOf(up.prices, 'titanium');
    }
    if (concreteOn) for (const u of concreteLeft(game)) need += priceOf(u.prices, 'titanium');
    if (factoryWanted(game)) need += priceOf(bldPrices(game, 'factory'), 'titanium');
    return need;
  }
  const titaniumWanted = game => game.diplomacy.get('zebras').unlocked && game.resPool.get('titanium').value
    < Math.max(TITANIUM_KEPT, Math.min(titaniumNeed(game), game.resPool.get('titanium').maxValue));
  // what the first pending tech priced in `res` still misses of it
  function techShort_(game, res) {
    for (const name of TECHS) {
      const t = game.science.get(name);
      if (!t.unlocked || t.researched || skipTech(name)) continue;
      const price = priceOf(techPrices(game, t), res);
      if (price > 0) return Math.max(0, price - game.resPool.get(res).value);
    }
    return 0;
  }
  // compendiums still to craft for the pending tech (after navigation)
  const paperLots_ = game => game.science.get('navigation').researched && game.workshop.getCraft('compedium').unlocked
    ? Math.ceil(techShort(game, 'compedium') / (1 + craftRatio(game, 'compedium'))) : 0;
  const paperManuscripts_ = game => paperLots(game) * priceOf(game.workshop.getCraftPrice(game.workshop.getCraft('compedium')), 'manuscript');
  // one more temple pays when its culture gets the manuscripts (its own included) out sooner
  function templeMore_(game) {
    const temple = game.bld.get('temple');
    if (!paperLots(game) || !temple.unlocked || !temple.val || game.challenges.isActive('atheism')) return false;
    const prices = bldPrices(game, 'temple');
    if (overCap(game, prices).length) return false;
    const c = game.getResourcePerTick('culture', true);
    const f = game.getResourcePerTick('manpower', true) / 100 * (40 + 32.5 * game.getEffect('hunterRatio'));
    if (!(c > 0 && f > 0)) return false;
    const need = manuscriptNeed(game, 0, paperManuscripts(game));
    const C = Math.max(0, need.culture - game.resPool.get('culture').value);
    const F = Math.max(0, need.furs - game.resPool.get('furs').value);
    const n = Math.ceil(priceOf(prices, 'manuscript') / (1 + craftRatio(game, 'manuscript')));
    const dC = n * priceOf(need.price, 'culture');
    const dF = Math.ceil(n * priceOf(need.price, 'parchment') / (1 + craftRatio(game, 'parchment')))
      * priceOf(game.workshop.getCraftPrice(game.workshop.getCraft('parchment')), 'furs');
    return Math.max((C + dC) / (c + 0.1), (F + dF) / f) < Math.max(C / c, F / f);
  }
  const templeNext = game => templeWanted(game) || templeMore(game);
  const shipPrices_ = game => game.workshop.getCraftPrice(game.workshop.getCraft('ship'));
  // iron is only worth what the goal, the temple's plates or a reachable pending tool still asks for
  function ironWanted_(game, goal) {
    let wanted = goal ? priceOf(goal.prices, 'iron') : 0;
    for (const u of UPGRADES) {
      if (!u.tool || u.late && !game.science.get('theology').researched) continue;
      const up = game.workshop.get(u.name);
      if (up.unlocked && !up.researched && !overCap(game, up.prices).length) wanted = Math.max(wanted, priceOf(up.prices, 'iron'));
    }
    for (const name of inChain(game) && game.science.getPolicy('tradition').researched ? HUNT_GEAR : []) {
      const up = game.workshop.get(name);
      if (up.unlocked && !up.researched && !overCap(game, up.prices).length) wanted = Math.max(wanted, priceOf(up.prices, 'iron'));
    }
    if (templeNext(game)) {
      const plates = priceOf(bldPrices(game, 'temple'), 'plate') - game.resPool.get('plate').value;
      const units = Math.ceil(Math.max(0, plates) / (1 + craftRatio(game, 'plate')));   // whole crafts
      const each = priceOf(game.workshop.getCraftPrice(game.workshop.getCraft('plate')), 'iron');
      wanted = Math.max(wanted, Math.min(game.resPool.get('iron').maxValue, units * each));
    }
    const ironFor = (name, total) => {
      const units = Math.ceil(Math.max(0, total - game.resPool.get(name).value) / (1 + craftRatio(game, name)));
      return units * priceOf(game.workshop.getCraftPrice(game.workshop.getCraft(name)), 'iron');
    };
    const ask = n => goal ? priceOf(goal.prices, n) : 0;
    const extra = ironFor('plate', (shipWanted(game) && (game.resPool.get('ship').value < 1
      || game.resPool.get('starchart').value >= priceOf(shipPrices(game), 'starchart')) ? priceOf(shipPrices(game), 'plate') : 0) + ask('plate')) + ironFor('steel', ask('steel'));
    if (extra) wanted = Math.min(game.resPool.get('iron').maxValue, wanted + extra);
    return wanted;
  }
  function now(game) { const c = game.calendar; return (c.year * 400 + c.season * 100 + c.day) * 10; }

  // ---- per-plan memo: planejar() only reads, so one answer per plan is the same answer
  const memos = [];
  const once = fn => { const m = new Map(); memos.push(m); return (game, k) => { let v = m.get(k); if (v === undefined) { v = fn(game, k); m.set(k, v); } return v; }; };
  const clearMemos = () => { for (const m of memos) m.clear(); };
  const bldPrices = once((game, n) => game.bld.getPrices(n));
  const techPrices = once((game, t) => game.science.getPrices(t));
  const craftRatio = once((game, n) => game.getResCraftRatio(n));
  const titaniumNeed = once(titaniumNeed_), techShort = once(techShort_), templeMore = once(templeMore_), capBuilding = once(capBuilding_);
  const ironWanted = once(ironWanted_), storageFor = once(storageFor_);
  const paperLots = once(g => paperLots_(g)), paperManuscripts = once(g => paperManuscripts_(g)), shipPrices = once(g => shipPrices_(g));
  const observatoryGain = once(g => observatoryGain_(g)), mansionReady = once(g => mansionReady_(g));
  const metaOf = once((g, n) => metaOf_(g, n)), scienceCap = once((g, p) => scienceCap_(g, p)), overCap = once((g, p) => overCap_(g, p));
  const labourMemo = once(unitLabour_), unitLabour = (game, n) => (craftExtra ? unitLabour_(game, n) : labourMemo(game, n));
  const housesMemo = once((g, k) => houses_(g, k[0], k[1])), HK = {};
  const houses = (g, a = 0, b = 0) => housesMemo(g, HK[a + ',' + b] || (HK[a + ',' + b] = [a, b]));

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
    let theirs = game.getResourcePerTick('catnip', true);
    const off = () => Math.abs(mine - theirs) > 0.01 * Math.max(Math.abs(theirs), 0.1);
    // the cached rate can trail a luxury running out: confirm with the game's live calculation (reads only)
    if (off()) theirs = game.calcResourcePerTick('catnip') + game.getResourcePerTickConvertion('catnip');
    f.diverged = off();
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

  // ------------------------------------------------------------------ hunting and luxuries
  // How many hunters pay for themselves. Furs and ivory give their happiness only while in stock, so
  // k hunters keep them up k / need of the time; unicorns are never consumed, one is enough forever.
  // `gain` is village output with that choice against no hunters at all.
  function luxury(game, f, extraRatio) {
    const n = f.kittens, job = game.village.getJob('hunter');
    const none = { hunters: 0, gain: 1, floor: 0 };
    if (n <= 5 || !job.unlocked) return none;
    const E = x => game.getEffect(x), res = x => game.resPool.get(x);
    const bonus = (10 + E('luxuryHappinessBonus') + E('consumableLuxuryHappiness')) / 100;
    const h0 = game.village.happiness - (res('furs').value > 0 ? bonus : 0) - (res('ivory').value > 0 ? bonus : 0);
    const eff = h => h + (h - 1) * f.prodRatio;
    const ratio = E('hunterRatio') + extraRatio;
    const hunts = job.modifiers.manpower * (1 + E('manpowerJobRatio')) * eff(h0) / (100 - E('huntCatpowerDiscount'));
    if (!(hunts > 0)) return none;
    const needFurs = 0.01 * (1 + E('fursDemandRatio')) * n / (hunts * (40 + 32.5 * ratio));
    const needIvory = 0.007 * (1 + E('ivoryDemandRatio')) * n / (hunts * (0.45 + 0.02 * ratio) * (25 + 20 * ratio));
    let best = none;
    for (const need of [needFurs, needIvory]) {
      const k = Math.min(n, Math.ceil(need));
      const h = h0 + settings.params.luxW * bonus * (Math.min(1, k / needFurs) + Math.min(1, k / needIvory));
      const gain = (n - k) * eff(h) / (n * eff(h0));
      if (gain > best.gain) best = { hunters: k, gain, floor: 0 };
    }
    // as many hunters as a permanent +10 pays for: kept until a unicorn shows up, and while furs are wanted
    const floor = Math.ceil(settings.params.luxW * n * bonus / (eff(h0) + bonus));
    if (res('unicorns').value <= 0 && floor > best.hunters) best = { hunters: floor, gain: best.gain };
    return Object.assign({}, best, { floor });
  }

  // ------------------------------------------------------------------ planning (reads only)
  function priceOf(prices, name) { for (const p of prices) if (p.name === name) return p.val; return 0; }
  function affordable(game, prices, spent) {
    for (const p of prices) if (game.resPool.get(p.name).value - (spent[p.name] || 0) < p.val) return false;
    return true;
  }
  function pay(prices, spent) { for (const p of prices) spent[p.name] = (spent[p.name] || 0) + p.val; }

  // ------------------------------------------------------------------ prices and goal
  const RAW = { scaffold: 'beam', beam: 'wood', slab: 'minerals' };   // crafted resources and what they are made of, outermost first
  const JOB = { wood: 'woodcutter', minerals: 'miner', science: 'scholar', coal: 'geologist' };

  // v[r]: kitten-ticks per unit (happiness cancels between resources, so it is left out)
  function unitLabour_(game, name) {
    if (name === 'catnip') return 0;
    if (RAW[name]) return craftCost(game, name) * unitLabour(game, RAW[name]) / (1 + craftRatio(game, name) + craftExtra);
    // late, iron and coal come at the pace of the buildings, whatever the hands: the village waits for them
    if ((name === 'iron' || name === 'coal') && game.science.get('mechanization').researched) {
      const smelters = game.bld.get('smelter').val;
      const rate = name === 'iron' ? smelters * 0.02 : smelters * 0.005 + game.bld.get('mine').val * 0.003;
      const wait = game.village.getKittens() / Math.max(0.02, rate), geo = game.village.getJob('geologist');
      return name === 'coal' && geo.unlocked ? Math.min(wait, 1 / (geo.modifiers.coal || 0.015)) : wait;
    }
    // iron: what one smelter burns for what it makes
    if (name === 'iron') {
      return (0.05 * unitLabour(game, 'wood') + 0.1 * unitLabour(game, 'minerals'))
        / (game.bld.getBuildingExt('smelter').meta.effects.ironPerTickAutoprod || 0.02);
    }
    if (name === 'plate' || name === 'steel') {
      const price = game.workshop.getCraftPrice(game.workshop.getCraft(name));
      let work = priceOf(price, 'iron') * unitLabour(game, 'iron');
      // late, the mansions wait for coal: it is counted at what a geologist digs
      if (game.science.get('mechanization').researched) work += priceOf(price, 'coal') * unitLabour(game, 'coal');
      return work / (1 + craftRatio(game, name) + craftExtra);
    }
    if (name === 'concrate') {
      return labour(game, game.workshop.getCraftPrice(game.workshop.getCraft(name))) / (1 + craftRatio(game, name) + craftExtra);
    }
    // titanium: the slabs of one zebra trade over the titanium it is expected to bring
    if (name === 'titanium') {
      const ships = game.resPool.get('ship').value, buy = game.diplomacy.get('zebras').buys[0];
      return buy.val * unitLabour(game, buy.name) / (0.7 * Math.min(1, 0.15 + 0.0035 * ships) * (1.5 + 0.03 * ships));
    }
    // no job makes it: no labour price
    if (!JOB[name]) return 0;
    const job = game.village.getJob(JOB[name]);
    return 1 / (job.modifiers[name] * (1 + game.getEffect(name + 'JobRatio')) * (1 + game.getEffect(name + 'Ratio')));
  }
  const craftCost = (game, name) => priceOf(game.workshop.getCraftPrice(game.workshop.getCraft(name)), RAW[name]);
  const labour = (game, prices) => prices.reduce((sum, p) => sum + p.val * unitLabour(game, p.name), 0);

  // raw wood and minerals still missing for a price list, crafted items expanded
  function rawNeed(game, prices, spent) {
    const need = { wood: 0, minerals: 0 };
    for (const p of prices) {
      let short = p.val - (game.resPool.get(p.name).value - (spent[p.name] || 0));
      if (short <= 0) continue;
      let name = p.name;
      while (RAW[name]) {
        short = Math.ceil(short / (1 + craftRatio(game, name))) * craftCost(game, name)
          - (game.resPool.get(RAW[name]).value - (spent[RAW[name]] || 0));
        name = RAW[name];
      }
      if (short > 0 && name in need) need[name] += short;
    }
    return need;
  }

  const metaOf_ = (game, name) => game.bld.getBuildingExt(name).getMeta();
  // science cap when `prices` is paid: a compendium adds 10, at most doubling what the buildings give
  const scienceCap_ = (game, prices) => game.resPool.get('science').maxValue - (game.workshop.effectsBase.scienceMax || 0)
    + Math.min(10 * Math.max(game.resPool.get('compedium').value, priceOf(prices, 'compedium')),
      game.bld.getEffect('scienceMax') + game.bld.getEffect('scienceMaxCompendia'));
  const overCap_ = (game, prices) => prices.filter(p => {
    const max = p.name === 'science' ? scienceCap(game, prices) : game.resPool.get(p.name).maxValue;
    return !RAW[p.name] && max > 0 && p.val > max;
  });

  // cheapest single storage type that makes `prices` fit: how much labour, and which building comes first
  function storageFor_(game, prices) {
    const blocked = overCap(game, prices);
    if (!blocked.length) return { cost: 0 };
    let best = null;
    for (const name of ['warehouse', 'barn', 'harbor']) {
      if (!game.bld.get(name).unlocked || (name !== 'barn' && !game.bld.get('workshop').val)) continue;
      const own = bldPrices(game, name), meta = metaOf(game, name);
      if (overCap(game, own).length) continue;
      let count = 0;
      for (const p of blocked) {
        const inc = meta.effects[p.name + 'Max'];
        count = Math.max(count, inc > 0 ? Math.ceil((p.val - game.resPool.get(p.name).maxValue) / inc) : Infinity);
      }
      if (count > 60) continue;
      const lots = (Math.pow(meta.priceRatio, count) - 1) / (meta.priceRatio - 1);
      // late, what already lies in stock is free
      const cost = game.science.get('mechanization').researched
        ? labour(game, own.map(p => ({ name: p.name, val: Math.max(0, p.val * lots - game.resPool.get(p.name).value) })))
        : labour(game, own) * lots;
      if (!best || cost < best.cost) best = { name, prices: own, cost };
    }
    return best;
  }

  // what `total` manuscripts (default: theology's) still ask for, with `extra` craft ratio on top of today's
  function manuscriptNeed(game, extra, total = priceOf(techPrices(game, game.science.get('theology')), 'manuscript')) {
    const missing = total - game.resPool.get('manuscript').value;
    const price = game.workshop.getCraftPrice(game.workshop.getCraft('manuscript'));
    const n = missing > 0 ? Math.ceil(missing / (1 + craftRatio(game, 'manuscript') + extra)) : 0;
    const parchment = n * priceOf(price, 'parchment');
    const short = Math.max(0, parchment - game.resPool.get('parchment').value);
    const furs = Math.ceil(short / (1 + craftRatio(game, 'parchment') + extra))
      * priceOf(game.workshop.getCraftPrice(game.workshop.getCraft('parchment')), 'furs');
    return { n, price, parchment, furs, culture: n * priceOf(price, 'culture') };
  }

  // one more workshop pays for itself when the hunting it saves costs more than it does
  function workshopSaves(game) {
    if (!inChain(game) || !game.bld.get('workshop').val || !game.science.getPolicy('tradition').researched) return false;
    const saved = manuscriptNeed(game, 0).furs - manuscriptNeed(game, 0.06).furs;
    return labour(game, bldPrices(game, 'workshop')) < saved * furLabour(game);
  }

  // science cap that one more observatory adds: its own, and what it lifts the libraries by
  const observatoryGain_ = game => metaOf(game, 'observatory').effects.scienceMax
    + game.getEffect('libraryRatio') * 250 * game.bld.get('library').val;

  // labour of the crafted goods still ahead (observatories up to mechanization's science, the rest of the
  // fleet) if the craft ratio were `extra` higher
  function craftBill(game, extra) {
    craftExtra = extra;
    try {
      let bill = 0;
      const n = Math.ceil((115000 - scienceCap(game, [])) / observatoryGain(game));
      if (n > 0) {
        const ratio = metaOf(game, 'observatory').priceRatio;
        bill += labour(game, bldPrices(game, 'observatory')) * (Math.pow(ratio, n) - 1) / (ratio - 1);
      }
      const ships = Math.max(0, mem.fleet - game.resPool.get('ship').value);
      if (ships) bill += ships / (1 + craftRatio(game, 'ship') + craftExtra) * labour(game, shipPrices(game));
      return bill;
    } finally { craftExtra = 0; }
  }

  // after astronomy one more workshop can pay for itself in crafting alone
  function workshopPays(game) {
    if (!game.science.get('astronomy').researched || !game.bld.get('workshop').val) return false;
    const prices = bldPrices(game, 'workshop');
    return !overCap(game, prices).length && craftBill(game, 0) - craftBill(game, 0.06) > labour(game, prices);
  }

  // the cheapest in labour of: next kitten slot (with its storage) and the buildings its chain needs
  function chooseGoal(game, food, nextTech, techPrice) {
    const bld = game.bld, options = [];
    const option = (name, per) => {
      const prices = bldPrices(game, name), store = storageFor(game, prices);
      if (!store) return;
      const price = labour(game, prices);
      options.push({
        name: store.name || name, prices: store.prices || prices, cost: (price + store.cost) / per,
        heavy: store.cost > settings.params.storageShare * price,
      });
    };
    let needBarn = false;
    if (!food.veto) {
      for (const name of ['hut', 'logHouse', 'mansion']) {
        // a mansion would eat the steel the concrete is waiting for
        if (name === 'mansion' ? !mansionReady(game) || concreteOn : !bld.get(name).unlocked) continue;
        const kittens = metaOf(game, name).effects.maxKittens;
        const gate = food.gate(kittens);
        if (gate.safe) option(name, kittens);
        else if (gate.clamped) needBarn = true;                      // the catnip cap is what blocks winter
      }
    }
    if (needBarn && bld.get('barn').unlocked) option('barn', 2);
    for (const name of ['mine', 'workshop', 'smelter']) if (bld.get(name).unlocked && !bld.get(name).val && (name !== 'smelter' || game.village.getJob('miner').unlocked)) option(name, 1);
    if (bld.get('library').unlocked && (!bld.get('library').val || (nextTech && techPrice > scienceCap(game, techPrices(game, game.science.get(nextTech)))))) {
      let name = 'library';
      if (DEEP_TECHS.includes(nextTech) && bld.get('library').val) {
        const best = capBuilding(game);
        if (best) name = best.name;
      }
      option(name, 1);
    }
    if (workshopSaves(game) || workshopPays(game)) option('workshop', 1);
    const light = options.filter(o => !o.heavy);
    const cheapest = list => list.reduce((a, b) => (!a || b.cost < a.cost ? b : a), null);
    // late, a house behind more storage still beats a mansion that costs more work
    const plain = !light.length || game.science.get('mechanization').researched ? cheapest(options) : cheapest(light);
    const gated = !food.veto && !options.some(o => o.name === 'hut' || o.name === 'logHouse' || o.name === 'mansion');
    const chosen = (!food.veto && (chainStep(game) || concreteStep(game) || factoryStep(game) || chain2Step(game) || capStep(game))) || chooseUpgrade(game, food, nextTech ? techPrice : 0, gated && !plain) || plain;
    // one more smelter when smelting iron is what holds the goal back
    if (game.science.get('theology').researched && ironLate(game, food, chosen)) {
      const prices = bldPrices(game, 'smelter');
      if (!overCap(game, prices).length) return { name: 'smelter', prices, key: chosen.key };
    }
    return chosen;
  }

  // does the missing iron take longer to smelt than the village takes to work for the whole goal?
  function ironLate(game, food, goal) {
    const smelter = game.bld.get('smelter');
    if (!goal || !smelter.val || !food.kittens) return false;
    const short = ironWanted(game, goal) - game.resPool.get('iron').value;
    if (short <= 0) return false;
    const each = game.bld.getBuildingExt('smelter').meta.effects.ironPerTickAutoprod || 0.02;
    return short / (smelter.val * each) > labour(game, goal.prices) / workers(food, game.bld.get('field').val, food.kittens);
  }

  // ------------------------------------------------------------------ time left to 130
  // next houses up to TARGET as [kittens before, wood per slot, minerals per slot], cheapest first
  function houses_(game, hutCut = 0, logCut = 0) {
    const list = ['hut', 'logHouse'].concat(mansionReady(game) ? ['mansion'] : []).map(name => {
      const prices = bldPrices(game, name), meta = metaOf(game, name), per = meta.effects.maxKittens;
      let ratio = meta.priceRatio + game.getEffect(name + 'PriceRatio'), cheaper = 1;
      if (name === 'logHouse') cheaper = 1 - logCut;
      if (hutCut && name === 'hut') {   // the price of the next hut falls with the ratio, once per hut already up
        cheaper = Math.pow((ratio - hutCut) / ratio, game.bld.get('hut').val);
        ratio -= hutCut;
      }
      return {
        per, ratio,
        wood: cheaper * labour(game, prices.filter(p => p.name !== 'minerals')) / per,
        minerals: cheaper * labour(game, prices.filter(p => p.name === 'minerals')) / per,
      };
    });
    const out = [];
    let pop = Math.max(game.village.getKittens(), game.village.maxKittens);
    while (pop < TARGET) {
      const h = list.reduce((a, b) => (a.wood + a.minerals <= b.wood + b.minerals ? a : b));
      for (let i = 0; i < h.per && pop < TARGET; i++) out.push([pop++, h.wood, h.minerals]);
      h.wood *= h.ratio; h.minerals *= h.ratio;
    }
    return out;
  }

  // kittens left to work at population n once enough of them farm all year
  function workers(f, fields, n) {
    const h = Math.max(25, 100 - (n > 5 ? (n - 5) * f.unhappy : 0) + f.happyFlat) / 100;
    const each = f.perFarmer * f.hg * (h + (h - 1) * f.prodRatio) * (1 + f.jobRatio) * f.mult;
    const short = -eats(f, n, h, 0) - fields * f.fieldBase * YEAR_WEATHER * f.mult - f.auto;
    const share = each > 0 ? Math.min(0.9, Math.max(0, short / (n * each))) : 0;
    return n * (1 - share);
  }

  function timeLeft(list, f, fields, woodScale, mineralScale) {
    let t = 0;
    for (const [pop, wood, minerals] of list) t += (wood * woodScale + minerals * mineralScale) / workers(f, fields, Math.max(pop, 1));
    return t;
  }

  // the food numbers and price scales as they would be with one more of this upgrade
  function effectOf(game, f, name) {
    const E = n => game.getEffect(n), with_ = { food: Object.assign({}, f), wood: 1, minerals: 1, science: 1 };
    const meta = UPGRADES.find(u => u.name === name).tool ? game.workshop.get(name) : metaOf(game, name);
    const e = meta.effects;
    if (e.catnipDemandRatio) with_.food.perKitten *= (1 + E('catnipDemandRatio') + e.catnipDemandRatio) / (1 + E('catnipDemandRatio'));
    if (e.catnipRatio) with_.food.mult *= (1 + E('catnipRatio') + e.catnipRatio) / (1 + E('catnipRatio'));
    if (e.catnipJobRatio) with_.food.jobRatio += e.catnipJobRatio;
    // a saw works through the lumber mills already up (0.1 of wood ratio each, per unit of lumberMillRatio)
    const wood = (e.woodRatio || 0) + 0.1 * (e.lumberMillRatio || 0) * game.bld.get('lumberMill').val;
    if (wood) with_.wood *= (1 + E('woodRatio')) / (1 + E('woodRatio') + wood);
    if (e.mineralsRatio) with_.minerals *= (1 + E('mineralsRatio')) / (1 + E('mineralsRatio') + e.mineralsRatio);
    if (e.woodJobRatio) with_.wood *= (1 + E('woodJobRatio')) / (1 + E('woodJobRatio') + e.woodJobRatio);
    if (e.scienceRatio) with_.science = (1 + E('scienceRatio')) / (1 + E('scienceRatio') + e.scienceRatio);
    return with_;
  }

  // score = time saved to reach 130 / time to pay for it
  function chooseUpgrade(game, food, nextScience, gated) {
    if (!food.kittens) return null;
    const p = settings.params, fields = game.bld.get('field').val, found = [];
    let list = null, base = 0, science = 0, now_ = 0;
    for (const u of UPGRADES) {
      let prices;
      // more production waits for theology: earlier it slows the village down
      if ((u.name === 'mine' || u.name === 'lumberMill') && !game.science.get('theology').researched) continue;
      if (u.late && !game.science.get('theology').researched) continue;
      if (u.name === 'mine' && !game.bld.get('mine').val) continue;   // the first one is part of the opening
      if (u.tool) {
        const up = game.workshop.get(u.name);
        if (!up.unlocked || up.researched || !game.bld.get('workshop').val) continue;
        prices = up.prices;
      } else {
        if (!game.bld.get(u.name).unlocked) continue;
        prices = bldPrices(game, u.name);
      }
      if (prices.some(x => !PRICED.includes(x.name)) || priceOf(prices, 'catnip') > food.free) continue;
      // nobody can produce it yet: waiting would freeze the village
      const made = n => n === 'iron' || n === 'steel'
        ? game.bld.get('smelter').val > 0 && (n === 'iron' || game.workshop.getCraft(n).unlocked)
        : game.village.getJob(JOB[RAW[n] || n]).unlocked;
      if (prices.some(x => x.name !== 'catnip' && x.name !== 'wood' && !made(x.name)
        && game.resPool.get(x.name).value < x.val)) continue;
      const store = storageFor(game, prices);
      if (!store) continue;
      if (!list) {
        list = houses(game);
        base = timeLeft(list, food, fields, 1, 1);
        now_ = workers(food, fields, food.kittens);
        science = nextScience * (game.village.getJob('scholar').unlocked ? unitLabour(game, 'science') : 0);
      }
      const e = effectOf(game, food, u.name);
      // hunting gear is worth the extra output the village gets out of its hunters
      const better = u.hunt ? base * (1 - luxury(game, food, 0).gain / luxury(game, food, game.workshop.get(u.name).effects.hunterRatio).gain) : 0;
      // science is not part of a house: its saving is what the pending research would cost less
      const saved = better + base - timeLeft(list, e.food, fields, e.wood, e.minerals) + science * (1 - e.science) / now_;
      const price = labour(game, prices);
      if (saved <= 0 || store.cost > p.storageShare * price) continue;
      const score = saved * (u.hunt ? p.luxW : u.food ? p.enablerW : p.prodW) / ((price + store.cost + 1) / now_);
      found.push({
        key: u.name, score, name: store.name || u.name, prices: store.prices || prices,
        type: !store.name && u.tool ? 'upgrade' : 'build', food: u.food,
      });
    }
    // while no house is safe, any food gain is worth it
    const ok = found.filter(o => o.score >= p.minGain || (gated && o.food));
    const best = ok.reduce((a, b) => (!a || b.score > a.score ? b : a), null);
    const held = ok.find(o => o.key === mem.goal);
    return held && held.score * (1 + p.switchMargin) >= best.score ? held : best;
  }

  // crafted goods: first what the goal asks for (and what that is made of), then whatever is about to overflow
  function planCrafts(game, goal, spent, actions) {
    if (!game.bld.get('workshop').val) return;
    const made = {};                                     // what an outer craft of the goal asks of an inner one
    for (const name in RAW) {
      const from = RAW[name], stock = game.resPool.get(from), price = craftCost(game, name);
      const have = stock.value - (spent[from] || 0);
      const wanted = Math.max(goal ? priceOf(goal.prices, name) : 0, made[name] || 0);
      let n = 0;
      if (wanted) n = Math.ceil(Math.max(0, wanted - game.resPool.get(name).value) / (1 + craftRatio(game, name)));
      else if (game.bld.get('warehouse').unlocked && stock.maxValue > 0 && stock.value >= 0.98 * stock.maxValue) {
        n = Math.ceil(0.1 * stock.maxValue / price);
      }
      if (wanted && n) made[from] = n * price;
      // the goal's own price of the input is not eaten
      n = Math.min(n, Math.floor((have - (goal ? priceOf(goal.prices, from) : 0)) / price));
      if (n > 0) { actions.push({ type: 'craft', name, n }); pay([{ name: from, val: n * price }], spent); }
    }
  }

  function planejar() {
    clearMemos();
    const game = window.gamePage, actions = [];
    const food = analyseFood(game), village = game.village, bld = game.bld, science = game.science;
    const spent = {};
    const res = n => game.resPool.get(n);
    concreteOn = concreteWorth(game, food);
    clearMemos();   // concreteOn changed
    fascismOn = fascismWorth(game, food);
    clearMemos();   // fascismOn changed
    const fleet = fleetTarget(game, food);
    if (fleet && (fleet.ships !== mem.fleet || fleet.need !== mem.fleetNeed)) actions.push({ type: 'fleet', ships: fleet.ships, need: fleet.need });
    const unlocked = n => bld.get(n).unlocked;

    if (settings.modules.observe && game.calendar.observeRemainingTime > 0) actions.push({ type: 'observe' });

    // before the first house a player clicks "gather"
    if (!food.kittens && !food.maxKittens && food.stock < food.cap) {
      actions.push({ type: 'gather', n: MAX_CLICKS });
    }

    let nextTech = null, techPrice = 0, civilPrice = 0;
    for (const name of TECHS) {
      const t = science.get(name);
      if (!t.unlocked || t.researched || skipTech(name)) continue;
      const prices = techPrices(game, t);
      if (name === 'steel' && !science.get('astronomy').researched) continue;
      if (nextTech && LATE_TECHS.includes(name)) continue;
      if (affordable(game, prices, spent)) { actions.push({ type: 'tech', name }); pay(prices, spent); continue; }
      // civil only buys a leader: saved for when nothing else wants science, never a storage goal
      if (name === 'civil') civilPrice = priceOf(prices, 'science');
      else if (!nextTech) { nextTech = name; techPrice = priceOf(prices, 'science'); }
    }

    const goal = chooseGoal(game, food, nextTech, techPrice);
    const need = goal ? rawNeed(game, goal.prices, spent) : { wood: 0, minerals: 0 };
    if (goal && affordable(game, goal.prices, spent) && priceOf(goal.prices, 'catnip') <= food.free) {
      actions.push({ type: goal.type || 'build', name: goal.name }); pay(goal.prices, spent);
    }
    planCrafts(game, goal, spent, actions);
    planSteel(game, goal, spent, actions);
    const gearScience = planGear(game, spent, need, actions);
    const fursWanted = planCulture(game, goal, spent, need, actions);
    planTemple(game, goal, spent, need, actions);
    planShip(game, goal, spent, need, actions);
    planConcrete(game, goal, spent, need, actions);
    planReligion(game, spent, actions);
    const trade = planTrade(game, goal, spent, need, actions);
    if (!trade.saving && huntNow(game, fursWanted, spent)) actions.push({ type: 'hunt' });
    // the first hut only shows up once there is some wood
    if (!food.kittens && !unlocked('hut')) need.wood = priceOf(bldPrices(game, 'hut'), 'wood') - res('wood').value;
    const woodTarget = need.wood > 0 ? Math.min(res('wood').maxValue, res('wood').value + need.wood) : 0;

    // catnip: refine while nobody cuts wood (or the store is about to overflow), fields with the rest
    let catnip = food.free - (spent.catnip || 0);
    const refinePrice = game.workshop.get('advancedRefinement').researched ? 50 : 100;
    const full = food.stock >= 0.95 * food.cap;
    if (woodTarget && (!village.getJob('woodcutter').value || full)) {
      const short = woodTarget - (res('wood').value - (spent.wood || 0));
      const n = Math.min(Math.ceil(short / (1 + craftRatio(game, 'wood'))), Math.floor(catnip / refinePrice), MAX_REFINE);
      if (n > 0) { actions.push({ type: 'refine', n, price: refinePrice }); catnip -= n * refinePrice; }
    }
    if (unlocked('field')) {
      const meta = bld.getBuildingExt('field').meta;
      let price = priceOf(bldPrices(game, 'field'), 'catnip'), count = 0;
      // the wait-for-wood case keeps the catnip for refining
      const saving = woodTarget && !village.getJob('woodcutter').value && food.gate(0).safe && food.kittens > 0;
      while (!saving && count < 10 && price <= catnip) { catnip -= price; price *= meta.priceRatio; count++; }
      for (let i = 0; i < count; i++) actions.push({ type: 'build', name: 'field' });
    }

    // a smelter burns wood and minerals: it only runs while iron is short
    const smelter = bld.get('smelter');
    // while the temple or a trade for blueprints or titanium is short of gold, the smelter also runs for it
    const goldShort = game.workshop.get('goldOre').researched
      && (templeNext(game) && res('gold').value < priceOf(bldPrices(game, 'temple'), 'gold')
        || science.get('navigation').researched && res('gold').value < 15
          && (techShort(game, 'blueprint') > 0 || titaniumWanted(game)));
    const coal = coalShort(game, goal);   // smelters give coal as well
    const melt = goldShort || coal || ironWanted(game, goal) > res('iron').value;
    if (smelter.val && melt !== smelter.on > 0) actions.push({ type: 'smelter', on: melt });
    // smelters stall without a season of their input in stock
    const smelters = melt ? smelter.val : 0;
    for (const [r, each] of [['wood', 50], ['minerals', 100]]) {
      const keep = smelters * each;
      need[r] = need[r] > 0 ? need[r] + keep : Math.max(0, keep - res(r).value);
    }
    // what cannot be stored yet must not pull scholars
    // before theology, a tech over the science cap is no reason to fill the cap
    const cap = nextTech ? scienceCap(game, techPrices(game, science.get(nextTech))) : 0;
    const waits = DEEP_TECHS.includes(nextTech) && techPrice > cap && !science.get('theology').researched;
    const techBill = waits ? 0 : DEEP_TECHS.includes(nextTech) ? Math.min(techPrice, cap) : nextTech ? techPrice : 0;
    const bill = Math.max(techBill, goal ? priceOf(goal.prices, 'science') : 0, trade.science, gearScience) || civilPrice;
    // coal for the goal and for the next mansion's steel
    const steelAhead = Math.max(goal ? priceOf(goal.prices, 'steel') : 0,
      bld.get('mansion').unlocked ? priceOf(bldPrices(game, 'mansion'), 'steel') : 0);
    const coalNeed = game.workshop.getCraft('steel').unlocked ? Math.max(0, coalFor(game, steelAhead) - res('coal').value) : 0;
    planJobs(game, food, actions, { coal: coalNeed, science: bill, need, furs: fursWanted, paper: paperLots(game) > 0 });
    const kitten = chooseLeader(game);
    if (kitten) actions.push({ type: 'leader', kitten });
    return { actions, food, goal: goal && goal.name, key: goal && goal.key || null };
  }

  // Temple: slabs and plates from what the goal leaves over; its gold is held back from religion and trades.
  function planTemple(game, goal, spent, need, actions) {
    if (!templeNext(game)) return;
    const have = n => game.resPool.get(n).value - (spent[n] || 0);
    const prices = bldPrices(game, 'temple');
    if (affordable(game, prices, spent)) { actions.push({ type: 'build', name: 'temple' }); pay(prices, spent); return; }
    for (const [name, raw] of [['slab', 'minerals'], ['plate', 'iron']]) {
      const short = priceOf(prices, name) - have(name);
      if (short <= 0) continue;
      const each = priceOf(game.workshop.getCraftPrice(game.workshop.getCraft(name)), raw);
      const units = Math.ceil(short / (1 + craftRatio(game, name)));
      const keep = goal ? priceOf(goal.prices, raw) : 0;
      if (raw in need) need[raw] = Math.max(need[raw], keep + units * each - have(raw));
      const n = Math.min(units, Math.floor((have(raw) - keep) / each));
      if (n > 0) { actions.push({ type: 'craft', name, n }); pay([{ name: raw, val: n * each }], spent); }
    }
    // gold is not held for a price that does not fit the caps
    if (!overCap(game, prices).length) pay([{ name: 'gold', val: Math.max(0, Math.min(have('gold'), priceOf(prices, 'gold'))) }], spent);
  }

  // steel first (coal is the bottleneck), then plates, for a goal priced in them
  function planSteel(game, goal, spent, actions) {
    if (!goal || !game.bld.get('workshop').val) return;
    const spare = n => game.resPool.get(n).value - (spent[n] || 0) - priceOf(goal.prices, n);
    for (const name of ['steel', 'plate']) {
      const short = priceOf(goal.prices, name) - game.resPool.get(name).value;
      const craft = game.workshop.getCraft(name);
      if (short <= 0 || !craft.unlocked) continue;
      const prices = game.workshop.getCraftPrice(craft);
      const n = Math.min(Math.ceil(short / (1 + craftRatio(game, name))), ...prices.map(p => Math.floor(spare(p.name) / p.val)));
      if (n > 0) { actions.push({ type: 'craft', name, n }); pay(prices.map(p => ({ name: p.name, val: p.val * n })), spent); }
    }
  }

  // First trade ship: plates, scaffolds and beams from what the goal leaves over.
  function planShip(game, goal, spent, need, actions) {
    if (!shipWanted(game)) return;
    const spare = n => game.resPool.get(n).value - (spent[n] || 0) - (goal ? priceOf(goal.prices, n) : 0);
    const prices = shipPrices(game);
    if (prices.every(p => spare(p.name) >= p.val)) { actions.push({ type: 'craft', name: 'ship', n: 1 }); pay(prices, spent); return; }
    const make = (name, raw, short) => {
      if (short <= 0) return 0;
      const each = priceOf(game.workshop.getCraftPrice(game.workshop.getCraft(name)), raw);
      const units = Math.ceil(short / (1 + craftRatio(game, name)));
      const n = Math.max(0, Math.min(units, Math.floor(spare(raw) / each)));
      if (n > 0) { actions.push({ type: 'craft', name, n }); pay([{ name: raw, val: n * each }], spent); }
      return (units - n) * each;
    };
    make('plate', 'iron', priceOf(prices, 'plate') - spare('plate'));
    const beams = make('scaffold', 'beam', priceOf(prices, 'scaffold') - spare('scaffold'));
    const wood = make('beam', 'wood', beams - Math.max(0, spare('beam')));
    // only the first ship sends out woodcutters; the rest of the fleet is built from what is left over
    if (game.resPool.get('ship').value < 1) need.wood = Math.max(0, need.wood) + wood;
  }

  // Every religion upgrade is bought as soon as it can be paid, with the gold the temple leaves
  // (not Stained Glass). Praise when faith is about to overflow and nothing under the cap is being saved for.
  function planReligion(game, spent, actions) {
    const religion = game.religion, faith = game.resPool.get('faith');
    if (game.challenges.isActive('atheism') || !(faith.value > 0)) return;
    let saving = false;
    for (const u of religion.religionUpgrades) {
      if (u.name === 'stainedGlass' || religion.faith < u.faith || u.noStackable && u.val) continue;
      const controller = new com.nuclearunicorn.game.ui.ReligionBtnController(game);
      const prices = controller.getPrices(controller.initModel({ id: u.name }));
      if (affordable(game, prices, spent)) { actions.push({ type: 'religion', name: u.name }); pay(prices, spent); return; }
      if (prices.every(p => p.name === 'faith' ? p.val <= faith.maxValue : affordable(game, [p], spent))) saving = true;
    }
    if (!saving && faith.value >= 0.95 * faith.maxValue) actions.push({ type: 'praise' });
  }

  // Gold Ore, then trades that are worth their labour, then explorers for the races still unmet.
  // Returns the science still being saved for, and whether catpower is being kept for an exploration.
  function planTrade(game, goal, spent, need, actions) {
    const res = n => game.resPool.get(n), have = n => res(n).value - (spent[n] || 0);
    const out = { science: 0, saving: false };
    const explore = () => {
      if (have('manpower') >= 1000) { actions.push({ type: 'explore' }); pay([{ name: 'manpower', val: 1000 }], spent); }
      else out.saving = true;
    };
    const ore = game.workshop.get('goldOre');
    if (ore.unlocked && !ore.researched && game.bld.get('smelter').on && !overCap(game, ore.prices).length) {
      if (affordable(game, ore.prices, spent)) { actions.push({ type: 'upgrade', name: 'goldOre' }); pay(ore.prices, spent); }
      else {
        need.minerals = Math.max(need.minerals, priceOf(ore.prices, 'minerals') - have('minerals'));
        out.science = priceOf(ore.prices, 'science');
      }
    }
    const d = game.diplomacy, goldCost = d.getGoldCost(), catpower = d.getManpowerCost();
    // zebras only show up to an explorer once there is a ship; their titanium has no labour price, so they
    // come before the graded trades and, while titanium is wanted, most of the gold waits for them
    const zebras = d.get('zebras'), zebraTime = titaniumWanted(game);
    if (!zebras.unlocked && res('ship').value >= 1 && res('manpower').maxValue >= 1000) { explore(); return out; }
    if (zebraTime) {
      const buy = zebras.buys[0], price = buy.val * d.getTradeVolume();
      const short = price + (goal ? priceOf(goal.prices, 'slab') : 0) - have('slab');
      if (short > 0) {
        const each = craftCost(game, 'slab'), units = Math.ceil(Math.min(price, short) / (1 + craftRatio(game, 'slab')));
        const n = Math.max(0, Math.min(units, Math.floor(have('minerals') / each)));
        if (n > 0) { actions.push({ type: 'craft', name: 'slab', n }); pay([{ name: 'minerals', val: n * each }], spent); }
        need.minerals = Math.max(0, need.minerals) + (units - n) * each;
      } else if (have('gold') >= goldCost) {
        if (have('manpower') >= catpower) {
          actions.push({ type: 'trade', name: 'zebras', n: 1 });
          pay([{ name: 'gold', val: goldCost }, { name: 'manpower', val: catpower }, { name: 'slab', val: price }], spent);
        } else out.saving = true;
      }
    }
    const gold = have('gold') * (zebraTime ? 1 - settings.params.tradeReserve : 1);
    if (!res('gold').unlocked || gold < goldCost) return out;

    const wanted = ironWanted(game, goal);
    const volume = d.getTradeVolume(), season = game.calendar.getCurSeason().name;
    let best = null;
    for (const name of TRADE_RACES) {
      const race = d.get(name);
      if (!race.unlocked) continue;
      const buy = race.buys[0], cost = buy.val * volume * unitLabour(game, buy.name);
      let gain = 0;
      for (const sell of race.sells) {
        if (!TRADE_GOODS.includes(sell.name)) continue;
        const amount = sell.value * Math.min(1, d.getResourceTradeChance(sell, race))
          * (1 + (sell.seasons ? sell.seasons[season] : 0)) * (1 + d.getTradeRatio()) * volume;
        const room = (sell.name === 'iron' ? Math.min(wanted, res('iron').maxValue) : res(sell.name).maxValue) - res(sell.name).value;
        gain += Math.max(0, Math.min(amount, room)) * unitLabour(game, sell.name);
      }
      const score = cost > 0 ? gain * (1 + Math.min(race.standing, 0)) / cost : 0;
      if (score >= settings.params.minGain && (!best || score > best.score)) best = { name, score, buy };
    }
    // blueprints come as a bonus of any trade: when only they are missing, one is made even if it grades low
    const lizards = d.get('lizards');
    if (!best && !zebraTime && lizards.unlocked && techShort(game, 'blueprint') > 0) best = { name: 'lizards', buy: lizards.buys[0] };
    if (best) {
      const name = best.buy.name, price = best.buy.val * volume;
      const short = price - (have(name) - (goal ? priceOf(goal.prices, name) : 0));
      if (short > 0) need[name] = Math.max(need[name], Math.min(price, short));
      else if (have('manpower') >= catpower) {
        actions.push({ type: 'trade', name: best.name, n: 1 });
        pay([{ name: 'gold', val: goldCost }, { name: 'manpower', val: catpower }, { name, val: price }], spent);
        return out;
      }
    }
    if (TRADE_RACES.some(n => !d.get(n).unlocked) && res('manpower').maxValue >= 1000) explore();
    return out;
  }

  // Civil Service allows a leader: the earliest trait of params.leaderTraits, then the highest rank.
  function chooseLeader(game) {
    const village = game.village, leader = village.leader, list = settings.params.leaderTraits;
    if (!game.science.get('civil').researched) return null;
    if (game.challenges.isActive('anarchy') || game.science.getPolicy('theocracy').researched) return null;
    const place = k => { const i = list.indexOf(k.trait.name); return i < 0 ? list.length : i; };
    let best = leader;
    for (const k of village.sim.kittens) {
      if (!best || place(k) < place(best) || !leader && place(k) === place(best) && (k.rank || 0) > (best.rank || 0)) best = k;
    }
    return best && best !== leader ? best : null;
  }

  // Hunt as soon as one squad can go. While parchment waits for furs, the catpower is kept and spent
  // in one lot, so the furs reach the price before the kittens wear them out.
  function huntNow(game, fursWanted, spent) {
    const catpower = game.resPool.get('manpower'), price = 100 - game.getEffect('huntCatpowerDiscount');
    const left = catpower.value - (spent.manpower || 0);
    if (left < price) return false;
    if (!fursWanted || left >= 0.95 * catpower.maxValue) return true;
    const haul = Math.floor(left / price) * (40 + 32.5 * game.getEffect('hunterRatio'));
    return game.resPool.get('furs').value + haul >= fursWanted;
  }

  // Hunting gear as side purchases on the way to theology; returns the science still being saved for.
  function planGear(game, spent, need, actions) {
    let science = 0;
    if (!inChain(game) || !game.bld.get('workshop').val || !game.science.getPolicy('tradition').researched) return science;
    for (const name of HUNT_GEAR) {
      const up = game.workshop.get(name);
      if (!up.unlocked || up.researched || overCap(game, up.prices).length || actions.some(a => a.name === name)) continue;
      if (affordable(game, up.prices, spent)) { actions.push({ type: 'upgrade', name }); pay(up.prices, spent); continue; }
      for (const r in need) need[r] = Math.max(need[r], priceOf(up.prices, r) - (game.resPool.get(r).value - (spent[r] || 0)));
      science = Math.max(science, priceOf(up.prices, 'science'));
    }
    return science;
  }

  // Culture for the policy path and theology's manuscripts: buy the next policy, and until it fits the culture
  // cap put up amphitheatres whenever it can be paid (the goal is bought first).
  // Returns the furs still missing for parchment, if any.
  function planCulture(game, goal, spent, need, actions) {
    const res = n => game.resPool.get(n), have = n => res(n).value - (spent[n] || 0);
    const chain = inChain(game);
    const temple = templeWanted(game);
    const later = scriptTech(game);
    const lots = temple ? 0 : paperLots(game);
    const keep = lots && templeMore(game) ? priceOf(bldPrices(game, 'temple'), 'manuscript') : 0;
    const scripts = chain && game.science.getPolicy('tradition').researched ? manuscriptNeed(game, 0)
      : later ? manuscriptNeed(game, 0, priceOf(techPrices(game, game.science.get(later)), 'manuscript'))
      : temple ? manuscriptNeed(game, 0, priceOf(bldPrices(game, 'temple'), 'manuscript'))
      : lots ? manuscriptNeed(game, 0, paperManuscripts(game) + keep) : null;
    // monarchy would eat the culture the manuscripts are made of
    const name = POLICIES.find(n => !game.science.getPolicy(n).researched && (!chain || n === 'tradition')
      && (n !== 'fascism' || fascismOn));
    let amphi = false, capName = 'amphitheatre';
    const bld = game.bld.get(capName);
    const policy = name && game.science.getPolicy(name);
    if (policy && policy.unlocked && !policy.blocked) {
      if (affordable(game, policy.prices, spent)) { actions.push({ type: 'policy', name }); pay(policy.prices, spent); }
      else if (name === 'fascism') {
        const price = priceOf(policy.prices, 'culture');
        const raise = price > res('culture').maxValue && cultureRaise(game, price, false);
        if (raise) { amphi = true; capName = raise.name; }
      } else amphi = bld.unlocked && !(bld.val && priceOf(policy.prices, 'culture') <= res('culture').maxValue);
    }
    const forFascism = amphi && name === 'fascism';
    // while manuscripts wait for culture, an amphitheatre cheaper in parchment than they are is worth it
    if (!forFascism && scripts && bld.unlocked && scripts.culture > res('culture').value) {
      amphi = priceOf(bldPrices(game, 'amphitheatre'), 'parchment') <= scripts.parchment;
    }
    const craftable = n => game.workshop.getCraft(n).unlocked && game.bld.get('workshop').val;

    let parchment = 0;
    if (amphi) {
      const prices = bldPrices(game, capName);
      parchment = priceOf(prices, 'parchment');
      if (parchment <= res('parchment').value || !craftable('parchment')) {
        // the rest of the price is mined and cut even if the goal does not ask for it
        for (const r in need) need[r] = Math.max(need[r], priceOf(prices, r) - have(r));
        if (affordable(game, prices, spent)) { actions.push({ type: 'build', name: capName }); pay(prices, spent); parchment = 0; }
      }
    }
    if (scripts && scripts.n && craftable('manuscript')) {
      const n = Math.min(scripts.n, Math.floor(have('culture') / priceOf(scripts.price, 'culture')),
        Math.floor((have('parchment') - parchment) / priceOf(scripts.price, 'parchment')));
      if (n > 0) {
        actions.push({ type: 'craft', name: 'manuscript', n });
        pay(scripts.price.map(p => ({ name: p.name, val: p.val * n })), spent);
      }
    }
    const freeScience = () => have('science') - (goal ? priceOf(goal.prices, 'science') : 0);
    if (lots) {
      const price = game.workshop.getCraftPrice(game.workshop.getCraft('compedium'));
      const n = Math.min(lots, Math.floor((have('manuscript') - keep) / priceOf(price, 'manuscript')),
        Math.floor(freeScience() / priceOf(price, 'science')));
      if (n > 0 && craftable('compedium')) {
        actions.push({ type: 'craft', name: 'compedium', n });
        pay(price.map(p => ({ name: p.name, val: p.val * n })), spent);
      }
    }
    // blueprints only from the compendiums no pending tech asks for: trading them is cheaper
    const prints = techShort(game, 'blueprint');
    if (prints && craftable('blueprint')) {
      const price = game.workshop.getCraftPrice(game.workshop.getCraft('blueprint'));
      const owed = TECHS.map(n => game.science.get(n)).filter(t => t.unlocked && !t.researched && !skipTech(t.name))
        .reduce((sum, t) => sum + priceOf(techPrices(game, t), 'compedium'), 0);
      const n = Math.min(Math.ceil(prints / (1 + craftRatio(game, 'blueprint'))),
        Math.floor((have('compedium') - owed) / priceOf(price, 'compedium')),
        Math.floor(freeScience() / priceOf(price, 'science')));
      if (n > 0) {
        actions.push({ type: 'craft', name: 'blueprint', n });
        pay(price.map(p => ({ name: p.name, val: p.val * n })), spent);
      }
    }
    // parchment made now is only used from the next cycle on
    const short = parchment + (scripts ? scripts.parchment : 0) - res('parchment').value;
    if (short <= 0 || !craftable('parchment')) return 0;
    const wanted = Math.ceil(short / (1 + craftRatio(game, 'parchment')));
    const furs = priceOf(game.workshop.getCraftPrice(game.workshop.getCraft('parchment')), 'furs');
    const n = Math.max(0, Math.min(wanted, Math.floor((have('furs') - FURS_KEPT) / furs)));
    if (n > 0) { actions.push({ type: 'craft', name: 'parchment', n }); pay([{ name: 'furs', val: n * furs }], spent); }
    // on the way to theology the whole need is named, so catpower is spent in big lots
    return n < wanted ? (chain || temple || later || lots || forFascism ? (wanted - n) * furs : furs) + FURS_KEPT : 0;
  }

  function planJobs(game, food, actions, goal) {
    const village = game.village, n = food.kittens;
    if (!n) return;
    const job = name => village.getJob(name);
    const res = name => game.resPool.get(name);
    const names = ['farmer', 'woodcutter', 'miner', 'scholar', 'hunter', 'priest', 'geologist'];
    const have = names.map(x => job(x).value);
    const lux = luxury(game, food, 0), farmers = food.farmers;
    const hunters = Math.min(Math.max(goal.furs ? Math.max(lux.hunters, lux.floor) : lux.hunters,
      goal.paper ? Math.round(PAPER_SHARE * n) : 0), n - farmers);
    const priests = job('priest').unlocked && !game.challenges.isActive('atheism')
      ? Math.min(n - farmers - hunters, Math.round(settings.params.faithShare * n)) : 0;
    const rest = n - farmers - hunters - priests;

    // hands in proportion to missing amount x labour price, so everything is ready at about the same time
    const missing = { wood: goal.need.wood, minerals: goal.need.minerals, science: goal.science ? goal.science - res('science').value : 0,
      coal: goal.coal };
    const open = r => job(JOB[r]).unlocked && res(r).value < res(r).maxValue;
    const list = ['wood', 'minerals', 'science', 'coal'];
    let weight = list.map(r => open(r) && missing[r] > 0 ? missing[r] * unitLabour(game, r) : 0);
    if (!weight.some(w => w > 0)) weight = list.map(r => r !== 'science' && open(r) ? 1 : 0);
    const total = weight.reduce((a, b) => a + b, 0);
    const share = weight.map(w => total ? w / total : 0);
    if (share[2] > 0 && share[2] < settings.params.scienceFloor && total > weight[2]) {
      const k = (1 - settings.params.scienceFloor) / (1 - share[2]);
      share[0] *= k; share[1] *= k; share[3] *= k; share[2] = settings.params.scienceFloor;
    }
    const exact = share.map(x => x * rest), count = exact.map(Math.floor);
    let left = total ? rest - count.reduce((a, b) => a + b, 0) : 0;
    while (left-- > 0) {
      let top = -1;
      for (let i = 0; i < 4; i++) if (share[i] > 0 && (top < 0 || exact[i] - count[i] > exact[top] - count[top])) top = i;
      count[top]++;
    }
    const want = [n - hunters - priests - count.reduce((a, b) => a + b, 0), count[0], count[1], count[2], hunters, priests, count[3]];
    if (!food.canFarm) want[0] = 0;

    const idle = village.getFreeKittens();
    const emergency = food.canFarm && have[0] < farmers;
    let moved = 0;
    for (let i = 0; i < names.length; i++) moved += Math.abs(want[i] - have[i]);
    const due = now(game) - mem.lastMoveAt >= settings.params.jobDwell && moved / 2 / n > settings.params.jobDeadband;

    const removes = [], assigns = [];
    let pool = idle;
    if (due) {
      for (let i = 0; i < names.length; i++) if (have[i] > want[i]) { removes.push([names[i], have[i] - want[i]]); pool += have[i] - want[i]; }
    } else if (emergency) {
      // food cannot wait: pull just enough hands from the other jobs
      let short = farmers - have[0] - pool;
      for (let i = 1; i < names.length && short > 0; i++) {
        const k = Math.min(short, have[i]);
        if (k > 0) { removes.push([names[i], k]); pool += k; short -= k; }
      }
    }
    for (let i = 0; i < names.length && pool > 0; i++) {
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
    fleet(game, a) { mem.fleet = a.ships; mem.fleetNeed = a.need; },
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
      if (controller.buyItem(model, {}).itemBought) { log('tech ' + a.name); state.msYears[a.name] = game.calendar.year; }
    },
    build(game, a) {
      if (buyBuilding(game, a.name).itemBought && a.name !== 'field') log('build ' + a.name);
    },
    upgrade(game, a) {
      const controller = new com.nuclearunicorn.game.ui.UpgradeButtonController(game);
      const model = controller.fetchModel({ id: a.name });
      if (controller.buyItem(model, {}).itemBought) { log('upgrade ' + a.name); state.msYears[a.name] = game.calendar.year; }
    },
    policy(game, a) {
      const controller = new classes.ui.PolicyBtnController(game);
      const model = controller.fetchModel({ id: a.name });
      if (!POLICIES.includes(a.name)) return;   // never anything off the fixed list
      // boughtByQueue skips the "are you sure?" window, as the game's own queue does
      if (controller.buyItem(model, { boughtByQueue: true }).itemBought) log('policy ' + a.name);
    },
    leader(game, a) { game.village.makeLeader(a.kitten); log('leader ' + a.kitten.trait.name); },
    craft(game, a) { game.workshop.craft(a.name, a.n); },
    hunt(game) { game.village.huntAll(); },
    trade(game, a) {
      const race = game.diplomacy.get(a.name);
      // tradeMultiple charges the price; trade() does not
      if (!race.unlocked || !game.diplomacy.hasMultipleResources(race, a.n)) return;
      game.diplomacy.tradeMultiple(race, a.n);
      log('trade ' + a.name);
    },
    smelter(game, a) {
      const controller = new classes.ui.btn.BuildingBtnModernController(game);
      const model = controller.fetchModel({ building: 'smelter' });
      if (a.on) controller.onAll(model); else controller.offAll(model);
      log('smelter ' + (a.on ? 'on' : 'off'));
    },
    explore(game) {
      const controller = new classes.trade.ui.SendExplorersButtonController(game);
      const model = controller.fetchModel({ name: 'explore', prices: [{ name: 'manpower', val: 1000 }] });
      if (controller.buyItem(model, {}).itemBought) log('explore');
    },
    religion(game, a) {
      const controller = new com.nuclearunicorn.game.ui.ReligionBtnController(game);
      const model = controller.fetchModel({ id: a.name });
      if (controller.buyItem(model, {}).itemBought) log('religion ' + a.name);
    },
    praise(game) { game.religion.praise(); },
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
    state.target = plan.goal ? { name: plan.goal } : null;
    mem.goal = plan.key;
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
