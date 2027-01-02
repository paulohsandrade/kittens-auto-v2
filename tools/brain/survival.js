// Survival (CONTRATOS.md): food, housing and energy, the script's own rules. Read only, no memory.
(function (g) {
const DATA = typeof module !== 'undefined' ? require('./data') : g.DATA;
const WORLD = typeof module !== 'undefined' ? require('./world') : g.WORLD;
const SEASONS = [1.5, 1, 1, .25];

// production of the village's catnip job alone, as a game (or a view of it) counts it
function jobOutput(view) {
  const perTick = catnip => {
    const village = Object.create(view.village);
    village.resourceProduction = { catnip };
    const v = Object.create(view);
    v.village = village;
    return view.calcResourcePerTick.call(v, 'catnip');
  };
  return perTick(1) - perTick(0);
}

// the game's black liquid bonus, as the quotient with and without that effect
function blsMult(game) {
  const without = Object.create(game);
  without.getEffect = n => (n === 'blsProductionBonus' ? 0 : game.getEffect(n));
  const base = jobOutput(without);
  return base ? jobOutput(game) / base : 1;
}

// the game's own multipliers on the catnip of fields and farmers (calcResourcePerTick)
function catnipMult(game) {
  const E = n => game.getEffect(n);
  const poll = game.bld.pollutionEffects;
  const winter = game.challenges.isActive(DATA.foodChallenges.noParagon);
  return (1 + E('catnipGlobalRatio')) * (1 + E('catnipRatio')) * (1 + E('catnipRatioReligion')) * (1 + E('catnipSuperRatio'))
    * (1 + (winter ? 0 : game.prestige.getParagonProductionRatio())) * (1 + poll.catnipPollutionRatio)
    * (1 + game.religion.getSolarRevolutionRatio() * (1 + poll.solarRevolutionPollution))
    * (game.opts.disableCMBR ? 1 : 1 + game.getCMBRBonus())
    * blsMult(game) * (1 + E('pyramidGlobalProductionRatio')) * (1 + E('catnipPolicyRatio'))
    * Math.min(1, game.calendar.cycleEffectsFestival({ catnip: 1 }).catnip);   // a festival ends: its bonus is not counted
}

// kittens' catnip per tick, the game's formula (idle kittens bring no happiness surcharge)
function eaten(game, k) {
  if (!k) return 0;
  const E = n => game.getEffect(n), village = game.village;
  let c = -village.getResConsumption().catnip * (1 + E('catnipDemandRatio'));
  if (village.happiness > 1) {
    const h = Math.max(village.happiness * (1 + E('hapinnessConsumptionRatio')) - 1, 0);
    c += c * h * (1 + E('catnipDemandWorkerRatioGlobal'))
      * (game.challenges.isActive(DATA.foodChallenges.noIdleDiscount) ? 1 : 1 - village.getFreeKittens() / k);
  }
  return c;
}

// perF is an unskilled farmer (skills, ranks and a leader only add)
function food(game) {
  const E = n => game.getEffect(n), village = game.village, calendar = game.calendar;
  const k = village.getKittens(), w = calendar.weather;
  const wm = w === 'warm' ? .15 : w === 'cold' ? -.15 : 0;
  const mult = catnipMult(game);
  const base = E('catnipPerTickBase') * mult;
  const hap = village.happiness + (village.happiness - 1) * E('happinessKittenProductionRatio');
  const perF = hap * (1 + E('catnipJobRatio')) * game.religion.getHGScalingBonus() * mult;
  const cons = Math.max(0, eaten(game, k) - game.getResourcePerTickConvertion('catnip'));   // conversion < 0: e.g. the bio lab
  return { k, base, perF, cons, s: calendar.season, wm, left: (100 - calendar.day) * 10 };
}

// catnip per tick of fields and season i from now; a later cold winter counts as the worst case
const field = (game, F, i, s) => (i === 0 ? SEASONS[s] + F.wm : SEASONS[s] - (game.calendar.year > DATA.coldAfterYear ? .15 : 0));

function farmers(game, F, k, consk) {
  const C = game.resPool.get('catnip').maxValue, stock = game.resPool.get('catnip').value;
  for (let f = 0; f <= k; f++) {
    let x = stock, ok = true, s = F.s;
    for (let i = 0; i < 6; i++) {
      const len = i === 0 ? F.left : 1000;
      x = Math.min(C, x + (F.base * field(game, F, i, s) + F.perF * f - consk) * len);
      if (x < Math.min(C * .03, 300) + consk * 20) { ok = false; break; }
      s = (s + 1) % 4;
    }
    if (ok) return f;
  }
  return k + 1;
}

const hidden = () => typeof document !== 'undefined' && document.hidden === true;

// farmers needed, counting the kittens about to arrive
function minFarmers(game, W) {
  const F = food(game), k = F.k, mk = game.village.maxKittens;
  if (!k) return 0;
  return farmers(game, F, k, F.cons * Math.max(1, Math.min(mk, k + 2) / k) * (hidden() ? 1.25 : 1));
}

// catnip that may not be spent: a year of the worst balance with a full town
function reserve(game, W) {
  const F = food(game), kk = game.village.maxKittens;
  if (!kk) return 0;
  const c = (F.k ? Math.max(F.cons / F.k, .8 * (1 + game.getEffect('catnipDemandRatio'))) : .85) * kk;
  const f = game.village.getJob('farmer').unlocked ? Math.ceil(kk * .35) : 0;
  let cum = 0, worst = 0, s = F.s;
  for (let i = 0; i < 4; i++) {
    cum += (F.base * field(game, F, i, s) + F.perF * f - c) * (i === 0 ? F.left : 1000);
    worst = Math.min(worst, cum);
    s = (s + 1) % 4;
  }
  const need = -worst + c * 40 + 100;
  return Math.min(game.resPool.get('catnip').maxValue * .95, need * (hidden() ? 1.5 : 1));
}

// a house is not bought while its `add` new kittens could not be fed
function houseUnsafe(game, add) {
  const F = food(game), k = F.k, village = game.village;
  const kk = Math.max(village.maxKittens, k) + add;
  const per = k ? Math.max(F.cons / k, .85 * (1 + game.getEffect('catnipDemandRatio')) * Math.max(1, village.happiness)) : .85;
  return farmers(game, F, kk, per * kk) > (village.getJob('farmer').unlocked ? Math.max(1, kk * .4) : 0);
}

// energy one purchase adds. An upgrade also changes what already stands (in no effect table): ask the
// world as it would be after buying it, which is computed on derived copies
function addedUse(game, W, a) {
  if (a.kind !== 'u' || a.done) return a.effects.energyConsumption || 0;
  const total = w => (w.change && w.change.effects.energyConsumption) || 0;
  return total(WORLD.after(W, game, a.id)) - total(W);
}

// no purchase that would push consumption above 95% of the winter production
function energyUnsafe(game, W, a) {
  const use = addedUse(game, W, a) * game.resPool.getEnergyConsumptionRatio();
  return use > 0 && game.resPool.energyCons + use > .95 * game.resPool.energyWinterProd;
}

function check(game, W, id) {
  const a = W.acts[id];
  if (a.effects.maxKittens > 0 && houseUnsafe(game, a.effects.maxKittens)) return { ok: false, why: 'no food for the new kittens' };
  if (energyUnsafe(game, W, a)) return { ok: false, why: 'not enough energy in winter' };
  return { ok: true, why: '' };
}

const SURVIVAL = { check, minFarmers, reserve };
if (typeof module !== 'undefined') module.exports = SURVIVAL; else g.SURVIVAL = SURVIVAL;
})(this);
