// Reads the game by type into uniform data (CONTRATOS.md, "Mundo" and "E se"). Read only; no item names here.
(function (g) {
const DATA = typeof module !== 'undefined' ? require('./data') : g.DATA;
const FIXED = 1;                                     // price growth of something bought once

// production per tick with the village replaced by one whose job output is `jobs`
function perTick(game, name, jobs) {
  const village = Object.create(game.village);
  village.resourceProduction = jobs;
  const view = Object.create(game);
  view.village = village;
  return game.calcResourcePerTick.call(view, name);
}

// production of the first worker of a job that puts `modifier` of resource `name`
function perOne(game, name, modifier) {
  const h = game.village.happiness;
  const happy = h + (h - 1) * game.getEffect('happinessKittenProductionRatio');
  return perTick(game, name, { [name]: modifier * happy }) - perTick(game, name, {});
}

// production without jobs and of one worker (job: the village's job object, if any)
function rates(game, name, job) {
  const idle = perTick(game, name, {});
  const out = { base: idle + game.getResourcePerTickConvertion(name), perWorker: 0 };
  if (job) {
    out.perWorker = job.value > 0
      ? (game.calcResourcePerTick(name) - idle) / job.value
      : perOne(game, name, job.modifiers[name]);
  }
  return out;
}

// the same averaged over the seasons in normal weather; null when the season does not change the resource
function yearRates(game, name, job) {
  const seasons = game.calendar.seasons;
  if (!seasons.some(s => s.modifiers[name])) return null;
  const out = { base: 0, perWorker: 0 };
  seasons.forEach((s, i) => {
    const calendar = Object.create(game.calendar);
    calendar.season = i;
    calendar.weather = null;
    const view = Object.create(game);
    view[DATA.clock] = calendar;
    const r = rates(view, name, job);
    out.base += r.base / seasons.length;
    out.perWorker += r.perWorker / seasons.length;
  });
  return out;
}

function readRes(game) {
  const v = game.village, res = {};
  for (const r of game.resPool.resources) {
    const name = r.name, out = { stock: r.value, cap: r.maxValue || Infinity, base: 0, perWorker: 0, job: null };
    res[name] = out;
    const job = v.jobs.find(j => j.unlocked && j.modifiers && j.modifiers[name] > 0);
    if (job) out.job = job.name;
    if (!r.calculatePerTick) continue;
    Object.assign(out, rates(game, name, job));
    out.year = yearRates(game, name, job);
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

// prices of the next unit, each with how much THAT price grows when one more is bought
const growing = (now, after) => now.map(p => {
  const q = after.find(x => x.name === p.name);
  return { name: p.name, val: p.val, grow: q && p.val ? q.val / p.val : FIXED };
});

// for anything priced by a button controller: ask it again about a derived copy with one more unit
function unitPrices(game, Type, meta) {
  const more = Object.create(meta);
  more.val = meta.val + 1;
  return growing(priced(game, Type, meta, { id: meta.name }), priced(game, Type, more, { id: meta.name }));
}

function action(acts, kind, n, fields) {
  const id = kind + ':' + n;
  acts[id] = Object.assign({
    id, kind, n, have: 0, done: false, open: false, repeat: false,
    prices: [], effects: {}, makes: null, opens: [], gives: {}, swap: null
  }, fields);
  acts[id].prices = acts[id].prices.map(p => ({ name: p.name, val: p.val, grow: p.grow || FIXED }));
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
  for (const x of DATA.trade.always) {
    const chance = d[x.chance](race);
    if (chance <= 0) continue;
    const amount = x.amount.base + x.amount.perRatio * ratio;
    makes[x.name] = Math.min(chance, 1) * (x.overflow ? Math.max(chance, 1) : 1) * amount * success;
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

// effects of one unit today, from the live stage: BuildingMeta's cached copy can hold a replaced object
const effectsNow = meta => {
  const s = meta.stages && meta.stages[meta.stage || 0];
  return (s && s.effects) || meta.effects || {};
};

// copy of a meta that calculateEffects/action may write into without touching the game
const cloneMeta = (meta, extra) => Object.assign({}, meta, {
  effects: Object.assign({}, meta.effects),
  stages: meta.stages && meta.stages.map(s => Object.assign({}, s, s.effects && { effects: Object.assign({}, s.effects) }))
}, extra);

// selling a building to rebuild it in its next stage. Read on a derived copy: nothing is sold
function nextStage(game, acts, name, have, open) {
  const ext = game.bld.getBuildingExt(name), meta = ext.meta;
  const next = (meta.stage || 0) + 1;
  if (!meta.stages || next >= meta.stages.length) return;
  const copy = cloneMeta(meta, { stage: next, val: 0, on: 0 });
  if (copy.calculateEffects) copy.calculateEffects(copy, game);
  // bonuses the building only adds in its per tick action (nothing to consume with 0 units)
  if (copy.action) copy.action(copy, game);
  const fresh = new classes.BuildingMeta(copy);
  const one = fresh.get('effects') || {}, now = effectsNow(meta), effects = {};
  for (const k of Object.keys(Object.assign({}, now, one))) effects[k] = (one[k] || 0) - have * (now[k] || 0);
  action(acts, 'st', name, {
    open: open && !!meta.stages[next].stageUnlocked,
    prices: growing(game.bld.getPricesWithAccessor(fresh), game.bld.getPricesWithAccessor(fresh, 1)),
    effects, swap: { id: 'b:' + name, effects: Object.assign({}, one) }
  });
}

function readActs(game, res) {
  const ui = com.nuclearunicorn.game.ui, acts = {};
  const bld = game.bld, science = game.science, workshop = game.workshop;
  const religion = game.religion, space = game.space, diplomacy = game.diplomacy;

  for (const data of bld.buildingsData) {
    const m = bld.get(data.name);
    const open = !!(m.unlocked || m.unlockable === true || m.defaultUnlockable === true);
    action(acts, 'b', data.name, {
      have: m.val, repeat: true, open,
      prices: growing(bld.getPrices(data.name), bld.getPrices(data.name, 1)),
      effects: effectsNow(bld.getBuildingExt(data.name).meta)
    });
    nextStage(game, acts, data.name, m.val, open);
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
      prices: unitPrices(game, ui.ReligionBtnController, m), effects: m.effects
    });
  }

  const tiers = { zu: [religion.zigguratUpgrades, ui.ZigguratBtnController], tu: [religion.transcendenceUpgrades, classes.ui.TranscendenceBtnController] };
  for (const [kind, [list, Type]] of Object.entries(tiers)) {
    const base = DATA.needsBuilding[kind];
    for (const m of list) {
      action(acts, kind, m.name, {
        have: m.val, repeat: true, open: !!m.unlocked && (!base || bld.get(base).on > 0),
        prices: unitPrices(game, Type, m), effects: m.effects
      });
    }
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
        prices: unitPrices(game, classes.ui.space.PlanetBuildingBtnController, m), effects: m.effects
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
    if (!race.embassyPrices) continue;
    const more = Object.create(race);
    more.embassyLevel = race.embassyLevel + 1;
    const embassy = r => controller(game, Embassy).fetchModel({ race: r, prices: race.embassyPrices }).prices;
    action(acts, 'em', race.name, {
      have: race.embassyLevel, repeat: true, open: !!race.unlocked,
      prices: growing(embassy(race), embassy(more))
    });
  }

  const hunt = DATA.hunt.cost;
  const huntPrice = hunt.val - game.getEffect(hunt.discount);
  action(acts, 'h', 'um', {
    repeat: true, open: res[hunt.name].cap >= huntPrice,
    prices: [{ name: hunt.name, val: huntPrice }], makes: huntYield(game)
  });
  // explorers find any closed race that is not hidden, and a hidden one once its condition holds
  const pool = name => game.resPool.get(name);
  const met = c => (!c.res || pool(c.res).value >= c.min) && (!c.cap || pool(c.cap).maxValue > c.capOver) &&
    (!c.act || acts[c.act].done);
  const known = DATA.explore.races;
  const closed = diplomacy.races.filter(r => !r.unlocked);
  action(acts, 'ex', 'um', {
    repeat: true, prices: DATA.explore.prices,
    open: DATA.explore.prices.every(p => res[p.name].cap >= p.val) &&
      closed.some(r => !r.hidden || (!!known[r.name] && met(known[r.name]))),
    opens: closed.filter(r => !r.hidden || known[r.name]).map(r => 'tr:' + r.name)
  });
  return acts;
}

// conditions of data.js: extra requirements by kind
function applyNeeds(acts) {
  for (const a of Object.values(acts)) {
    for (const need of DATA.needs[a.kind] || []) {
      if (a.open) acts[need].opens.push(a.id);
      a.open = a.open && acts[need].done;
    }
  }
}

// fills `opens` and returns who signals each act: { [id]: [ids] }, planets apart from their buildings
function link(game, acts, res) {
  const signals = { act: {}, planet: {} };
  const signal = (from, id, group) => {
    if (!acts[id]) return;
    if (!from.opens.includes(id)) from.opens.push(id);
    const list = signals[group][id] = signals[group][id] || [];
    if (!list.includes(from.id)) list.push(from.id);
  };
  const add = (from, unlocks) => {
    if (!unlocks) return;
    for (const s of unlocks.stages || []) signal(from, 'st:' + s.bld, 'act');
    for (const name of unlocks.jobs || []) {
      for (const [r, modifier] of Object.entries(game.village.getJob(name).modifiers || {})) {
        if (modifier <= 0 || !res[r]) continue;
        from.gives[r] = { job: name, perWorker: res[r].job === name ? res[r].perWorker : perOne(game, r, modifier) };
      }
    }
    for (const [field, kind] of Object.entries(DATA.unlockKinds)) {
      for (const n of unlocks[field] || []) signal(from, kind + ':' + n, 'act');
    }
    for (const p of unlocks.planet || []) {
      for (const m of game.space.planets.find(q => q.name === p).buildings) signal(from, 'sp:' + m.name, 'planet');
    }
  };
  const lists = {
    t: game.science.techs, p: game.science.policies, u: game.workshop.upgrades, k: game.prestige.perks,
    r: game.religion.religionUpgrades, sm: game.space.programs, tr: game.diplomacy.races,
    sp: game.space.planets.flatMap(p => p.buildings), zu: game.religion.zigguratUpgrades
  };
  for (const [kind, list] of Object.entries(lists)) {
    for (const m of list) if (acts[kind + ':' + m.name]) add(acts[kind + ':' + m.name], m.unlocks);
  }
  for (const data of game.bld.buildingsData) add(acts['b:' + data.name], game.bld.getBuildingExt(data.name).get('unlocks'));
  return signals;
}

// the game object behind an act (data.js, `getters`)
const metaOf = (game, kind, n) => DATA.getters[kind] ? game[DATA.getters[kind][0]][DATA.getters[kind][1]](n) : null;

// what each closed act is still missing (CONTRATOS.md, `needs`); every {any} source also lists it in `opens`
function applySignals(game, acts, signals) {
  const any = ids => ids && ids.length ? { any: ids } : null;
  const known = DATA.explore.races;
  const raceNeeds = race => {
    const c = known[race.name];
    if (race.hidden && !c) return [null];
    const out = [any(['ex:um'])];
    if (c && c.res) out.push({ res: c.res, min: c.min });
    if (c && c.cap) out.push({ cap: c.cap, over: c.capOver });
    if (c && c.act) out.push(any([c.act]));
    return out;
  };
  const caps = prices => prices.map(p => ({ cap: p.name, over: p.val * (1 - 1e-12) }));
  const closedBy = (a, m) => {
    const from = any(signals.act[a.id]), extra = (DATA.needs[a.kind] || []).filter(id => !acts[id].done).map(id => any([id]));
    const locked = m && !m.unlocked ? [from] : [];
    switch (a.kind) {
      case 'b': return [from];
      case 'st': {
        const b = acts['b:' + a.n], stage = m.stages[(m.stage || 0) + 1];
        return [...(b.open ? [] : b.needs), ...(stage.stageUnlocked ? [] : [from])];
      }
      case 'sp': {
        const planet = game.space.planets.find(p => p.buildings.some(q => q.name === a.n));
        return [...(planet.unlocked ? [] : [any(signals.planet[a.id])]), ...locked];
      }
      case 'zu': {
        const base = DATA.needsBuilding.zu;
        return [...locked, ...(game.bld.get(base).on > 0 ? [] : [any(['b:' + base])])];
      }
      case 'tu': return [...(m.unlocked ? [] : [null]), ...extra];
      case 'em': return [...(m.unlocked ? [] : raceNeeds(m)), ...extra];
      case 'tr': return raceNeeds(m);
      case 'r': return [null];
      case 'h': return caps(a.prices);
      case 'ex': return a.prices.some(p => game.resPool.get(p.name).maxValue < p.val) ? caps(a.prices) : [null];
      default: return m && m.evaluateLocks ? [...locked, null] : locked;
    }
  };
  // b before st: a stage change inherits what its building misses
  for (const a of Object.values(acts).sort((x, y) => (x.kind === 'st') - (y.kind === 'st'))) {
    a.needs = [];
    if (a.open || a.done) continue;
    a.needs = closedBy(a, metaOf(game, a.kind, a.n));
    if (!a.needs.length) a.needs = [null];
    for (const c of a.needs) {
      for (const id of (c && c.any) || []) {
        if (acts[id] && !acts[id].opens.includes(a.id)) acts[id].opens.push(a.id);
      }
    }
  }
}

// what an item does to the storage and the prices of others: factors by which they change once it is bought
// Apart from `read`, which stays cheap: only who plans far ahead pays for it
function lift(game, W) {
  const { acts, res } = W;
  const base = view(game, {}), caps = {};
  for (const name of Object.keys(res)) if (res[name].cap < Infinity && res[name].cap > 0) caps[name] = capOf(base, name);
  const grown = (v, n) => growing(v.bld.getPrices(n), v.bld.getPrices(n, 1));
  for (const a of Object.values(acts)) {
    const keys = Object.keys(a.effects);
    const widens = keys.some(k => DATA.liftRatios.test(k));
    const holds = keys.filter(k => k.endsWith('Max') && caps[k.slice(0, -3)] && a.effects[k] > 0).map(k => k.slice(0, -3));
    if (a.done || (!widens && !holds.length)) continue;
    const meta = metaOf(game, a.kind, a.n), change = { effects: {}, own: { [a.id]: { have: a.have + 1 } } };
    const add = more => { for (const [k, x] of Object.entries(more)) change.effects[k] = (change.effects[k] || 0) + x; };
    add(a.effects);
    add(induced(game, base, view(game, change), meta));
    const v = view(game, change), lifts = { gains: {}, caps: {}, prices: {} };
    // a holder adds real room (with the ratios in force); a ratio item multiplies the room there is
    if (widens) {
      for (const name of Object.keys(caps)) {
        const factor = capOf(v, name) / caps[name];
        if (factor > 1 + 1e-9) lifts.caps[name] = factor;
      }
    } else {
      for (const name of holds) lifts.gains[name] = Math.max(0, capOf(v, name) - caps[name]);
    }
    if (keys.some(k => DATA.priceRatio.test(k))) {
      for (const b of Object.values(acts).filter(x => x.kind === 'b')) {
        const was = grown(base, b.n), is = grown(v, b.n);
        const changed = is.findIndex((p, i) => p.val < was[i].val * (1 - 1e-9) || p.grow < was[i].grow - 1e-9);
        if (changed >= 0) lifts.prices[b.id] = { val: is[changed].val / was[changed].val, grow: is[changed].grow / was[changed].grow };
      }
    }
    a.lifts = lifts;
  }
  return W;
}

function read(game) {
  // getResProduction() would rebuild this cache and move the leader: wait for the game's own cycle
  if (!game.village.resourceProduction) return null;
  const res = readRes(game), acts = readActs(game, res), v = game.village;
  const movable = v.jobs.filter(j => !DATA.manualJobs.includes(j.name)).reduce((s, j) => s + j.value, 0);
  applyNeeds(acts);
  applySignals(game, acts, link(game, acts, res));
  return {
    year: game.calendar.year, kittens: v.sim.kittens.length, maxKittens: v.sim.maxKittens,
    free: v.getFreeKittens() + movable, res, acts
  };
}

// --- "what if" (CONTRATOS.md, "E se"): derived objects that read the real game and override what changes ---
// change = { effects: {name: sum}, bld: {name: the part of it that comes from buildings}, stock: {resource: sum}, own: {id: {have, stage}} }
function view(game, change) {
  const effects = change.effects || {}, stock = change.stock || {}, v = Object.create(game);
  const bld = change.bld || {};
  v.getEffect = n => {
    const x = effects[n] || 0, b = bld[n] || 0;
    // some building totals have diminishing returns: redo them with the game's own function
    if (!b || !game.bld._hasLimitedDiminishingReturn(n)) return game.getEffect(n) + x;
    const raw = game.bld.meta.reduce((sum, g) => sum + g.meta.reduce((t, m) =>
      t + ((m.totalEffectsCached || {})[n] || 0), 0), (game.bld.effectsBase || {})[n] || 0);
    return game.getEffect(n) + x - b + game.getLimitedDR(raw + b, 1) - game.getLimitedDR(raw, 1);
  };
  // some calculateEffects ask the game to recalculate itself: never from a derived copy
  v.upgrade = v.unlock = v.updateCaches = v.msg = () => {};
  v.time = Object.create(game.time);
  v.time.queue = Object.assign(Object.create(game.time.queue), { unlockQueueSource: () => {} });
  for (const m of DATA.managers) {
    if (!game[m]) continue;
    v[m] = Object.create(game[m]);
    v[m].game = v;
  }
  v.resPool.get = n => {
    const r = game.resPool.get(n), d = stock[n];
    return d ? Object.assign(Object.create(r), { value: r.value + d }) : r;
  };

  // bought items answer as owned
  const owned = {};
  for (const [id, o] of Object.entries(change.own || {})) {
    const [kind, n] = id.split(':');
    // a trade or a craft is not an item owned (and `tr` shares its getter with `em`)
    if (!DATA.getters[kind] || kind === 'tr' || kind === 'x') continue;
    const real = metaOf(game, kind, n), meta = Object.create(real);
    const put = (k, value) => Object.defineProperty(meta, k, { value, writable: true, enumerable: true, configurable: true });
    if (kind === 'em') put('embassyLevel', o.have);
    else if (['t', 'p', 'u', 'k'].includes(kind)) put('researched', o.have > 0);
    else {
      put('val', o.have);
      put('on', o.stage === undefined ? (real.on || 0) + o.have - (real.val || 0) : o.have);
      if (o.stage !== undefined) put('stage', o.stage);
    }
    const [m, method] = DATA.getters[kind];
    (owned[m + '.' + method] = owned[m + '.' + method] || {})[n] = meta;
  }
  // taken before the getters below also memoize items that were not bought
  const bought = Object.values(owned).flatMap(metas => Object.values(metas));
  // every getter answers a derived copy: a calculateEffects may write into another item (e.g. block it)
  for (const [m, method] of Object.values(DATA.getters)) {
    if (!game[m] || Object.prototype.hasOwnProperty.call(v[m], method)) continue;
    const key = m + '.' + method, metas = owned[key] = owned[key] || {};
    v[m][method] = n => {
      if (!metas[n]) {
        const real = game[m][method](n);
        if (!real) return real;
        metas[n] = Object.create(real);
      }
      return metas[n];
    };
  }
  const exts = {};
  v.bld.getBuildingExt = n => exts[n] || (exts[n] = new classes.BuildingMeta(v.bld.get(n)));
  // buildings a bought item upgrades: the game also reads their own `effects`, so recalculate copies.
  // Last, so calculateEffects sees the purchase and writes only into derived items
  for (const name of bought.flatMap(meta => (meta.upgrades && meta.upgrades.buildings) || [])) {
    const real = v.bld.get(name);
    const copy = cloneMeta(game.bld.get(name), { val: real.val, on: real.on, stage: real.stage });
    if (copy.calculateEffects) copy.calculateEffects(copy, v);
    owned['bld.get'][name] = copy;
    delete exts[name];
  }

  // job production and happiness: the game's own functions, on the derived village and on an unchanged one
  const jobs = {};
  for (const name of bought.flatMap(meta => (meta.upgrades && meta.upgrades.jobs) || [])) {
    const job = cloneMeta(game.village.getJob(name));
    job.modifiers = Object.assign({}, job.modifiers);
    if (job.calculateEffects) job.calculateEffects(job, v);
    jobs[name] = job;
  }
  v.village.getJob = n => jobs[n] || game.village.getJob(n);
  const now = Object.create(game);
  now.msg = () => {};
  const before = production(now, {}), next = production(v, jobs);
  v.village.happiness = game.village.happiness + next.happiness - before.happiness;
  if (game.village.resourceProduction) {
    const out = Object.assign({}, game.village.resourceProduction);
    for (const r of Object.keys(Object.assign({}, before.jobs, next.jobs))) {
      out[r] = (out[r] || 0) + (next.jobs[r] || 0) - (before.jobs[r] || 0);
    }
    v.village.resourceProduction = out;
  }
  return v;
}

// happiness and job production as the game computes them, writing only into derived objects:
// updateResourceProduction may demote the leader, so the kittens are derived too
function production(g, jobs) {
  const village = Object.create(g.village);
  // `this.game.village` inside the game's methods must be the derived one
  const own = Object.create(g);
  own.village = village;
  village.game = own;
  village.sim = Object.create(g.village.sim);
  village.sim.kittens = g.village.sim.kittens.map(k => Object.create(k));
  village.leader = village.sim.kittens.find(k => k.isLeader) || null;
  village.getJob = n => jobs[n] || g.village.getJob(n);
  village.updateHappines();
  village.updateResourceProduction();
  return { happiness: village.happiness, jobs: village.resourceProduction };
}

function capOf(v, name) {
  const copy = Object.create(v.resPool.get(name));
  // own property first: updateMaxValue may read and write `value`
  Object.defineProperty(copy, 'value', { value: copy.value, writable: true });
  v.resPool.updateMaxValue(copy);
  return copy.maxValue || Infinity;
}

function pricesOf(game, v, id) {
  const ui = com.nuclearunicorn.game.ui, [kind, n] = id.split(':');
  const buttons = {
    t: ui.TechButtonController, p: classes.ui.PolicyBtnController, u: ui.UpgradeButtonController,
    k: classes.ui.PrestigeBtnController, r: ui.ReligionBtnController, zu: ui.ZigguratBtnController,
    tu: classes.ui.TranscendenceBtnController, sm: ui.SpaceProgramBtnController,
    sp: classes.ui.space.PlanetBuildingBtnController
  };
  if (kind === 'b') return v.bld.getPrices(n);
  if (kind === 'x') return v[DATA.getters.x[0]].getCraftPrice(metaOf(v, kind, n));
  if (buttons[kind]) return new buttons[kind](v).getPrices({ metadata: metaOf(v, kind, n), options: { id: n } });
  if (kind === 'em') {
    const race = metaOf(v, kind, n), Embassy = DATA.embassyButton.reduce((o, k) => o[k], classes);
    return new Embassy(v).fetchModel({ race, prices: race.embassyPrices }).prices;
  }
  return null;
}

function whatIf(game, change) {
  const v = view(game, change);
  return {
    rate: n => v.calcResourcePerTick(n),
    cap: n => capOf(v, n),
    prices: id => pricesOf(game, v, id),
    effect: n => v.getEffect(n)
  };
}

// effects that buying `meta` adds to OTHER items, through the game's `upgrades` field. Buildings only
// (data.js, `recalculated`): other kinds' calculateEffects write into the game
function induced(game, prev, next, meta) {
  const out = {};
  const add = (k, x) => { if (x) out[k] = (out[k] || 0) + x; };
  for (const [type, names] of Object.entries((meta && meta.upgrades) || {})) {
    for (const name of DATA.recalculated.includes(type) ? names : []) {
      const item = game.getUnlockByName(name, type);
      if (!item || !item.calculateEffects) continue;
      // the manager's provider knows how each effect counts units (on, val or once)
      const group = [...game.bld.meta, ...game.space.meta].find(g => g.meta.includes(item));
      const calc = v => {
        const copy = cloneMeta(item), total = {};
        copy.calculateEffects(copy, v);
        for (const [k, x] of Object.entries(effectsNow(copy))) {
          total[k] = group && group.provider ? group.provider.getEffect(copy, k) || 0 : x * (copy.on || 0);
        }
        return total;
      };
      const before = calc(prev), after = calc(next);
      for (const k of Object.keys(Object.assign({}, before, after))) add(k, (after[k] || 0) - (before[k] || 0));
    }
  }
  const base = game.bld.effectsBase;
  const before = prev.resPool.addBarnWarehouseRatio(base), after = next.resPool.addBarnWarehouseRatio(base);
  for (const k of Object.keys(after)) add(k, after[k] - before[k]);
  return out;
}

// resource an effect belongs to: the longest resource name before a capital letter
function resourceOf(effect, names) {
  let best = null;
  for (const n of names) {
    if (effect.startsWith(n) && /^[A-Z]/.test(effect.slice(n.length)) && (!best || n.length > best.length)) best = n;
  }
  return best;
}

// the world after buying `id` once (state kept as totals over the real game, so it chains)
function after(W, game, id) {
  const a = W.acts[id], old = W.change || { effects: {}, stock: {}, own: {} };
  const change = { effects: Object.assign({}, old.effects), bld: Object.assign({}, old.bld), stock: Object.assign({}, old.stock), own: Object.assign({}, old.own) };
  const res = Object.assign({}, W.res), acts = Object.assign({}, W.acts);
  const move = (name, d) => {
    if (!res[name]) return;
    change.stock[name] = (change.stock[name] || 0) + d;
    res[name] = Object.assign({}, res[name], { stock: res[name].stock + d });
  };
  for (const p of a.prices) move(p.name, -p.val);
  for (const [name, n] of Object.entries(a.makes || {})) move(name, n);

  const once = !a.repeat || a.kind === 'r' || a.kind === 'st';
  const prices = a.prices.map(p => ({ name: p.name, val: p.val * p.grow, grow: p.grow }));
  const have = a.kind === 'x' ? res[a.n] && res[a.n].stock : a.have + 1;
  acts[id] = Object.assign({}, a, { have, done: once, open: !once && a.open, prices, needs: [] });
  if (a.kind === 'st') {
    const b = 'b:' + a.n;
    acts[b] = Object.assign({}, acts[b], { have: 1, effects: a.swap.effects, prices });
    change.own[b] = { have: 1, stage: (metaOf(game, 'b', a.n).stage || 0) + 1 };
  } else {
    change.own[id] = { have: a.have + 1 };
  }

  const effects = Object.assign({}, a.effects);
  const add = more => { for (const [k, x] of Object.entries(more)) change.effects[k] = (change.effects[k] || 0) + x; };
  add(effects);
  const extra = induced(game, view(game, old), view(game, change), metaOf(game, a.kind, a.n));
  add(extra);
  if (a.kind === 'b' || a.kind === 'st') {
    for (const [k, x] of Object.entries(a.effects)) change.bld[k] = (change.bld[k] || 0) + x;
  }
  for (const k of Object.keys(extra)) effects[k] = (effects[k] || 0) + extra[k];

  for (const [name, gift] of Object.entries(a.gives)) {
    if (!res[name].job) res[name] = Object.assign({}, res[name], { job: gift.job, perWorker: gift.perWorker });
  }

  // recompute what the effects touch; an effect of no resource, or none at all, may touch anything
  const names = Object.keys(res), keys = Object.keys(effects).filter(k => effects[k]);
  const touched = new Set(keys.map(k => resourceOf(k, names)));
  const all = !keys.length ? a.kind !== 'x' && a.kind !== 'tr' && a.kind !== 'h' : touched.has(null);
  const v = view(game, change);
  for (const name of all ? names : [...touched]) {
    const out = Object.assign({}, res[name]);
    out.cap = capOf(v, name);
    if (v.resPool.get(name).calculatePerTick) {
      const job = out.job && v.village.getJob(out.job);
      Object.assign(out, rates(v, name, job));
      out.year = yearRates(v, name, job);
    }
    res[name] = out;
  }

  // open what got a signal (or waits on a stock or cap) and now has everything
  const met = (c, target) => {
    if (!c) {
      const m = metaOf(v, target.kind, target.n);
      return !!(m && !m.blocked && m.evaluateLocks && m.evaluateLocks(v));
    }
    if (c.any) return c.any.some(x => acts[x] && (acts[x].done || (acts[x].kind !== 'x' && acts[x].have > 0)));
    if (c.res) return !!res[c.res] && res[c.res].stock >= c.min;
    return !!res[c.cap] && res[c.cap].cap > c.over;
  };
  const waiting = Object.values(acts).filter(t => t.needs && t.needs.some(c => c && (c.res || c.cap))).map(t => t.id);
  for (const t of new Set([...a.opens, ...waiting])) {
    const target = acts[t];
    if (!target || target.open || target.done || !target.needs.every(c => met(c, target))) continue;
    acts[t] = Object.assign({}, target, { open: true, needs: [] });
  }

  const maxKittens = W.maxKittens + (effects.maxKittens || 0);
  return Object.assign({}, W, { res, acts, maxKittens, change });
}

const WORLD = { read, lift, whatIf, after };
if (typeof module !== 'undefined') module.exports = WORLD; else g.WORLD = WORLD;
})(this);
