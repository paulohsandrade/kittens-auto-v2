// Photo ruler (PLAN "Como conferir a paridade"): one save, game x model WITHOUT self-correction. READ ONLY.
//   node tools/model/phototest.js SAVE        -> {errors: {check: [error %, model, game]}, changed}
//   node tools/model/phototest.js --missing   -> items of the game that have no effect in the model
const fs = require('fs'), path = require('path');
const { start } = require('./node_game');
const M = require('./model'), { lerSnapshot } = require('./reader');
const TB = require('./tables'), cap = require('../core/l5cap');
const { RES, R, IT, I } = M;
const CENAS = require('./cenas');
const SEASON = [1.5, 1, 1, .25];   // the model's catnip season factor (Sim avancar)
const CRAFTS = RES.slice(RES.indexOf('beam'), RES.indexOf('plastic') + 1);   // Cryptotheology resources follow
const copy = p => p.map(q => ({ name: q.name, val: q.val }));
const effects = x => Object.values(x.effects || {}).some(v => v !== 0) || !!x.upgrades || !!x.calculateEffects;

// per tick of the model with the jobs of the save: the same terms Sim avancar adds up, without hunts and trades
function rates(s, snap, game) {
  const n = k => snap.vila.empregos[k] || 0, I_ = k => s.h(I[k]), c = k => s.c[I[k]], season = snap.tempo.estacao;
  const kk = Math.floor(s.k);
  const weather = game.calendar.getWeatherMod(game.resPool.get('catnip')) - (game.calendar.getCurSeason().modifiers.catnip || 1);
  const base = {
    catnip: s.basecat * (SEASON[season] + weather) + n('farmer') * s.catFarm - s.cons - s.catCon,
    wood: n('woodcutter') * s.mulW - s.smWood, minerals: (I_('b:mine') ? n('miner') * s.mulM : 0) - s.smMin,
    science: I_('b:library') ? n('scholar') * s.mulS : 0, manpower: (I_('t:archery') ? n('hunter') * s.mulH : 0) + s.manBase - s.manCon,
    culture: s.bcul, faith: s.bfaith + n('priest') * .0015 * s.prK * s.faithMul, iron: s.biron,
    gold: s.bgold + n('geologist') * s.geoGold,
    coal: s.bcoal + n('geologist') * (I_('t:archeology') ? s.geoCoal : 0),
    oil: 0, titanium: s.smTi, uranium: 0, unobtainium: 0, steel: 0, manuscript: 0,
    unicorns: s.uniR, alicorn: s.aliPT,
    furs: -.01 * kk * s.luxD, ivory: -.007 * kk * s.luxD, spice: -.001 * kk * s.luxD - s.spiceCon,
  };
  // industry on top, as in Sim avancar
  const Rt = new Float64Array(RES.length);
  for (const n in base) Rt[R[n]] = base[n];
  Rt[R.furs] += s.mintF; Rt[R.ivory] += s.mintI; Rt[R.gold] -= s.mintG;
  s.industriaTick(Rt, true);
  const amb = s.consumoEmbaixadores(); Rt[R.culture] -= amb.cultura; Rt[R.spice] -= amb.especiaria;
  for (const n in base) base[n] = Rt[R[n]];
  return base;
}

function gamePrices(game, key) {
  const name = key.slice(2), kind = key[0];
  if (kind === 's') {   // space missions ('sm:') and planet buildings ('sp:')
    const n = key.slice(3), missao = key[1] === 'm';
    const tela = missao ? new com.nuclearunicorn.game.ui.SpaceProgramBtnController(game) : new classes.ui.space.PlanetBuildingBtnController(game);
    return tela.getPrices({ metadata: missao ? game.space.getProgram(n) : game.space.getBuilding(n) });
  }
  if (kind === 'a') { const up = game.getEffect('pactNecrocornUpfrontCost'), p = game.religion.getPact(name).prices; return up > 0 ? p.concat({ name: 'necrocorn', val: up }) : p; }
  if (kind === 'k') return game.prestige.getPerk(name).prices;   // paragon, no discount
  if (kind === 'b') return game.bld.getPrices(name);
  if (kind === 't') return game.science.getPrices(copyTech(game.science.get(name)));
  if (kind === 'p') { const k = Math.pow(1.25, game.getEffect('policyFakeBought')); return game.science.getPolicy(name).prices.map(q => ({ name: q.name, val: q.val * k })); }
  if (kind === 'u') return game.village.getEffectLeader('scientist', copy(game.workshop.get(name).prices));
  if (kind === 'z') { const t = game.religion.getZU(name); return t.prices.map(q => ({ name: q.name, val: q.val * Math.pow(t.priceRatio, t.val) })); }
  if (kind === 'c') {
    const t = game.religion.getTU(name);
    return t.prices.map(q => ({ name: q.name, val: q.val * Math.pow(t.priceRules && q.priceRatio || t.priceRatio, t.val) }));
  }
  const u = game.religion.getRU(name), disc = 1 + game.getEffect('religionUpgradesDiscount');
  const ratio = Math.pow(u.priceRatio || 1, u.val);
  return game.village.getEffectLeader('wise', u.prices.map(q => ({ name: q.name, val: q.val * ratio * (q.name === 'faith' || q.name === 'gold' ? disc : 1) })));
}
const copyTech = t => ({ name: t.name, prices: copy(t.prices) });

