// V4 F4.1: what the Moon chain costs from this save and how long today's city takes to make it. Only reads.
(() => {
  const g = game, E = n => g.getEffect(n);
  const RAW = ['catnip', 'wood', 'minerals', 'iron', 'coal', 'titanium', 'gold', 'oil', 'uranium', 'science', 'culture', 'manpower', 'starchart', 'unobtainium', 'furs'];
  const need = {}, craft = {}, list = [], done = {};
  const add = (name, val, t = need) => {
    if (RAW.includes(name)) { t[name] = (t[name] || 0) + val; return; }
    if (t === need) craft[name] = (craft[name] || 0) + val;
    const n = val / (1 + g.getResCraftRatio(name));
    for (const p of g.workshop.getCraftPrice(g.workshop.getCraft(name))) add(p.name, p.val * n, t);
  };
  const tech = name => {
    const t = g.science.get(name);
    if (t.researched || done[name]) return;
    done[name] = true;
    for (const u of g.science.techs) if (u.unlocks && (u.unlocks.tech || []).includes(name)) tech(u.name);
    list.push(name);
    for (const p of t.prices) add(p.name, p.val);
  };
  ['electronics', 'rocketry', 'nuclearFission', 'particlePhysics', 'metaphysics'].forEach(tech);
  for (const n of ['orbitalLaunch', 'moonMission']) {
    const p = g.space.getProgram(n);
    if (!p.val) { list.push(n); for (const q of p.prices) add(q.name, q.val); }
  }
  const buildings = (m, target) => {
    for (let i = m.val; i < target; i++) for (const p of m.prices) add(p.name, p.val * Math.pow(m.priceRatio || 1.15, i));
    if (target > m.val) list.push(m.name + ' x' + (target - m.val));
  };
  buildings(g.bld.get('oilWell'), 36);
  buildings(g.bld.get('reactor'), 2);
  buildings(g.bld.get('accelerator'), 1);
  buildings(g.space.getBuilding('moonOutpost'), 1);
  // yearly production (4000 ticks a year), gross: what converters eat is small next to what the jobs make
  const year = n => Math.max(0, g.getResourcePerTick(n, false)) * 4000;
  const rate = {};
  // iron, coal and gold hang on the smelters: the script switches them, so only a save with all of them on counts
  const smelter = g.bld.get('smelter'), smelting = smelter.on === smelter.val;
  for (const n of ['iron', 'coal', 'gold']) rate[n] = smelting ? year(n) : null;
  rate.culture = year('culture');
  // job materials: what one kitten in that job makes, so the whole city can be counted on it
  const count = n => (g.village.getJob(n) || {}).value || 0;
  const per = (job, n) => count(job) ? year(n) / count(job) : null;
  rate.wood = per('woodcutter', 'wood');
  rate.minerals = per('miner', 'minerals');
  rate.science = per('scholar', 'science');
  rate.manpower = per('hunter', 'manpower');
  // not produced yet: 36 wells without pumpjack or paragon; one accelerator (it eats titanium)
  rate.oil = 36 * .02 * 4000 * (1 + E('oilWellRatio'));
  rate.uranium = .0025 * 4000;
  // only the lunar outpost makes it, so it comes last and needs uranium of its own (not counted)
  rate.unobtainium = .007 * 4000;
  // hunts: 80 + 65 x hunter ratio furs per 100 manpower, on average half of it
  const furPerHunt = (80 + 65 * E('hunterRatio')) / 2;
  rate.furs = rate.manpower === null ? null : rate.manpower / 100 * furPerHunt;
  // zebra trade: 15 gold, 50 catpower, 50 slab each; titanium chance 15% + 0.35% per ship
  const ships = g.resPool.get('ship').value;
  const perTrade = Math.min(1, .15 + ships * .0035) * (1.5 + ships * .03) * (1 + E('tradeRatio'));
  rate.titanium = rate.gold === null ? null : rate.gold / 15 * perTrade;   // gold is what limits the trades
  // astronomical events only (400 days a year), no satellites
  rate.starchart = Math.min(1, .0025 + E('starEventChance')) * 400;
  // what the city has unlocked and does not use: geologists, their two drills, calciners with oxidation
  const cost = prices => { const t = {}; for (const p of prices) add(p.name, p.val, t); return t; };
  const upgrades = {};
  for (const n of ['miningDrill', 'geodesy', 'oxidation']) {
    const u = g.workshop.get(n);
    if (!u.researched) for (const [k, v] of Object.entries(cost(u.prices))) upgrades[k] = (upgrades[k] || 0) + v;
  }
  const boost = (1 + g.prestige.getParagonProductionRatio()) * (1 + g.religion.getSolarRevolutionRatio()) * g.village.happiness;
  // one geologist a year with both drills (.015 + .010 + .0075 a tick); skill not counted
  const perGeo = ['coalJobRatio', 'coalGlobalRatio', 'coalRatio', 'coalRatioReligion', 'coalSuperRatio']
    .reduce((m, e) => m * (1 + E(e)), .0325 * 4000 * boost);
  const lever = { upgrades, calciner: cost(g.bld.get('calciner').prices), perGeo,
    auto: smelting && smelter.on ? rate.iron / (smelter.on * .02 * 4000) : null };
  return { lever, year: g.calendar.year, kittens: g.village.getKittens(), list, need, craft, rate, ships,
    free: g.village.getKittens() - count('farmer') - count('priest'),
    sciMax: g.resPool.get('science').maxValue, has: Object.fromEntries(Object.keys(need).map(n => [n, (g.resPool.get(n) || {}).value || 0])) };
})()
