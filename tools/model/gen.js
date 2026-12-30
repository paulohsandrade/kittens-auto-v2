// Tables for tools/model/model.js, generated from the game (read-only) + visible names from res/i18n/en.json.
// Usage: node tools/model/gen.js   ->  tools/model/tables.js
const fs = require('fs'), path = require('path');
console.log = console.info = console.warn = () => {};
const { boot } = require('../core/l2'); const { game, load } = boot(); load('-');
const { KG } = require('../core/loadgame');
const EN = JSON.parse(fs.readFileSync(path.join(KG, 'res/i18n/en.json'), 'utf8'));
const nome = x => { const s = x.label || x.title || (x.stages && x.stages[0].label) || x.name; const m = /^\$(.+)\$$/.exec(s); return m ? (EN[m[1]] || x.name) : s; };
const BASE = 'catnip wood minerals coal iron titanium gold oil uranium manpower science culture faith furs ivory spice starchart unicorns beam slab plate steel concrate gear alloy scaffold ship parchment manuscript compedium blueprint megalith plastic'.split(' ');
// paid only by Cryptotheology and the ziggurat items below: at the end, because model.js names the resources above by position
const CRYPTO_RES = ['relic', 'void', 'necrocorn', 'paragon', 'alicorn', 'unobtainium', 'tears', 'sorrow'];
// crafted only for the data center; last, so the positions above stay
const RES = BASE.concat(CRYPTO_RES, 'microchip');
const items = [], ix = {};
function add(kind, x, ratio, prices, res) {
  const p = prices.map(q => [q.name, q.val]);
  if (!p.every(q => (res || (['c', 'z', 'a', 'sm', 'sp'].includes(kind) ? RES : BASE)).includes(q[0]))) return;
  const key = kind + ':' + x.name; ix[key] = items.length;
  items.push({ key, nome: nome(x), ratio, p, pre: [], start: false });
}
for (const b of game.bld.buildingsData) { const st = b.stages ? b.stages[0] : b; add('b', Object.assign({ label: st.label || b.label }, { name: b.name }), st.priceRatio || b.priceRatio, st.prices || b.prices); }
for (const t of game.science.techs) add('t', t, 1, t.prices);
for (const t of game.science.policies) add('p', t, 1, t.prices);
for (const t of game.workshop.upgrades) add('u', t, 1, t.prices);
const rel = game.religion.religionUpgrades;
for (const t of rel) add('r', t, t.priceRatio || 1, t.prices);
const X = [['ship', 'navigation'], ['compedium', 'philosophy'], ['manuscript', 'construction']];
for (const [n] of X) { const c = game.workshop.getCraft(n); add('x', c, 1.0001, c.prices); }
const KIND = { buildings: 'b', tech: 't', policies: 'p', upgrades: 'u' };
function unlocks(kind, x) {
  const me = ix[kind + ':' + x.name]; if (me === undefined) return;
  for (const [m, names] of Object.entries(x.unlocks || {})) if (KIND[m]) for (const n of names) { const j = ix[KIND[m] + ':' + n]; if (j !== undefined) items[j].pre.push(items[me].key); }
}
for (const b of game.bld.buildingsData) unlocks('b', b);
for (const b of game.science.techs) unlocks('t', b);
for (const b of game.science.policies) unlocks('p', b);
for (const b of game.workshop.upgrades) unlocks('u', b);
for (const [n, t] of X) items[ix['x:' + n]].pre.push('t:' + t);
for (const k of ['b:field', 'b:hut', 'b:library', 'b:workshop', 't:calendar']) items[ix[k]].start = true;
for (const b of game.workshop.upgrades) if (b.unlocked && ix['u:' + b.name] !== undefined) items[ix['u:' + b.name]].start = true;
for (const b of rel) if (ix['r:' + b.name] !== undefined) { items[ix['r:' + b.name]].start = true; items[ix['r:' + b.name]].worship = b.faith; }
// Cryptotheology ('c:'): stackable, opened by the transcendence tier; mausoleum and darkParacosm also need a
// feature flag, so they only open when the snapshot says so (tier 0). Added last: the other indexes stay
const CRYPTO = ['blackObelisk', 'blackNexus', 'blackCore', 'blackLibrary', 'blackRadiance', 'blazar', 'mausoleum', 'holyGenocide', 'darkParacosm'];
for (const n of CRYPTO) {
  const t = game.religion.getTU(n);
  add('c', t, t.priceRatio, t.prices);
  const it = items[ix['c:' + n]];
  it.tier = t.evaluateLocks ? 0 : t.tier;
  if (t.prices.some(q => q.priceRatio)) it.ratios = t.prices.map(q => q.priceRatio || t.priceRatio);   // price ratio per resource
}
// ziggurat upgrades ('z:'), stackable, open only when the snapshot says so
for (const n of game.religion.zigguratUpgrades.map(x => x.name)) { const t = game.religion.getZU(n); add('z', t, t.priceRatio, t.prices); }
// pacts ('a:'): stackable at a flat price, limited by the free pact slots (model.js)
const PACTS = ['pactOfCleansing', 'pactOfDestruction', 'pactOfExtermination', 'pactOfPurity', 'pactOfArcane', 'pactOfChronicler'].map(n => game.religion.getPact(n));
for (const t of PACTS) add('a', t, 1, t.prices);
add('a', game.religion.getPact('payDebt'), 1, [{ name: 'necrocorn', val: 0 }]);   // price = the debt (model.js)
// space missions ('sm:') and the Earth and Moon buildings ('sp:'). `pre` here needs ALL entries (model.js open)
for (const [m, planet, antes] of [['orbitalLaunch', 'cath', 't:rocketry'], ['moonMission', 'moon', 'sm:orbitalLaunch']]) {
  const pg = game.space.programs.find(x => x.name === m);
  add('sm', pg, 1, pg.prices); items[ix['sm:' + m]].pre.push(antes);
  for (const b of game.space.planets.find(p => p.name === planet).buildings) {
    add('sp', b, b.priceRatio || 1.15, b.prices);
    if (ix['sp:' + b.name] !== undefined) items[ix['sp:' + b.name]].pre.push('sm:' + m, ...(b.requiredTech || []).map(t => 't:' + t));
  }
}
// metaphysics (paid with unobtainium) and the initial Metaphysics perks ('k:', paid with paragon; BACKLOG 5.3)
add('t', game.science.get('metaphysics'), 1, game.science.get('metaphysics').prices, RES);
for (const t of game.science.techs) if (((t.unlocks || {}).tech || []).includes('metaphysics')) items[ix['t:metaphysics']].pre.push('t:' + t.name);
const INICIAIS = ['engeneering', 'megalomania', 'goldenRatio', 'divineProportion', 'vitruvianFeline', 'renaissance', 'chronomancy', 'astromancy', 'anachronomancy', 'diplomacy', 'adjustmentBureau'];
// later perks the model also buys: Ambassadors (behind Diplomacy) and Treaties (behind Ambassadors); step 6.4
const PERKS_K = INICIAIS.concat('ambassadors', 'treaties');
for (const n of PERKS_K) { const p = game.prestige.getPerk(n); add('k', p, 1, p.prices, RES); items[ix['k:' + n]].start = !!p.defaultUnlocked; }
for (const n of PERKS_K) for (const m of (game.prestige.getPerk(n).unlocks || {}).perks || []) if (ix['k:' + m] !== undefined) items[ix['k:' + m]].pre.push('k:' + n);
const blocks = [];
for (const t of game.science.policies) for (const n of t.blocks || []) if (ix['p:' + n] !== undefined && ix['p:' + t.name] !== undefined) blocks.push(['p:' + t.name, 'p:' + n]);
const perks = {};
for (const p of game.prestige.perks) perks[p.name] = { nome: nome(p), efeitos: Object.assign({}, p.effects) };
const resources = {};
for (const r of RES) resources[r] = nome(game.resPool.get(r));
// static effects that feed storage and housing (docs/MODEL_ENGINE.md). Items whose numbers the game computes are
// left out here and written in model.js (efeitos).
const STORE = 'barnRatio|warehouseRatio|maxKittens|harborRatio|harborCoalRatio|globalResourceRatio|cultureFromManuscripts|technocracyScienceCap|onAHillCultureCap|cultureMaxRatioBonus|observatoryRatio|libraryRatio|biolabBiofuelScienceMaxRatio|shipLimit|harborLimitRatioPolicy|zigguratTempleEffectPolicy';
// production: per resource multipliers, plus what changes the output of the kittens
const WORK = 'skillMultiplier|boostFromLeader|happinessKittenProductionRatio|lumberMillRatio|magnetoRatio|magnetoBoostRatio|productionRatio|pyramidGlobalProductionRatio|pyramidFaithRatio|coalRatioGlobalReduction|corruptionRatio|corruptionBoostRatio|blsCorruptionRatio|necrocornCorruptionInterference'
  // energy and industry (Bloco 2)
  + '|energyProduction|energyConsumption|energyProductionRatio|energyConsumptionRatio|energyConsumptionIncrease|oilWellRatio|smelterRatio'
  + '|calcinerRatio|calcinerSteelRatio|calcinerSteelCraftRatio|calcinerSteelReactorBonus|calcinerSteelRatioBonus|magnetoBoostBonusPolicy'
  + '|reactorEnergyRatio|reactorThoriumPerTick|solarFarmRatio|hydroPlantRatio|solarFarmSeasonRatio|biofuelRatio|biolabEnergyRatio|acceleratorRatio|uplinkDCRatio|uplinkLabRatio'
  // policies, pollution, leader and engineers (Bloco 3 PR 2)
  + '|hunterRatio|luxuryHappinessBonus|consumableLuxuryHappiness|environmentHappinessBonus|environmentUnhappiness|mintRatio|mintIvoryRatio'
  + '|goldCostReduction|factoryCostReduction|cathPollutionRatio|environmentFactoryCraftBonus|t[1-5]CraftRatio|UniversalKnowHow|huntCatpowerDiscount'
  + '|tradeCatpowerDiscount|tradeGoldDiscount|globalRelationsBonus|arrivalSlowdown|faithFromManuscripts|[A-Za-z]+AutomationBonus'
  // sky events (calendar.js) and Void Resonators (voidOrder)
  + '|riftChance|ivoryMeteorChance|ivoryMeteorRatio|alicornChance|alicornPerTickRatio|voidResonance'
  // pacts: what each one adds (the Black Pyramid multiplies it, model.js), Umbra and Black Library boosts
  + '|pact(GlobalResourceRatio|GlobalProductionRatio|FaithRatio|SpaceCompendiumRatio|BlackLibraryBoost|craftRatio|UniversalKnowHow|timeRatio)|umbraBoostRatio|blackLibraryBonus';
