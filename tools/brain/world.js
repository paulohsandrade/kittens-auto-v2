// Reads the game by type into uniform data (CONTRATOS.md, "Mundo"). Read only; no item names here.
(function (g) {
const DATA = typeof module !== 'undefined' ? require('./data') : g.DATA;
const ONE_OFF = 1;                                   // price growth of something bought once

// production per tick with the village replaced by one whose job output is `jobs`
function perTick(game, name, jobs) {
  const village = Object.create(game.village);
  village.resourceProduction = jobs;
  const view = Object.create(game);
  view.village = village;
  return game.calcResourcePerTick.call(view, name);
}

function readRes(game) {
  const v = game.village, res = {};
  const happy = v.happiness + (v.happiness - 1) * game.getEffect('happinessKittenProductionRatio');
  for (const r of game.resPool.resources) {
    const name = r.name, out = { stock: r.value, cap: r.maxValue || Infinity, base: 0, perWorker: 0, job: null };
    res[name] = out;
    const job = v.jobs.find(j => j.unlocked && j.modifiers && j.modifiers[name] > 0);
    if (job) out.job = job.name;
    if (!r.calculatePerTick) continue;
    const idle = perTick(game, name, {});
    out.base = idle + game.getResourcePerTickConvertion(name);
    if (!job) continue;
    out.perWorker = job.value > 0
      ? (game.calcResourcePerTick(name) - idle) / job.value
      : perTick(game, name, { [name]: job.modifiers[name] * happy }) - idle;
  }
  return res;
}

const controllers = new WeakMap();
function controller(game, Type) {
  let mine = controllers.get(game);
  if (!mine) controllers.set(game, mine = new Map());
  let c = mine.get(Type);
  if (!c) mine.set(Type, c = new Type(game));
  return c;
}
const priced = (game, Type, meta, options) => controller(game, Type).getPrices({ metadata: meta, options });

function action(acts, kind, n, fields) {
  const id = kind + ':' + n;
  acts[id] = Object.assign({
    id, kind, n, have: 0, done: false, open: false, repeat: false,
    prices: [], grow: ONE_OFF, effects: {}, makes: null, opens: []
  }, fields);
  acts[id].prices = acts[id].prices.map(p => ({ name: p.name, val: p.val }));
  acts[id].effects = Object.assign({}, acts[id].effects);
  return acts[id];
}

// bought once: techs, policies, upgrades, perks
function researches(game, acts, kind, list, Type) {
  for (const m of list) {
    action(acts, kind, m.name, {
      have: m.researched ? 1 : 0, done: !!m.researched,
      open: !!m.unlocked && !m.researched && !m.blocked,
      prices: priced(game, Type, m, { id: m.name }), effects: m.effects
    });
  }
}

function tradeYield(game, race) {
  const d = game.diplomacy, season = game.calendar.getCurSeason().name, makes = {};
  const ratio = 1 + d.getTradeRatio() + d.calculateTradeBonusFromPolicies(race.name, game);
  const volume = d.getTradeVolume(), mood = 1 + race.energy * 0.02;
  // a hostile race fails a share of the trades; a friendly one pays 25% more on a share of them
  const standing = d.getFinalStanding(race);
  const success = 1 + Math.max(Math.min(standing, 0), -1), bonus = 1 + 0.25 * Math.min(Math.max(standing, 0), 1);
  for (const s of race.sells) {
    const chance = Math.max(Math.min(d.getResourceTradeChance(s, race), 1), 0);
    if (!chance) continue;
    const inSeason = 1 + (s.seasons ? s.seasons[season] : 0);
    makes[s.name] = (makes[s.name] || 0) + chance * s.value * inSeason * ratio * mood * volume * success * bonus;
  }
  const of = c => c.base + c.per * game.resPool.get(c.of).value;
  for (const x of DATA.trade.extra) {
    if (x.race !== race.name) continue;
    const boost = 1 + game.getEffect(x.boost.effect) * game.bld.getBuildingExt(x.boost.building).meta.effects[x.boost.of];
    makes[x.name] = (makes[x.name] || 0) + Math.min(of(x.chance), 1) * of(x.amount) * boost * volume * success;
  }
  return makes;
}

function huntYield(game) {
  const skill = game.getEffect(DATA.hunt.skill.effect) + game.village.getEffectLeader(DATA.hunt.skill.leader, 0);
  const of = c => c.base + c.per * skill, makes = {};
  for (const x of DATA.hunt.drops) makes[x.name] = of(x.chance) * of(x.amount);
  return makes;
}

function readActs(game, res) {
  const ui = com.nuclearunicorn.game.ui, acts = {};
  const bld = game.bld, science = game.science, workshop = game.workshop;
  const religion = game.religion, space = game.space, diplomacy = game.diplomacy;

  for (const data of bld.buildingsData) {
    const m = bld.get(data.name), meta = bld.getBuildingExt(data.name).meta;
    action(acts, 'b', data.name, {
      have: m.val, repeat: true,
      open: !!(m.unlocked || m.unlockable === true || m.defaultUnlockable === true),
      prices: bld.getPrices(data.name), grow: bld.getPriceRatio(data.name), effects: meta.effects
    });
  }
  researches(game, acts, 't', science.techs, ui.TechButtonController);
  researches(game, acts, 'p', science.policies, classes.ui.PolicyBtnController);
  researches(game, acts, 'u', workshop.upgrades, ui.UpgradeButtonController);
  researches(game, acts, 'k', game.prestige.perks, classes.ui.PrestigeBtnController);

  const worship = DATA.roles.worship;
  for (const m of religion.religionUpgrades) {
    action(acts, 'r', m.name, {
      have: m.val, done: m.val > 0, repeat: !m.noStackable,
      open: religion[worship] >= m[worship] && !m.val,
      prices: priced(game, ui.ReligionBtnController, m, { id: m.name }), effects: m.effects
    });
  }

  for (const c of workshop.crafts) {
    action(acts, 'x', c.name, {
      have: res[c.name] ? res[c.name].stock : 0, repeat: true, open: !!c.unlocked,
      prices: workshop.getCraftPrice(c), makes: { [c.name]: 1 + game.getResCraftRatio(c.name) }
    });
  }

  for (const m of space.programs) {
    action(acts, 'sm', m.name, {
      have: m.val, done: m.val > 0, open: !!m.unlocked && !m.val,
      prices: priced(game, ui.SpaceProgramBtnController, m, { id: m.name }), effects: m.effects
    });
  }
  for (const planet of space.planets) {
    for (const m of planet.buildings) {
      action(acts, 'sp', m.name, {
        have: m.val, repeat: true, open: !!planet.unlocked && !!m.unlocked,
        prices: priced(game, classes.ui.space.PlanetBuildingBtnController, m, { id: m.name }),
        grow: m.priceRatio || 1.15, effects: m.effects
      });
    }
  }

  const Embassy = DATA.embassyButton.reduce((o, k) => o[k], classes);
  const cost = DATA.trade.cost, volume = diplomacy.getTradeVolume();
  for (const race of diplomacy.races) {
    const buy = race.buys[0];
    action(acts, 'tr', race.name, {
      repeat: true, open: !!race.unlocked,
      prices: [
        { name: cost.catpower, val: diplomacy.getManpowerCost() },
        { name: cost.money, val: diplomacy.getGoldCost() },
        { name: buy.name, val: buy.val * volume }
      ],
      makes: tradeYield(game, race)
    });
    // the game has no embassy button for races without embassyPrices (game.js getUnlockedEmbassy)
    if (race.embassyPrices) action(acts, 'em', race.name, {
      have: race.embassyLevel, repeat: true, open: !!race.unlocked, grow: 1.15,
      prices: controller(game, Embassy)
        .fetchModel({ race, prices: race.embassyPrices }).prices
    });
  }

  const hunt = DATA.hunt.cost;
  const huntPrice = hunt.val - game.getEffect(hunt.discount);
  action(acts, 'h', 'um', {
    repeat: true, open: res[hunt.name].cap >= huntPrice,
    prices: [{ name: hunt.name, val: huntPrice }], makes: huntYield(game)
  });
  action(acts, 'ex', 'um', {
    repeat: true, prices: DATA.explore.prices,
    open: DATA.explore.prices.every(p => res[p.name].cap >= p.val) && diplomacy.races.some(r => !r.unlocked && !r.hidden)
  });
  return acts;
}

// conditions of data.js: extra requirements by kind, and which act each one belongs to
function applyNeeds(acts) {
  for (const a of Object.values(acts)) {
    for (const need of DATA.needs[a.kind] || []) {
      if (a.open) acts[need].opens.push(a.id);
      a.open = a.open && acts[need].done;
    }
  }
}

function link(game, acts) {
  const add = (from, unlocks) => {
    if (!unlocks) return;
    for (const [field, kind] of Object.entries(DATA.unlockKinds)) {
      for (const n of unlocks[field] || []) {
        const id = kind + ':' + n;
        if (acts[id] && !from.opens.includes(id)) from.opens.push(id);
      }
    }
    for (const p of unlocks.planet || []) {
      for (const m of game.space.planets.find(q => q.name === p).buildings) add(from, { spaceBuilding: [m.name] });
    }
  };
  const lists = {
    t: game.science.techs, p: game.science.policies, u: game.workshop.upgrades, k: game.prestige.perks,
    r: game.religion.religionUpgrades, sm: game.space.programs, tr: game.diplomacy.races,
    sp: game.space.planets.flatMap(p => p.buildings)
  };
  for (const [kind, list] of Object.entries(lists)) {
    for (const m of list) if (acts[kind + ':' + m.name]) add(acts[kind + ':' + m.name], m.unlocks);
  }
  for (const data of game.bld.buildingsData) add(acts['b:' + data.name], game.bld.getBuildingExt(data.name).meta.unlocks);
}

function read(game) {
  // getResProduction() would rebuild this cache and move the leader: wait for the game's own cycle
  if (!game.village.resourceProduction) return null;
  const res = readRes(game), acts = readActs(game, res), v = game.village;
  const movable = v.jobs.filter(j => !DATA.manualJobs.includes(j.name)).reduce((s, j) => s + j.value, 0);
  applyNeeds(acts);
  link(game, acts);
  return {
    year: game.calendar.year, kittens: v.sim.kittens.length, maxKittens: v.sim.maxKittens,
    free: v.getFreeKittens() + movable, res, acts
  };
}

const WORLD = { read };
if (typeof module !== 'undefined') module.exports = WORLD; else g.WORLD = WORLD;
})(this);