const frozen = g => JSON.stringify([g.resPool.resources.map(r => [r.name, r.value, r.maxValue]), g.bld.buildingsData.map(b => [b.val, b.on]),
  g.science.techs.map(t => !!t.researched), g.science.policies.map(t => !!t.researched), g.workshop.upgrades.map(t => !!t.researched),
  g.religion.religionUpgrades.map(u => [u.val, u.on]), g.village.jobs.map(j => j.value), g.village.getKittens(), g.village.happiness]);

async function photo(save, cena) {
  const { game } = await start({ seed: 1, load: save });
  cap.settleLoad(game);   // recompute derived values after checkEldermass (test copy, nothing is bought or moved)
  if (cena) { CENAS.montar(game, cena, cap); CENAS.assentar(game); }   // disposable copy only (never the owner's save)
  // one tick of the throwaway copy: until then converters show full speed even with nothing to feed them
  game.tick();
  const before = frozen(game), snap = lerSnapshot(game), { sim: s, opts } = M.criar(snap, { calibrar: false });
  s.festival = snap.tempo.festival > 0 ? 30 : 0; s.deriveSnap(opts, snap.vila.empregos || {});
  const errors = {};
  const cmp = (check, model, real) => {
    if (!Number.isFinite(real) || !Number.isFinite(model)) return;
    const d = Math.abs(model - real);
    errors[check] = [d < 1e-9 ? 0 : Math.abs(real) < 1e-9 ? 100 : d / Math.abs(real) * 100, +model.toPrecision(6), +real.toPrecision(6)];
  };
  for (const n of RES) {
    const r = game.resPool.get(n);
    if (r.maxValue > 0 && s.cap[R[n]] < 1e18) cmp('cap:' + n, s.cap[R[n]], r.maxValue);
  }
  const rt = rates(s, snap, game);
  for (const n in rt) {
    const real = game.getResourcePerTick(n, true) || 0;
    if (Math.abs(real) > 1e-9 || Math.abs(rt[n]) > 1e-9) cmp('rate:' + n, rt[n], real);
  }
  // storage effects that differ (only those are listed): shows where a cap error comes from
  const work = ['skillMultiplier', 'boostFromLeader', 'happinessKittenProductionRatio', 'magnetoRatio', 'magnetoBoostRatio', 'productionRatio'];
  for (const n of ['wood', 'science', 'faith']) for (const k of ['Ratio', 'JobRatio', 'PolicyRatio', 'RatioReligion', 'SuperRatio', 'GlobalRatio', 'PerTickBase']) work.push(n + k);
  for (const n of new Set(Object.keys(s.E || {}).filter(n => /(Max|MaxRatio)$|^(barnRatio|warehouseRatio|maxKittens)$/.test(n)).concat(work))) {
    const real = game.getEffect(n) || 0, model = (s.E || {})[n] || 0;
    if (Math.abs(model - real) > Math.abs(real) * .001 + 1e-9) cmp('effect:' + n, model, real);
  }
  cmp('pacts:slots', (s.E || {}).pactsAvailable || 0, game.getEffect('pactsAvailable') || 0);
  for (const n of ['pyramidGlobalResourceRatio', 'pyramidGlobalProductionRatio', 'pyramidFaithRatio', 'pyramidSpaceCompendiumRatio', 'blackLibraryBonus', 'UniversalKnowHow', 'umbraBoostRatio', 'necrocornPerDay', 'deficitRecoveryRatio']) cmp('effect:' + n, (s.E || {})[n] || 0, game.getEffect(n) || 0);
  cmp('corruption/tick',s.corrupcaoPorTick(), game.religion.getCorruptionPerTick());
  // village.js sendHunters: what a squad brings on average
  const hr = game.getEffect('hunterRatio') + game.village.getEffectLeader('manager', 0);
  cmp('hunt:furs', s.furU, 40 + 32.5 * hr);
  cmp('hunt:ivory', s.ivU, (.45 + .02 * hr) * (25 + 20 * hr));
  // village.js calculateKittensPerTick (a festival speeds it up and is not modelled)
  if (!(game.calendar.festivalDays > 0)) cmp('kittens/tick', .01 * s.nasc / (s.slow > 1 ? s.slow : 1), game.village.calculateKittensPerTick());
  // calendar.js daily events: average gain per tick from the game's own effects
  const ucr = (game.prestige.getPerk('unicornmancy').researched ? 1.1 : 1) * (1 + .25 * game.getEffect('timeRatio'));
  cmp('sky:rift unicorns/tick', s.riftR, game.getEffect('riftChance') * ucr * 500 * (1 + .1 * game.getEffect('unicornsRatioReligion')) / 10);
  cmp('sky:alicorns/tick', s.aliR, game.getEffect('alicornChance') * (1 + game.getLimitedDR(game.getEffect('alicornPerTickRatio'), 1.2)) / 10);
  cmp('sky:ivory/tick', s.ivR, game.getEffect('ivoryMeteorChance') * ucr * (250 + 749.5 * (1 + game.getEffect('ivoryMeteorRatio'))) / 10);
  { // Order of the Void: run once on the disposable copy and put the worship back
    const was = game.religion.faith; game.religion.triggerOrderOfTheVoid(1);   // keep the worship: solar revolution depends on it
    cmp('void:worship/tick', rt.faith * s.voidF, game.religion.faith - was); game.religion.faith = was; }
  // diplomacy.js getFinalStanding: a trade with the zebras fails as often as their standing is below zero
  cmp('trade:ok', s.trOk, 1 + Math.min(0, game.diplomacy.getFinalStanding(game.diplomacy.get('zebras'))));
  { // one row each in the report: the race that is furthest off
    const pior = pares => pares.reduce((a, b) => Math.abs(b[0] - b[1]) > Math.abs(a[0] - a[1]) ? b : a);
    cmp('race:met', ...pior(game.diplomacy.races.map(r => [s.abertas.includes(r.name) ? 1 : 0, r.unlocked ? 1 : 0])));
    cmp('race:standing', ...pior(game.diplomacy.races.map(r => [s.standing(r.name), game.diplomacy.getFinalStanding(r)])));
    // cost and average gain of a trade, from the game's own read-only getters (no trade is made)
    const custos = [], ganhos = [], dip = game.diplomacy, est = game.calendar.season, vol = dip.getTradeVolume();    for (const r of dip.races) {
      const m = s.troca(r.name, est);
      if (!m) continue;
      const jogo = { manpower: dip.getManpowerCost(), gold: dip.getGoldCost() };
      jogo[r.buys[0].name] = (jogo[r.buys[0].name] || 0) + r.buys[0].val * vol;
      for (const k in jogo) custos.push([m.custo[k] || 0, jogo[k]]);
      const st = dip.getFinalStanding(r), falha = Math.max(0, -st), bonus = Math.min(1, Math.max(0, st)), certas = 1 - falha;
      const razao = 1 + dip.getTradeRatio() + dip.calculateTradeBonusFromPolicies(r.name, game) + game.challenges.getChallenge('pacifism').getTradeBonusEffect(game);
      const g = {}, season = game.calendar.getCurSeason().name;
      for (const v of r.sells) {
        const p = Math.min(1, dip.getResourceTradeChance(v, r));
        if (p > 0) g[v.name] = (certas + .25 * bonus) * p * v.value * razao * (1 + r.energy * .02) * (1 + (v.seasons ? v.seasons[season] : 0)) * vol;
      }
      const sp = dip.getSpiceTradeChance(r);
      g.spice = certas * Math.min(1, sp) * (25 + 25 * razao) * Math.max(1, sp);
      g.blueprint = certas * Math.min(1, dip.getBlueprintTradeChance(r));
      if (r.name === 'zebras') {
        const navio = game.resPool.get('ship').value;
        g.titanium = certas * Math.min(1, .15 + .0035 * navio) * (1.5 + .03 * navio) * (1 + game.getEffect('zebraRelationModifier') * game.bld.getBuildingExt('tradepost').meta.effects.tradeRatio) * vol;
      }
      for (const k in Object.assign({}, g, m.ganho)) ganhos.push([m.ganho[k] || 0, g[k] || 0]);
    }
    // ambassadors: job limit and what the ones at work bring (the game's cache, filled every tick)
    cmp('ambassador:limit', s.limiteEmbaixadores(), game.village.getJobLimit('ambassador'));
    const amb = s.efeitosEmbaixadores() || {}, chaves = { tradeVolume: 'volume', embassyEffectCap: 'teto', tradeBlueprintChance: 'planta', tradeSpiceChance: 'especiaria', tradeNormalResChance: 'normal' };
    cmp('ambassador:effects', ...pior(Object.keys(chaves).map(k => [amb[chaves[k]] || 0, dip.getAmbassadorEffect(k)])));
    // level read from the save and price of the next one (formula of EmbassyButtonController.getPrices)
    const niveis = [], precos = [];
    for (const r of dip.races) {
      if (!r.embassyPrices) continue;   // leviathans have none
      niveis.push([s.racas[r.name] ? s.racas[r.name].embaixada : 0, r.embassyLevel || 0]);
      const q = s.precoEmbaixada(r.name);
      if (q !== null) precos.push([q, r.embassyPrices[0].val * (1 - game.getEffect('embassyCostReduction')) * Math.pow(1.15, r.embassyLevel + game.getEffect('embassyFakeBought'))]);
    }
    if (precos.length) { cmp('embassy:level', ...pior(niveis)); cmp('embassy:price', ...pior(precos)); }
    if (custos.length) { cmp('trade:cost', ...pior(custos)); cmp('trade:gain', ...pior(ganhos)); }
    cmp('elders:energy', s.racas.leviathans ? s.racas.leviathans.energia : 0, dip.get('leviathans').energy);
    cmp('elders:cap', s.tetoEnergia(), dip.getMarkerCap());
    // feeding changes the game: only on an edited disposable copy (scene). A small meal, one past the cap, none left
    if (cena && CENAS.CENAS[cena].anciaos) {
      const necro = game.resPool.get('necrocorn'), lv = dip.get('leviathans'), antes = [s.racas, s.abertas, s.r[M.R.necrocorn]];
      for (const [passo, n, estoque] of [['some', 3], ['cap', 1000], ['none', 1, 0]]) {
        if (estoque !== undefined) { necro.value = estoque; s.r[M.R.necrocorn] = estoque; }
        s.alimentar(n); dip.feedElders(n);
        cmp('elders:feed ' + passo + ' energy', s.racas.leviathans.energia, lv.energy);
        cmp('elders:feed ' + passo + ' necrocorn', s.r[M.R.necrocorn], necro.value);
      }
      cmp('elders:feed none leaves', s.abertas.includes('leviathans') ? 1 : 0, lv.duration > 0 ? 1 : 0);
      [s.racas, s.abertas, s.r[M.R.necrocorn]] = antes;
    }
  }
  // calendar.js fastForward: starcharts the sky gives over many days, every event observed (nothing is added to the game)
  if (s.starRate > 0) {
    const cal = game.calendar, pool = game.resPool, keep = [cal.getAreAstroEventsUnlocked, cal.getAstroEventAutoChance, pool.addResEvent], days = 1e7;
    let got = 0;
    cal.getAreAstroEventsUnlocked = () => true; cal.getAstroEventAutoChance = () => 1;
    pool.addResEvent = (n, v) => { if (n === 'starchart' && !got) got = v; return 0; };
    const astro = game.science.get('astronomy'), had = astro.researched; astro.researched = true;
    cal.fastForward(days);
    astro.researched = had; [cal.getAreAstroEventsUnlocked, cal.getAstroEventAutoChance, pool.addResEvent] = keep;
    cmp('sky:starcharts/tick', s.starRate, got / days / 10);
  }
  cmp('energy:prod', s.eProd, game.resPool.energyProd);
  cmp('energy:cons', s.eCons, game.resPool.energyCons);
  cmp('happiness', s.hap, game.village.happiness);
  cmp('housing', s.mk - s.mkExtra, game.village.sim.maxKittens);   // mkExtra is the model's own correction: left out
  cmp('bonus:paragon production', s.P, game.prestige.getParagonProductionRatio());
  cmp('bonus:paragon storage', s.S, game.prestige.getParagonStorageRatio());
  cmp('bonus:solar revolution', s.h(I['r:solarRevolution']) ? M.religion.solar(s) : 0, game.religion.getSolarRevolutionRatio());
  for (let i = 0; i < IT.length; i++) {
    const key = IT[i].key, kind = key[0];
    if (kind === 'x' || (kind !== 'b' && kind !== 'r' && kind !== 'c' && kind !== 'z' && !key.startsWith('sp:') && s.c[i] > 0) || s.closed[i]) continue;   // closed: second stage the model does not buy
    const real = gamePrices(game, key), want = Array.from(s.PR[i], z => RES[z]);
    for (let j = 0; j < want.length; j++) { const q = real.find(y => y.name === want[j]); cmp('price:' + key + ':' + want[j], s.price(i, j), q ? q.val : 0); }
    for (const q of real) if (!want.includes(q.name)) cmp('price:' + key + ':' + q.name, 0, q.val);
  }
  // craft: raw cost of one unit (recipe and craft ratio together)
  const caps = Float64Array.from(s.cap);
  s.cap.fill(1e18);
  for (const n of CRAFTS) {
    const craft = game.workshop.getCraft(n), q = R[n];
    if (!craft || !craft.unlocked) continue;
    const stk = new Float64Array(RES.length).fill(1e7), need = new Float64Array(RES.length); stk[q] = 0;
    s.expand(q, 1, stk, need);
    const real = game.workshop.getCraftPrice(craft), k = 1 + game.getResCraftRatio(n);
    for (const p of real) if (R[p.name] !== undefined) cmp('craft:' + n + ':' + p.name, 1e7 - stk[R[p.name]] + need[R[p.name]], p.val / k);
  }
  s.cap.set(caps);
  // workshop.js getEffectEngineer: what the engineers make per tick, before and after the craft bonus
  for (const cv of s.conv) if (cv.eng) {
    const [q, k] = cv.gives[0], n = RES[q];
    cmp('engineer:' + n, cv.n, game.workshop.getEffectEngineer(n, false));
    cmp('engineer+bonus:' + n, cv.n * k, game.workshop.getEffectEngineer(n, true));
  }
  cmp('engineer count', s.conv.filter(cv => cv.eng).length, game.workshop.crafts.filter(c => game.workshop.getEffectEngineer(c.name, false) > 0).length);
  return { errors, changed: frozen(game) !== before };
}