const FX = new RegExp('(Max|MaxRatio)$|^(' + STORE + '|' + WORK + ')$|^(' + BASE.join('|') + ')(Ratio|JobRatio|PolicyRatio|RatioReligion|SuperRatio|GlobalRatio|PerTickBase)$');
const CALC = ['b:barn', 'b:warehouse', 'b:harbor', 'b:library', 'b:observatory', 'b:biolab', 'b:mint', 'b:temple', 'b:chapel', 'b:ziggurat', 'p:liberty', 'u:compositeBow', 'u:bolas', 'u:huntingArmor'];
const fx = {};
const put = (key, effects) => { const l = Object.entries(effects || {}).filter(([n, v]) => v && FX.test(n)); if (l.length) fx[key] = l; };
for (const [kind, list] of [['b', game.bld.buildingsData], ['t', game.science.techs], ['p', game.science.policies], ['u', game.workshop.upgrades], ['r', rel],
  ['z', game.religion.zigguratUpgrades], ['tu', game.religion.transcendenceUpgrades], ['sp', game.space.planets.flatMap(p => p.buildings)],
  ['tm', game.time.chronoforgeUpgrades], ['vs', game.time.voidspaceUpgrades], ['a', PACTS]])
  for (const x of list) {
    const key = kind + ':' + x.name;
    if (CALC.includes(key)) continue;
    if (x.stages) x.stages.forEach((st, n) => put(key + (n ? '#' + n : ''), st.effects)); else put(key, x.effects);
  }