// items whose effect on the Earth is left to a later block
const DEPOIS = {
  'Bloco 5 (space)': ['u:solarSatellites', 'u:spaceManufacturing', 'u:factoryProcessing', 'u:hubbleTelescope', 'u:satnav', 't:rocketry'],
};
// an item "has an effect in the model" when model.js names it (B., Tc., P., U., Rl. or X.) or when all its effects
// come from the game's tables (byTable: the scenes of cenas.js check them)
async function missing() {
  const { game } = await start({ seed: 1 });
  const src = fs.readFileSync(path.join(__dirname, 'model.js'), 'utf8'), used = new Set();
  const PRE = { B: 'b', Tc: 't', P: 'p', U: 'u', Rl: 'r' };
  for (const m of src.matchAll(/\b(B|Tc|P|U|Rl)\.(\w+)/g)) used.add(PRE[m[1]] + ':' + m[2]);
  const lists = { buildings: ['b', game.bld.buildingsData], techs: ['t', game.science.techs], policies: ['p', game.science.policies], upgrades: ['u', game.workshop.upgrades], religion: ['r', game.religion.religionUpgrades] };
  const out = {};
  for (const [name, [kind, list]] of Object.entries(lists)) {
    const o = out[name] = { total: list.length, noPrice: [], noEffect: [], unlockOnly: 0, byTable: [], later: [] };
    for (const x of list) {
      const key = kind + ':' + x.name;
      if (I[key] === undefined) o.noPrice.push(x.name);
      else if (!used.has(key)) {
        // explorerAtk only counts in map expeditions, which produce nothing on the Earth
        const own = Object.entries(x.effects || {}).filter(([k, v]) => v !== 0 && k !== 'explorerAtk').map(([k]) => k), table = (TB.fx[key] || []).map(([k]) => k);
        const block = Object.keys(DEPOIS).find(k => DEPOIS[k].includes(key));
        if (block) o.later.push(x.name + ': ' + block);
        else if (kind !== 'b' && own.length && own.every(k => table.includes(k))) o.byTable.push(x.name);
        else if (kind === 'b' || effects(x)) o.noEffect.push(x.name);
        else o.unlockOnly++;
      }
    }
  }
  const known = new Set(Object.keys(TB.perks).filter(p => ['paragonRatio', 'priceRatio'].some(e => TB.perks[p].efeitos[e])));
  out.perks = { total: game.prestige.perks.length, noEffect: game.prestige.perks.map(p => p.name).filter(p => !known.has(p)) };
  return out;
}

const [a, b, c] = process.argv.slice(2);
(a === '--missing' ? missing() : a === '--scene' ? photo(b, c) : a === '--film' ? CENAS.filme(b, c) : photo(a))
  .then(o => process.stdout.write(JSON.stringify(o) + '\n', () => process.exit(0)))
  .catch(e => { process.stderr.write(e.stack + '\n'); process.exit(1); });