// the Cryptotheology items ('c:') carry the effects of their transcendence upgrade
for (const x of game.religion.transcendenceUpgrades) if (fx['tu:' + x.name] && ix['c:' + x.name] !== undefined) fx['c:' + x.name] = fx['tu:' + x.name];
// prices of the second stage of a building; absent when one of its resources is not modelled (data center, spaceport)
const estagios = {};
for (const b of game.bld.buildingsData) {
  const st = b.stages && b.stages[1];
  if (st && st.prices.every(q => BASE.includes(q.name) || (b.name === 'library' && q.name === 'microchip')))estagios['b:' + b.name] = { ratio: st.priceRatio || b.priceRatio, p: st.prices.map(q => [q.name, q.val]) };
}
const fxBase = Object.fromEntries(Object.entries(game.bld.effectsBase).filter(([n, v]) => v && FX.test(n)));
// what engineers need of each craft (village.js updateResourceProduction, workshop.js getEffectEngineer)
const crafts = {};
for (const c of game.workshop.crafts) if (RES.includes(c.name)) crafts[c.name] = [c.tier, c.progressHandicap];
// cycle effects (numerology: space buildings; numeromancy: festival), by calendar.cycle
const cycles = game.calendar.cycles.map(c => ({ e: c.effects, f: c.festivalEffects }));
// what one ambassador does, before skill and rank (village.js job 'ambassador')
const embaixador = Object.assign({}, game.village.getJob('ambassador').modifiers);
const T = { RES, items, blocks, perks, resources, fx, fxBase, estagios, crafts, cycles, embaixador };
fs.writeFileSync(path.join(__dirname, 'tables.js'), '// generated by tools/model/gen.js - do not edit\n(function (g) { const T = ' + JSON.stringify(T) + ';\nif (typeof module !== "undefined") module.exports = T; else g.KA_TABLES = T; })(this);\n');
process.stdout.write(`${items.length} items, ${Object.keys(perks).length} perks\n`, () => process.exit(0));
