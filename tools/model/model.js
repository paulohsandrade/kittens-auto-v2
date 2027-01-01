// Official JS model (V4 section 2): criar(snapshot), avancar(sim, plano), avaliar(snapshot, plano, meta).
// Port of docs/prototipo-plano-rapido/sim.h (expected-value, event-jumping). Same file in Node and in a Web Worker
// (load tables.js first there). No browser or game access.
(function (g) {
'use strict';
const TB = typeof require === 'function' ? require('./tables.js') : g.KA_TABLES;
const RES = TB.RES, NR = RES.length, IT = TB.items, NI = IT.length;
const R = {}; RES.forEach((n, i) => { R[n] = i; });
const I = {}; IT.forEach((x, i) => { I[x.key] = i; });
const PR = IT.map(x => x.p.map(q => R[q[0]])), PV = IT.map(x => x.p.map(q => q[1])), PRE = IT.map(x => x.pre.map(k => I[k]));
const KIND = IT.map(x => x.key[0]), RATIO = IT.map(x => x.ratio);
const BL = TB.blocks.map(b => [I[b[0]], I[b[1]]]);
const BLK = IT.map((x, i) => BL.filter(b => b[0] === i).map(b => b[1]));
const WOR = Float64Array.from(IT, x => x.worship || 0), START = Uint8Array.from(IT, x => x.start ? 1 : 0), ONCE = Uint8Array.from(IT, x => x.ratio <= 1 && x.key[0] !== 'a' ? 1 : 0), REL = Uint8Array.from(IT, x => x.key[0] === 'r' ? 1 : 0);
const CRY = Uint8Array.from(IT, x => x.key[0] === 'c' ? 1 : 0), TIER = Int32Array.from(IT, x => x.tier || 0), PRAT = IT.map(x => x.ratios || null);
const id = k => { if (I[k] === undefined) throw new Error('unknown item ' + k); return I[k]; };
const B = {}, Tc = {}, P = {}, U = {}, Rl = {}, X = {}, Cr = {}, Zg = {}, Pa = {}, Sp = {}, Pk = {};
IT.forEach((x, i) => { ({ b: B, t: Tc, p: P, u: U, r: Rl, x: X, c: Cr, z: Zg, a: Pa, s: Sp, k: Pk })[x.key[0]][x.key.slice(x.key.indexOf(':') + 1)] = i; });
// space missions ('sm:') and buildings ('sp:'); LUA = needs the Moon reached
const SPI = IT.map((x, i) => i).filter(i => KIND[i] === 's'), LUA = Uint8Array.from(IT, x => x.key.startsWith('sp:') && x.pre.includes('sm:moonMission') ? 1 : 0);
const MP = Tc.metaphysics;
// payDebt is a purchase, not a pact: no slot, price = the whole debt
const PD = Pa.payDebt, PACTS = Object.values(Pa).filter(i => i !== PD);
// religion.js: pact slots from the mausoleum (more with Radical Xenophobia) and the policy itself; each pact takes one
function vagas(s) {
  if (s.fraturado) return 0;
  const rx = s.c[P.radicalXenophobia] > 0 ? 1 : 0;
  let n = s.c[Cr.mausoleum] * (1 + rx) + 5 * rx;
  for (const i of PACTS) n -= s.c[i];
  return n;
}
// religion.js blackPyramid: the pacts' effects, times the TT above 24, the pyramids and the debt penalty
function piramide(s, E) {
  // necrocorns a day (negative) and the debt recovery of the pacts (religion.js pactsManager, blackPyramid)
  E.necrocornPerDay = PACTS.reduce((n, i) => n + s.c[i], 0) * (s.upfront ? -.00045 : -.0005);
  E.deficitRecoveryRatio = (s.c[Pa.pactOfCleansing] * .003 - s.c[Pa.pactOfDestruction] * .0001 + s.c[Pa.pactOfPurity] * .005) * s.c[Zg.blackPyramid];
  const lb = s.sifao ? 5 : 0;
  const pena = s.fraturado || s.deficit >= 50 ? 0 : s.deficit <= lb ? 1 : 1 - (s.deficit - lb) / (50 - lb);
  const k = Math.max(s.tt - 24, 1) * s.c[Zg.blackPyramid] * pena;
  const soma = (de, para, m) => { if (E[de]) E[para] = (E[para] || 0) + E[de] * m; };
  // the fractured punishment halves storage, production and faith (religion.js pact 'fractured'); pena is 0 then
  if (s.fraturado) for (const n of ['pyramidGlobalResourceRatio', 'pyramidGlobalProductionRatio', 'pyramidFaithRatio']) E[n] = (E[n] || 0) - .5;
  soma('pactGlobalResourceRatio','pyramidGlobalResourceRatio', k);
  soma('pactGlobalProductionRatio', 'pyramidGlobalProductionRatio', k);
  soma('pactFaithRatio', 'pyramidFaithRatio', k);
  soma('pactSpaceCompendiumRatio', 'pyramidSpaceCompendiumRatio', k);
  soma('pactcraftRatio', 'craftRatio', k);
  soma('pactUniversalKnowHow', 'UniversalKnowHow', k);
  soma('pacttimeRatio', 'timeRatio', k);
  soma('pactBlackLibraryBoost', 'blackLibraryBonus', k * .02 * (1 + s.cemiterio));   // unicornGraveyard
}
const FASC = P.fascism, CAPPED = [1, 2, 10, 3, 4, 6, 5];
const LABOR = '';   // labor rules of the follower (same text as LABOR in kittens-auto.js)
const LOG = B.logHouse, TYPE = Uint8Array.from(IT, x => x.key[0] === 'x' ? 1 : x.key === 'b:hut' ? 2 : x.key[0] === 'b' ? 3 : 0);
const [catnip, wood, minerals, coal, iron, titanium, gold, oil, uranium, manpower, science, culture, faith, furs, ivory, spice, starchart, unicorns, beam, slab, plate, steel, concrate, gear, alloy, scaffold, ship, parchment, manuscript, compedium, blueprint, megalith, plastic] = RES.map((_, i) => i);
const { alicorn, necrocorn, sorrow } = R;
const WORKED = new Set([catnip, wood, minerals, science, coal, manpower, furs, ivory, titanium, spice]);   // what jobs, hunts and trades bring
function ldr(e, lim) { const a = Math.abs(e), m = .75 * lim; if (a <= m) return e; const d = a - m, q = .25 * lim; const r = m + (1 - q / (d + q)) * q; return e < 0 ? -r : r; }
const CR = [[beam, [wood], [175]], [slab, [minerals], [250]], [plate, [iron], [125]], [steel, [coal, iron], [100, 100]], [concrate, [slab, steel], [2500, 25]], [gear, [steel], [15]], [alloy, [titanium, steel], [10, 75]], [scaffold, [beam], [50]],
  [ship, [starchart, plate, scaffold], [25, 150, 100]], [parchment, [furs], [175]], [manuscript, [culture, parchment], [400, 25]], [compedium, [science, manuscript], [9000, 55]], [blueprint, [science, compedium], [25000, 25]], [megalith, [beam, slab, plate], [25, 50, 5]], [plastic, [oil], [1000]],
  [R.microchip, [plastic, gold, spice], [50, 1000, 750]]];
const CIDX = new Int32Array(NR).fill(-1); CR.forEach((c, i) => { CIDX[c[0]] = i; });
// leader price discounts (village.js getEffectLeader): 1 = scientist (techs, upgrades), 2 = wise (religion)
const DK = Uint8Array.from(IT, x => x.key[0] === 't' || x.key[0] === 'u' ? 1 : x.key[0] === 'r' ? 2 : 0);
const XR = Int32Array.from(IT, x => x.key[0] === 'x' ? R[x.key.slice(2)] : -1);
// leader trait that boosts each craft (resources.js tag)
const TAG = []; for (const n of ['plate', 'steel', 'gear', 'alloy']) TAG[R[n]] = 'metallurgist'; for (const n of ['concrate', 'plastic']) TAG[R[n]] = 'chemist';
const J = { wood: 0, farm: 1, sci: 2, hunt: 3, mine: 4, priest: 5, geo: 6 };
const WINDOW = 13;
const FACT = ['wood', 'minerals', 'science', 'manpower', 'catnip', 'culture', 'faith', 'iron', 'coal', 'gold', 'oil'];
const opts = o => Object.assign({ hook: null, window: WINDOW, hap0: 10, tmax: 1000 * 4000, dedup: false, release: 0, lead: false, room: false, priests: false, rest: .25, lux: 1, luxShare: .12, skillCap: .14, cal: 1, jobPrices: null, jobMove: .2 }, o);

// Religion formulas of the game (religion.js 1549-1691, buildings.js temple/chapel); compared with it in religiontest.js.
// x: { worship, epiphany, tt, obelisks (Black Obelisk on), atheism (times the challenge was won) }
const udr = (v, s) => (Math.sqrt(1 + v / s * 8) - 1) / 2;
const religion = {
  solar: x => ldr(udr(x.worship, 1000) / 100, 10 + .05 * x.tt * x.obelisks + (x.atheism > 0 ? x.tt : 0)) * (1 + ldr(.1 * x.atheism, 4)),
  apocrypha: epiphany => udr(epiphany, .1) * .1,   // extra Worship per faith praised
  adoreGain: (worship, tt, bonus) => worship / 1e6 * (tt + 1) * (tt + 1) * (bonus || 1.01),   // the button gives 1.01, a reset gives 1; tt = 0 without Transcendence
  transcendPrice: tt => { const total = n => { const v = Math.exp(n) / 10; return .05 * v * (v + 1); }; return total(tt + 1) - total(tt); },
  faithMax: (temples, sunAltar, goldenSpire, chapels, frescoes, karma) => temples * (100 + 50 * sunAltar) * (goldenSpire > 0 ? 1.4 + .1 * goldenSpire : 1) + (frescoes > 0 ? chapels * udr(frescoes, 1.65) * karma : 0),
  // End of a game, right before the reset (ticket 03): the worship becomes TT. The only copy of the order.
  // praise / adore / transcend: allowed (switch on and upgrade bought); transcendence: bought (Adore counts the tiers).
  closing: x => {
    let { worship, faith, epiphany, tt } = x;
    const steps = [];
    const up = () => { while (x.transcend && epiphany > religion.transcendPrice(tt)) { epiphany -= religion.transcendPrice(tt); tt++; steps.push('transcend'); } };
    if (x.praise && faith > 0) { worship += faith * (1 + religion.apocrypha(epiphany)); steps.push('praise'); }
    up();
    if (x.praise && x.adore && worship > 0) { epiphany += religion.adoreGain(worship, x.transcendence ? tt : 0); worship = .01; steps.push('adore'); }
    up();
    return { steps, tt, epiphany, worship };
  },
};
// The score of a game (ticket 11), lower is better: the years, cheaper by 10% for each TT gained at the reset.
const TT_WORTH = 1.10;   // owner, 2026-12-31: up to 10% more years for 1 TT
const ttProgress = (tt, epiphany) => tt + Math.min(.99, Math.max(0, epiphany) / religion.transcendPrice(tt));
// end: {tt, epiphany} after closing(); start: the same at the beginning of the game
const runScore = (years, end, start) => years / Math.pow(TT_WORTH, ttProgress(end.tt, end.epiphany) - ttProgress(start.tt, start.epiphany));
// what a reset of this simulation would leave; only reads the sim
function endOf(sim) {
  const tr = sim.c[Rl.transcendence] > 0;
  const x = religion.closing({ worship: sim.worship, faith: sim.r[R.faith], epiphany: sim.epiphany, tt: sim.tt, praise: true, adore: sim.c[Rl.apocripha] > 0, transcend: tr, transcendence: tr });
  return { tt: x.tt, epiphany: x.epiphany };
}

// Storage and housing as the game adds them up (core.js updateEffectCached, resources.js updateMaxValue):
// static effects from the game's tables, plus the ones the game computes (buildings.js calculateEffects).
const FX = TB.fx || {}, FXI = IT.map((x, i) => KIND[i] !== 's' && FX[x.key] || null), FXI1 = IT.map((x, i) => KIND[i] !== 's' && (FX[x.key + '#1'] || FX[x.key]) || null);   // 's': s.fora + spFx
const CAPS = ['catnip', 'wood', 'minerals', 'coal', 'iron', 'titanium', 'gold', 'oil', 'uranium', 'manpower', 'science', 'culture', 'faith'];
const BASE_METAL = new Set(['iron', 'titanium', 'gold', 'uranium']);
const somar = (E, list, n) => { for (const [k, v] of list) E[k] = (E[k] || 0) + v * n; };
const udrS = (v, s) => (Math.sqrt(1 + v / s * 8) - 1) / 2;
// breweries at work: switched on, slowed when catnip or spice run short (buildings.js brewery); k = consumption ratio
function brewery(s) {
  const on = s.c[B.brewery] - s.off[B.brewery], k = 1 - (s.c[P.stoicism] > 0 ? .25 : 0);
  return { k, n: on > 0 ? on * Math.min(1, s.r[catnip] / (k * on), s.r[spice] / (.1 * k * on)) : 0 };
}
function efeitos(s) {
  const c = s.c, r = s.r, E = {};
  for (let i = 0; i < NI; i++) {
    if (c[i] <= 0) continue; const l = s.stage[i] ? FXI1[i] : FXI[i]; if (l === null) continue;
    somar(E, l, c[i]);
    // as the game: a building switched off counts for storage (and biolab ratios), not for the rest
    if (s.off[i] > 0) for (const [k, v] of l) if (!k.endsWith('Max') && !(i === B.biolab && k.endsWith('Ratio'))) E[k] -= v * s.off[i];
  }
  somar(E, Object.entries(s.fora), 1);
  // space buildings bought by the model: the ones in the save are already in s.fora
  if (s.spBase !== null) for (const i of SPI) {
    const n = c[i] - s.spBase[i]; if (n <= 0 || s.spFx[i] === null) continue;
    somar(E, s.spFx[i], n);
    if (i === Sp.spaceStation) E.scienceRatio = (E.scienceRatio || 0) + .5 * n * s.cicloEstacao;
  }
  const br = E.barnRatio || 0, wr = 1 + (E.warehouseRatio || 0), silos = c[U.silos] > 0;
  // barn/warehouse ratios apply to the buildings AND to the base storage
  const bw = (vals, n) => {
    if (n <= 0) return;
    for (const k in vals) {
      let v = vals[k];
      if (k === 'catnipMax' && silos) v *= 1 + br * .25;
      if (k === 'woodMax' || k === 'mineralsMax' || k === 'ironMax') v *= (1 + br) * wr;
      if (k === 'coalMax' || k === 'titaniumMax' || k === 'goldMax') v *= wr;
      E[k] = (E[k] || 0) + v * n;
    }
  };
  bw(TB.fxBase, 1);
  bw({ catnipMax: 5000, woodMax: 200, mineralsMax: 250, coalMax: 60, ironMax: 50, titaniumMax: 2, goldMax: 10 }, c[B.barn]);
  if (!s.stage[B.warehouse]) bw({ catnipMax: silos ? 750 : 0, woodMax: 150, mineralsMax: 200, coalMax: 30, ironMax: 25, titaniumMax: 10, goldMax: 5 }, c[B.warehouse]);
  if (c[B.harbor] > 0) {
    const h = { catnipMax: 2500, woodMax: 700, mineralsMax: 950, coalMax: 100 * (1 + (E.harborCoalRatio || 0)), ironMax: 150, titaniumMax: 50, goldMax: 25 };
    if (c[U.cargoShips] > 0) {
      const lim = 2.25 + (E.shipLimit || 0) * c[B.reactor] * (1 + (E.harborLimitRatioPolicy || 0)), k = 1 + ldr((E.harborRatio || 0) * r[ship], lim);
      for (const n in h) h[n] *= k;
    }
    bw(h, c[B.harbor]);
  }
  const add = (k, v) => { E[k] = (E[k] || 0) + v; };
  add('goldMax', 100 * wr * c[B.mint]);
  // spaceports raise what the Moon bases store (space.js moonBase calculateEffects)
  if (s.relGame && s.stage[B.warehouse] === 1 && c[Sp.moonBase] > 0)
    for (const [k, v] of FX['sp:moonBase'] || []) if (k.endsWith('Max')) E[k] = (E[k] || 0) + v * c[Sp.moonBase] * .0085 * (c[B.warehouse] - s.off[B.warehouse]);
  if (s.relGame) {
    E.pactsAvailable = vagas(s);
    piramide(s, E);
  }
  const lib = c[B.library], dc = s.stage[B.library] === 1;
  // uplink ties data centers and biolabs together (buildings.js library, biolab)
  const up = dc && c[U.uplink] > 0, upDC = up ? 1 + c[B.biolab] * (E.uplinkDCRatio || 0) : 1, upLab = up ? 1 + lib * (E.uplinkLabRatio || 0) : 1;
  // Machine Learning: each AI core (space, outside the item table) raises what the data centers store
  const ml = dc && s.fora.aiCoreOn && s.tem('machineLearning') ? 1 + s.fora.aiCoreOn * .1 * (s.tem('transkittenism') ? 1.1 : 1) : 1;
  add('scienceMax', lib * 250 * (1 + c[B.observatory] * (E.libraryRatio || 0)) * (dc ? 3 : 1) * upDC * ml);
  add('cultureMax', lib * (dc ? 250 : 10) * upDC * ml + 200 * c[B.chapel]);
  add('scienceMax', c[B.observatory] * (1 + (E.observatoryRatio || 0)) * (c[U.astrolabe] > 0 ? 1500 : 1000)
    + c[B.biolab] * 1500 * upLab * (c[U.biofuel] > 0 ? 1 + (E.biolabBiofuelScienceMaxRatio || 0) * c[B.biolab] : 1));
  // accelerators store only with energy rifts
  const acc = c[B.accelerator];
  if (acc > 0) {
    if (c[U.energyRifts] > 0) { const k = acc * (1 + (E.acceleratorRatio || 0)); add('catnipMax', 30000 * k); add('woodMax', 20000 * k); add('mineralsMax', 25000 * k); add('coalMax', 2500 * k); add('ironMax', 7500 * k); add('titaniumMax', 750 * k); add('goldMax', 250 * k); }
    if (s.tem('lhc')) add('scienceMax', 2500 * acc);
  }
  const t = c[B.temple], sch = c[Rl.scholasticism], tpl = c[Rl.templars], bas = c[Rl.basilica];
  if (tpl) add('manpowerMax', t * (50 + 25 * tpl));
  if (sch) add('scienceMax', t * (400 + 100 * sch));
  if (bas) add('cultureMax', t * (75 + 50 * bas));
  // temple base 100 and chapel frescoes (religion.faithMax is the same formula plus nothing else)
  add('faithMax', religion.faithMax(t, c[Rl.sunAltar], c[Rl.goldenSpire], c[B.chapel], c[Rl.frescoes], s.karmaRes));
  add('cultureMaxRatio', c[B.ziggurat] * (.08 + (E.cultureMaxRatioBonus || 0)));
  if (c[P.liberty] > 0 && !s.ironWill) add('maxKittens', 1);
  // the game gives these hunting upgrades storage only in Iron Will
  if (s.ironWill) add('manpowerMax', 100 * c[U.compositeBow] + 200 * c[U.bolas] + 600 * c[U.huntingArmor]);
  // the workshop's own base: tankers, compendia, manuscripts
  add('oilMax', Math.floor(s.tanker * 500));
  // workshop.js: with Codex Leviathanianus the compendium limit grows with the TT, more with Black Library
  const codex = s.codex ? 1 + .05 * (1 + c[Cr.blackLibrary] * (.02 + (E.blackLibraryBonus || 0))) * s.tt : 1;
  const sciCap = (((E.scienceMax || 0) + (E.pyramidSpaceCompendiumRatio || 0) * s.ciEspaco) * (s.ironWill ? 10 : 1) +(dc ? lib * 1000 * upDC * ml : 0)) * codex;
  add('scienceMax', Math.min(Math.floor(r[compedium] * 10), sciCap));
  s.msTeto = Math.max(0, Math.floor(r[manuscript]));
  add('cultureMax', udrS(s.msTeto, .01) * (1 + (E.cultureFromManuscripts || 0)));
  // production effects the game computes (buildings.js calculateEffects, science.js)
  const on = i => c[i] - s.off[i];
  add('scienceRatio', .1 * on(B.library) + .25 * (1 + (E.observatoryRatio || 0)) * on(B.observatory) + .35 * (c[U.biofuel] > 0 && c[B.biolab] > 0 ? 1 + on(B.biolab) / c[B.biolab] : 1) * c[B.biolab]);
  // the table already has the mill's .1 and the botanists' .25 (only real in Iron Will)
  add('woodRatio', .1 * (E.lumberMillRatio || 0) * on(B.lumberMill) - (!s.ironWill && c[P.sharkRelationsBotanists] > 0 ? .25 : 0));
  if (c[P.liberty] > 0) add('happinessKittenProductionRatio', .1);
  if (c[U.deepMining] > 0) add('coalPerTickBase', .003 * on(B.mine));
  if (!s.atheismNow) add('faithPerTickBase', (c[Tc.theology] > 0 ? .0015 * on(B.temple) : 0) + .005 * on(B.chapel));
  if (c[U.compositeBow] > 0) add('manpowerJobRatio', .5);
  if (c[P.sharkRelationsBotanists] > 0) add('manpowerRatio', .01 * brewery(s).n);
  if (c[U.orbitalGeodesy] > 0) add('uraniumPerTickBase', .0005 * on(B.quarry));
  if (c[FASC] > 0) add('logHouseCostReduction', .5);
  if (c[P.spiderRelationsGeologists] > 0) { const b = Math.min(.002 * s.spiders, .15); add('mineralsPolicyRatio', b); add('coalPolicyRatio', b); add('goldPolicyRatio', b); }
  if (c[P.dragonRelationsAstrologers] > 0) {   // follow the year of the cycle; the table has one step
    const cy = (s.cycle + Math.floor((s.t - s.t0) / 4000)) % 5 + 1;
    add('starchartPolicyRatio', .03 * (cy - 1)); add('starEventChance', .004 * cy);
  }
  const ff = E.faithFromManuscripts || 0;
  if (ff > 0) {   // workshop.js: manuscripts hold faith too
    const teto = 10000 + religion.faithMax(t, c[Rl.sunAltar], c[Rl.goldenSpire], c[B.chapel], c[Rl.frescoes], s.karmaRes) * .15, m = Math.floor(r[manuscript]), lim = .01 * teto * (teto + 1);
    add('faithMax', ff * (m > lim ? teto * ldr(1 + .021715 * Math.log(m / lim), 10) : udrS(m, .02)));
  }
  energia(s, E);
  torre(s, E);
  return E;
}
// amphitheatre stage 1 (buildings.js amphitheatre action): the broadcast tower's culture follows the energy surplus
// (up to 1.75 times) and the satellites; the table carries its flat 1 per tick and 300 of storage
function torre(s, E) {
  if (s.stage[B.amphitheatre] !== 1) return;
  const e = s.eProd / s.eCons, k = e > 1 ? Math.min(e, 1.75) : 1, sat = 1 + s.sats * (s.c[U.satelliteRadio] > 0 ? .005 : 0);
  s.torre = Math.floor(k * 1000) / 1000 * sat;
  E.cultureMax = (E.cultureMax || 0) + s.c[B.amphitheatre] * (Math.floor(300 * k * 1000) / 1000 * sat - 300);
}
// The follower's energy emergency (kittens-auto.js energySafe, shedEnergy, buyPower), saved games only.
const usoLua = s => { for (const [k, x] of FX['sp:moonOutpost'] || []) if (k === 'energyConsumption') return x; return 0; };
// W one more unit of item i draws, before the consumption ratio. Below 130 kittens only buildings are looked at
function usoEnergia(s, i, late) {
  const c = s.c, on = j => c[j] - s.off[j], st = s.stage[i] === 1;
  if (KIND[i] === 'b') {
    if (i === B.library) return st ? (s.tem('cryocomputing') ? 1 : 2) : 0;
    if (i === B.warehouse) return st ? 5 : 0;
    if (i === B.calciner) return 1;
    if (i === B.accelerator) return 2;
    if (i === B.biolab) return c[U.biofuel] > 0 ? 1 + ((s.E || {}).biolabEnergyRatio || 0) : 0;
    if (i === B.factory) return c[U.carbonSequestration] > 0 ? 4 : 2;
    if (i === B.oilWell) return c[U.pumpjack] > 0 ? 1 : 0;
    return 0;
  }
  if (!late) return 0;
  if (KIND[i] === 's') { for (const [k, x] of s.spFx[i] || []) if (k === 'energyConsumption') return x; return 0; }
  if (i === U.pumpjack) return on(B.oilWell);
  if (i === U.biofuel) return on(B.biolab) * (1 + ((s.E || {}).biolabEnergyRatio || 0));
  if (i === U.carbonSequestration) return 2 * on(B.factory);
  return 0;
}
// no purchase that would push consumption above 95% of the winter production
function energiaSegura(s, i) {
  const late = s.k >= 130, use = usoEnergia(s, i, late) * (late ? s.eMult : 1);
  if (!(use > 0) || s.eCons + use <= .95 * s.eWin) return true;
  if (late) s.short = true;
  return false;
}
// consumption above the winter production: switch consumers off; back on only up to 90% of it. One change per
// building per season. Returns whether anything changed
function desligaEnergia(s) {
  const c = s.c, limit = s.eWin, season = Math.floor(s.t / 1000) + 1;
  const SHED = [B.oilWell, B.calciner, B.accelerator, B.factory, B.biolab, Sp.moonOutpost];
  let cons = s.eCons, off = false, mudou = false;
  const unit = i => { const n = c[i] - s.off[i]; return s.eMult * (i === Sp.moonOutpost ? usoLua(s) : i === B.oilWell ? (s.autoOff[i] === 1 ? c[i] - s.off[i] : n) * usoEnergia(s, i, true) : usoEnergia(s, i, true)); };
  for (const i of SHED) {
    if (cons <= limit + 1e-9) break;
    const u = unit(i), on = c[i] - s.off[i];
    if (s.moved[i] === season || !(u > 0) || !(on > 0)) continue;
    if (i === B.oilWell) { if (s.autoOff[i] === 1) continue; s.autoOff[i] = 1; s.shed[i] = 1; cons -= u; }
    else { const n = Math.min(on, Math.ceil((cons - limit) / u - 1e-9)); s.off[i] += n; s.shed[i] += n; cons -= n * u; }
    off = mudou = true; s.moved[i] = season;
  }
  if (!off) for (let z = SHED.length - 1; z >= 0; z--) {
    const i = SHED[z], room = .9 * limit - cons;
    if (!(s.shed[i] > 0) || s.moved[i] === season) continue;
    const u = unit(i);
    if (i === B.oilWell) { if (u > room) continue; s.autoOff[i] = 0; s.shed[i] = 0; cons += u; }
    else {
      const left = Math.min(s.shed[i], s.off[i]), n = u > 0 ? Math.min(left, Math.floor(room / u + 1e-9)) : left;
      if (!(left > 0)) { s.shed[i] = 0; continue; }
      if (!(n > 0)) continue;
      s.off[i] -= n; s.shed[i] -= n; cons += n * u;
    }
    mudou = true; s.moved[i] = season;
  }
  s.short = cons > limit + 1e-9 || SHED.some(i => s.shed[i] > 0);
  return mudou;
}
// Energy as resources.js adds it up, from the buildings' computed effects (buildings.js calculateEffects); things
// outside the item table (s.fora) come with theirs. A shortage cuts what magnetos and reactors give.
function energia(s, E) {
  const c = s.c, on = i => c[i] - s.off[i], v = k => E[k] || 0, d = s.des, sem = i => s.autoOff[i] === 1;
  let prod = (s.fora.energyProduction || 0) + (s.relGame ? s.colhedores * ((s.E || {}).umbraBoostRatio || 0) : 0),   /* space.js hrHarvester */ cons = s.fora.energyConsumption || 0, solar = 0;
  // space buildings bought by the model (the save's are in s.fora); shed Moon outposts stop drawing
  if (s.relGame && s.spBase !== null) {
    for (const i of SPI) { const n = c[i] - s.spBase[i]; if (n > 0 && s.spFx[i] !== null) for (const [k, x] of s.spFx[i]) if (k === 'energyConsumption') cons += x * n; else if (k === 'energyProduction') prod += x * n; }
    cons -= usoLua(s) * s.shed[Sp.moonOutpost];
  }
  if (s.stage[B.pasture] === 1 && on(B.pasture) > 0) {   // solar farms follow the season
    const est = d.invAtivo ? 3 : Math.floor(s.t / 1000) % 4, sr = v('solarFarmSeasonRatio');
    let q = 2 * (1 + v('solarFarmRatio'));
    if (est === 3) q *= .75; else if (est === 1) q = q / .75 * (1 + (d.invAtivo ? 0 : ldr(.05 * d.inv, 2)));
    if ((est === 3 && sr === 1) || (est !== 1 && sr === 2)) q *= 1 + .15 * sr;
    prod += q * on(B.pasture);
    s.clean = q * on(B.pasture);
    if (est !== 3) solar = (q - 2 * (1 + v('solarFarmRatio')) * .75 * (sr === 1 ? 1.15 : 1)) * on(B.pasture);
  } else s.clean = 0;
  if (s.stage[B.aqueduct] === 1) prod += 5 * (1 + v('hydroPlantRatio')) * on(B.aqueduct);
  // thorium reactors lose their bonus without thorium or switched to run without it
  const semTorio = s.tem('thoriumReactors') && (sem(B.reactor) || !(s.thorium > 0));
  const rea = on(B.reactor);
  prod += on(B.steamworks) + 5 * on(B.magneto) + 10 * (1 + v('reactorEnergyRatio') - (semTorio ? .25 : 0)) * rea;
  s.clean += (s.stage[B.aqueduct] === 1 ? 5 * (1 + v('hydroPlantRatio')) * on(B.aqueduct) : 0) + 5 * (1 + v('reactorEnergyRatio') - (semTorio ? .25 : 0)) * rea + s.sats;
  s.dirty = on(B.steamworks) + 5 * on(B.magneto);
  if (s.stage[B.library] === 1) cons += (s.tem('cryocomputing') ? 1 : 2) * on(B.library);
  if (s.relGame && s.stage[B.warehouse] === 1) cons += 5 * on(B.warehouse);   // spaceport
  cons += on(B.calciner) + 2 * on(B.accelerator);
  if (c[U.biofuel] > 0) cons += (1 + v('biolabEnergyRatio')) * on(B.biolab);
  cons += 2 * (c[U.carbonSequestration] > 0 && !sem(B.factory) ? 2 : 1) * on(B.factory);
  if (c[U.pumpjack] > 0 && !sem(B.oilWell)) cons += on(B.oilWell);
  prod *= 1 + v('energyProductionRatio');
  // energy challenge (challenges.js): each completion lowers consumption; playing it doubles consumption
  s.eMult = (1 + v('energyConsumptionRatio') + v('energyConsumptionIncrease') + (d.enAtivo ? .1 * d.en : ldr(-.02 * d.en, 1))) * (d.enAtivo ? 2 : 1);
  cons *= s.eMult;
  s.eProd = prod; s.eCons = cons; s.eWin = prod - solar * (1 + v('energyProductionRatio'));
  // magnetos next to hydro plants work twice (phantoms)
  const mag = on(B.magneto);
  let ph = 0;
  if (mag > 0 && s.stage[B.aqueduct] === 1 && c[P.lizardRelationsEcologists] > 0) ph = Math.max(0, Math.min(Math.floor(Math.min(on(B.aqueduct) / 3, c[B.magneto] * .8)), c[B.magneto] - mag));
  if (ph > 0) E.magnetoRatio = v('magnetoRatio') + .02 * ph;
  if (on(B.steamworks) > 0) E.magnetoBoostRatio = v('magnetoBoostRatio') + v('magnetoBoostBonusPolicy') * on(B.steamworks);
  if (cons > prod) {
    let k = Math.max(.25, prod / cons);
    if (d.enPesq && !d.enAtivo) k = 1 - (1 - k) / 2;
    if (mag > 0) E.magnetoRatio -= .02 * (mag + ph) * (1 - k);
    if (rea > 0) E.productionRatio -= .05 * rea * (1 - k);
  }
}
// buildings.js: what goes into the air per tick, and what the stock of it does (calculatePollutionEffects)
function poluicao(s, E) {
  const c = s.c, on = i => c[i] - s.off[i], ligado = i => s.autoOff[i] !== 1;
  let prod = .08 * on(B.mine) + .25 * on(B.quarry) + .15 * on(B.smelter) * s.smNow + on(B.calciner) + on(B.steamworks) + 5 * on(B.magneto) + (s.tem('pumpjack') && ligado(B.oilWell) ? on(B.oilWell) : 0), cons = 0;
  if (!s.tem('carbonSequestration')) prod += 2 * on(B.factory); else if (ligado(B.factory)) cons -= 2 * on(B.factory); else prod += on(B.factory);
  const tot = s.clean + s.dirty, razao = 1 - (tot > 0 ? s.clean / tot : 0) / 2;
  s.polIn = prod * razao * (1 + (E.cathPollutionRatio || 0)) + cons;
  const b = 1e7, p = s.cathPol, L = p > 0 ? Math.max(Math.floor(Math.log10(p * 10 / b)), 0) : 0;
  let catnip = 0, happ = 0, slow = 0, solar = 0;
  if (L >= 2) catnip = ldr(-.5 - .1 * Math.log(p), 10) / 10;
  if (L >= 4) { happ = -Math.log(p) * 1.2; slow = Math.log10(p) * 1.2; solar = -Math.min(1e-10 * (p - b * 1000) / 9, 1); }
  else if (L === 3) { happ = -Math.log(p) * 1.18; slow = Math.log10(p) * 1.11; }
  else if (L === 2) { happ = -Math.log(p) * 1.08; if (p >= b * 100 / 2) slow = 1 + 1.68e-8 * (p - b * 100 / 2); }
  else if (L === 1) { catnip = -.2 - (p - b) * .05 / (b * 10); if (p >= b * 10 / 2) happ = -3.2e-7 * (p - b * 10 / 2); }
  else if (p >= b / 2) catnip = -.2 * (p - b / 2) / (b / 2);
  s.polCat = Math.max(catnip, -.75); s.polSun = solar; s.polHap = happ; s.slow = slow;
}
// workshop.js getEffectEngineer / craftByEngineers: each craft with engineers is one more converter
function engenheiros(s, E, happy, grow, sm, lead, lm) {
  const soma = new Map();
  for (const k of s.eng) {
    const [tier] = TB.crafts[k.craft];
    let d = 1 + (E[k.craft + 'AutomationBonus'] || 0);
    if (tier > k.rank) d -= d * (tier - k.rank) * .15;
    d += d * (s.anarchy ? 0 : k.sk + grow) * sm;
    if (d > 0) d *= (k.chief ? lead : lm) * happy;
    if (d > 0) soma.set(k.craft, (soma.get(k.craft) || 0) + d);
  }
  for (const [craft, es] of soma) {
    const q = R[craft], [tier, handicap] = TB.crafts[craft];
    const tcr = (E['t' + tier + 'CraftRatio'] || 0) + (E.UniversalKnowHow || 0) || 1;
    const porTick = es * (s.tem('neuralNetworks') ? 2 : 1) * tcr / (600 * 5 * handicap);
    let uses;
    if (q === wood) uses = [[catnip, s.tem('advancedRefinement') ? 50 : 100]];
    else {
      if (!(CIDX[q] >= 0)) continue;
      const C = CR[CIDX[q]];
      uses = C[1].map((z, j) => [z, C[2][j] - (q === manuscript && s.h(P.tradition) ? (z === culture ? 100 : 5) : 0)]);
    }
    if (uses.some(([z, v]) => v > s.cap[z])) continue;
    s.conv.push({ eng: true, n: porTick, uses, gives: [[q, 1 + s.crR[q]]] });
  }
}
// What industry makes per tick (game.js calcResourcePerTick, buildings.js actions). s.flat: what does not depend
// on an input; s.conv: converters in the game's order, each limited by its inputs (Sim.converte).
function industria(s, E, solar, pa, auto) {
  const c = s.c, h = i => c[i] > 0, on = i => c[i] - s.off[i], v = k => E[k] || 0, f = k => s.f[k] || 1;
  // +PerTickProd and +PerTick come after the other bonuses: only pacts and policies touch them
  const tail = n => (1 + v('pyramidGlobalProductionRatio')) * (1 + v(n + 'PolicyRatio'));
  const cheio = n => own(s, E, n) * post(s, E, n, solar) * f(n) * fest(s, n), maq = n => pa * auto * post(s, E, n, solar) * f(n) * fest(s, n);
  const flat = s.flat, conv = s.conv = [];
  flat.fill(0);
  const bomba = h(U.pumpjack) && s.autoOff[B.oilWell] === 1 ? .45 : 0;
  let oleo = .02 * (1 + v('oilWellRatio') - bomba) * on(B.oilWell) * cheio('oil');
  if (h(U.biofuel)) oleo += .02 * (1 + v('biofuelRatio')) * Math.min(on(B.biolab), s.r[catnip]) * tail('oil');
  s.oilIn = oleo; s.magOil = .05 * tail('oil');
  flat[oil] = oleo - s.magOil * on(B.magneto);
  s.urUse = .001 * (1 - v('uraniumRatio'));
  flat[uranium] = v('uraniumPerTickBase') * cheio('uranium') - s.urUse * on(B.reactor) * tail('uranium');
  // moonOutpost (space.js): burns uranium, a short stock scales both sides. Unobtainium is a PerTickSpace: it comes
  // after the other bonuses, only spaceRatio (game.js calcResourcePerTick) and the festival touch it
  const lua = s.relGame ? on(Sp.moonOutpost) : 0;
  s.luaUse = .35 * lua; // the accelerators (buildings) feed the stock before the outposts take from it
  s.urIn = flat[uranium] + (s.r[titanium] > 0 ? .0025 * maq('uranium') * on(B.accelerator) : 0); s.luaAmt = luaAmt(s);
  if (lua > 0) {
    const curto = s.eCons > s.eProd ? Math.max(.25, s.eProd / s.eCons) : 1;   // a shortage weakens spaceRatio
    const espaco = (1 + v('spaceRatio') * curto) * (s.tem('spaceManufacturing') ? 1 + on(B.factory) * (h(U.factoryLogistics) ? .06 : .05) * (1 + v('environmentFactoryCraftBonus')) * .75 : 1);
    flat[uranium] -= s.luaUse * s.luaAmt;
    flat[R.unobtainium] = .007 * (1 + (s.tem('mWReactor') ? .75 : 0)) * lua * s.luaAmt * s.cicloLua * espaco * fest(s, 'unobtainium');
  }
  s.thUse = s.tem('thoriumReactors') && s.autoOff[B.reactor] !== 1 && s.thorium > 0 ? -v('reactorThoriumPerTick') * on(B.reactor) : 0;
  if (h(U.printingPress)) flat[manuscript] = .0005 * (h(U.offsetPress) ? 4 : 1) * (h(U.photolithography) ? 4 : 1) * on(B.steamworks) * tail('manuscript');
  s.smTi = h(U.nuclearSmelters) ? .0015 * c[B.smelter] * s.smNow * maq('titanium') : 0;
  const cal = on(B.calciner);
  if (cal > 0) {
    const cr = v('calcinerRatio'), fe = .15 * (1 + cr);
    conv.push({ n: cal, uses: [[minerals, 1.5], [oil, .024]], gives: [[iron, fe * maq('iron')], [titanium, .0005 * (1 + 3 * cr) * maq('titanium')]] });
    // steel plants turn part of that iron (with coal) into steel
    if (v('calcinerSteelRatio') > 0 && s.autoOff[B.calciner] !== 1) {
      const apr = solar * (1 + v('magnetoRatio') * (1 + v('magnetoBoostRatio'))) * pa * (1 + v('productionRatio'));
      const d = fe * v('calcinerSteelRatio') * apr * (1 + v('ironPolicyRatio')) * fest(s, 'iron');
      const bonus = (1 + s.craftBase * v('calcinerSteelCraftRatio') + on(B.reactor) * v('calcinerSteelReactorBonus')) * (1 + v('calcinerSteelRatioBonus'));
      conv.push({ n: cal, segue: true, uses: [[coal, d], [iron, d]], gives: [[steel, d / 100 * bonus * tail('steel')]] });
    }
  }
  if (on(B.accelerator) > 0) conv.push({ n: on(B.accelerator), uses: [[titanium, .015]], gives: [[uranium, .0025 * maq('uranium')]] });
}
// share of the uranium the Moon outposts want that they get (resources.js getAmtDependsOnStock)
const luaAmt = s => s.luaUse > 0 ? Math.min(1, (Math.max(0, s.r[uranium]) + s.urIn) / s.luaUse) : 1;
// magnetos and reactors skip catnip and the resources resources.js marks as transient
const NO_PLANT = new Set(['catnip', 'manpower', 'science', 'culture', 'faith', 'unicorns']);
// game.js calcResourcePerTick: own() multiplies a resource's base and job production only; post() also multiplies
// what converters make (coal gets no cosmic radiation)
function post(s, E, n, solar) {
  const v = k => E[k] || 0;
  const plant = NO_PLANT.has(n) ? 1 : (n === 'oil' ? 1 : 1 + v('magnetoRatio') * (1 + v('magnetoBoostRatio'))) * (n === 'uranium' ? 1 : 1 + v('productionRatio'));
  const sun = n === 'wood' || n === 'catnip' ? 1 + (solar - 1) * (1 + s.polSun) : solar;   // smog dims the sun
  return plant * sun * (n === 'coal' ? 1 : 1 + s.cmbr)
    * (1 + v('pyramidGlobalProductionRatio')) * (n === 'faith' ? 1 + v('pyramidFaithRatio') : 1) * (1 + v(n + 'PolicyRatio'));
}
function own(s, E, n) {
  const v = k => E[k] || 0;
  // any steamworks switched on cuts coal (buildings.js coalRatioGlobal)
  const sw = n === 'coal' && s.c[B.steamworks] - s.off[B.steamworks] > 0 ? .2 + v('coalRatioGlobalReduction') : 1;
  return (n === 'catnip' ? 1 + s.polCat : 1) * (1 + v(n + 'GlobalRatio')) * (1 + v(n + 'Ratio')) * (1 + v(n + 'RatioReligion')) * (1 + v(n + 'SuperRatio')) * sw * (1 + s.P);
}
// numeromancy (calendar.js cycleEffectsFestival): during a festival the cycle and the breweries raise all production of some resources
const fest = (s, n) => s.festival > 0 && s.festF && s.festF[n] || 1;
const mult = (s, E, n, solar) => own(s, E, n) * post(s, E, n, solar);
// mean factor of the kittens of one job (village.js updateResourceProduction): skill, leader, leader's boost to the others.
// grow = skill expected to be gained since the snapshot; a job nobody held uses the expected skill of the age.
const skillBonus = (xp, master) => xp < 100 ? 0 : xp < 500 ? .0125 : xp < 1200 ? .025 : xp < 2500 ? .045 : xp < 5000 ? .075 : xp < 9000 ? .125 : .1875 * (1 + master);
function crew(s, w, grow, age, sm, lb, lm) {
  if (!w || !(w.n + w.chief)) return (1 + age * sm) * lm;
  return ((w.n + (w.sk + w.n * grow) * sm) * lm + (w.chief ? (1 + (w.chiefSk + grow) * sm) * lb : 0)) / (w.n + w.chief);
}
const SEM_EMBAIXADOR = { volume: 0, teto: 0, planta: 0, especiaria: 0, normal: 0 };
// Jobs by price (BACKLOG item 12, experiment, off unless o.jobPrices). price[z] = ticks saved by +10% of resource z
// (prices.js offline), so one kitten is worth price[z] * its output / (0.1 * supply of z). Moves kittens of the free
// pool from the job worth least to the one worth most while they differ by more than 10%, at most o.jobMove of the
// pool. The priest and the luxury hunters keep their minimum; farmers and engineers are not in the pool.
function repricar(s, o, job, b, luxH, pool) {
  const P = o.jobPrices, r = s.r, cap = s.cap, hunt = s.h(Tc.archery);
  const list = [[J.wood, wood, s.mulW, 0], [J.mine, minerals, s.h(B.mine) ? s.mulM : 0, 0], [J.sci, science, s.h(B.library) ? s.mulS : 0, 0],
    [J.hunt, manpower, hunt ? s.mulH : 0, luxH], [J.geo, coal, s.h(Tc.archeology) ? s.geoCoal : 0, 0],
    [J.priest, faith, job[J.priest] > 0 ? .0015 * s.prK * s.faithMul : 0, Math.min(1, job[J.priest])]];
  // full storage is worth nothing (faith over the cap still counts as worship)
  const value = ([j, z, p]) => z !== faith && r[z] >= cap[z] * .99999 ? 0 : (P[z] || 0) * p / (.1 * Math.max(job[j] * p + Math.max(0, b[z]), p * .5));
  let left = o.jobMove * pool;
  for (let guard = 0; left > 1e-9 && guard < 200; guard++) {
    let best = null, worst = null, hi = 0, lo = Infinity;
    for (const l of list) {
      if (!(l[2] > 0)) continue;
      const v = value(l);
      if (v > hi) { hi = v; best = l; }
      if (job[l[0]] - l[3] > 1e-9 && v < lo) { lo = v; worst = l; }
    }
    if (!best || !worst || hi <= lo * 1.1) break;
    const step = Math.min(1, left, job[worst[0]] - worst[3]);
    job[worst[0]] -= step; job[best[0]] += step; left -= step;
  }
}
const skillByAge = (t, o) =>{ const y = t / 4000; return Math.min(o.skillCap, y * .0012 + (y > 3 ? .0125 : 0)); };
// Leader and craft ratios as the game computes them (village.js getEffectLeader, game.js getResCraftRatio)
function oficios(s) {
  const c = s.c, lr = c[P.monarchy] > 0 ? 1.95 : 1, bp = 1 + s.bp, on = i => c[i] - s.off[i];
  s.dSci = s.lider === 'scientist' ? 1 - ldr(.05 * bp * lr, 1) : 1;
  s.dRel = s.lider === 'wise' ? 1 - ldr((.09 + .01 * bp) * lr, 1) : 1;
  const lead = t => t !== undefined && s.lider === t ? (t === 'engineer' ? .05 : t === 'metallurgist' ? .1 : .075) * bp * lr : 0;
  const base = .06 * c[B.workshop] + ((s.E || {}).craftRatio || 0) + lead('engineer')
    + (c[B.factory] > 0 ? on(B.factory) * (c[U.factoryLogistics] > 0 ? .06 : .05) * (1 + (s.E.environmentFactoryCraftBonus || 0)) : 0);
  s.craftBase = base;
  for (const craft of CR) {
    const q = craft[0];
    let v = base + lead(TAG[q]) + s.pc[q], g = s.pg[q];
    if (q === slab && c[P.nagaRelationsMasons] > 0) v += .025 * on(B.quarry);
    if (q === compedium && c[U.petri] > 0) { v += .01 * on(B.biolab); g += .001 * on(B.biolab); }
    if (q === blueprint) {
      if (c[U.cadSystems] > 0) v += .01 * (c[B.library] + c[B.academy] + c[B.observatory] + c[B.biolab]);
      if (c[P.nagaRelationsArchitects] > 0 && s.nagas > 40) v += .02 * (s.nagas - 40);
    }
    s.crR[q] = v * (1 + g);
  }
}
function tetos(s) {
  const E = s.E, S1 = 1 + s.S;
  for (const n of CAPS) {
    let v = (E[n + 'Max'] || 0) * S1 * (1 + s.cmbr) * (1 + (E[n + 'MaxRatio'] || 0)) * (n !== 'catnip' && NO_PLANT.has(n) ? 1 : (1 + (E.globalResourceRatio || 0)) * (1 + (E.pyramidGlobalResourceRatio || 0)));   // resources.js: not the transient ones
    if (BASE_METAL.has(n)) v *= 1 + (E.baseMetalMaxRatio || 0);
    if (n === 'science') v *= 1 + (E.technocracyScienceCap || 0);
    if (n === 'culture') v *= 1 + (E.onAHillCultureCap || 0);
    s.cap[R[n]] = v * s.capF[R[n]];
  }
  // unobtainium only has room from space buildings; without any it has no ceiling (a maxValue of 0 in the game)
  if (s.relGame && E.unobtainiumMax > 0) s.cap[R.unobtainium] = E.unobtainiumMax * S1 * (1 + s.cmbr) * (1 + (E.unobtainiumMaxRatio || 0)) * (1 + (E.globalResourceRatio || 0)) * (1 + (E.pyramidGlobalResourceRatio || 0)) * s.capF[R.unobtainium];
  s.mk0 = (E.maxKittens || 0) + s.mkExtra; s.mk = Math.round(s.mk0 * s.mkR);   // village.js calculateSimMaxKittens
}

class Sim {
  constructor() {
    // game state only a snapshot brings (relGame): effects of things outside the item table, stages, flags
    this.fora = {}; this.stage = new Uint8Array(NI); this.PR = PR; this.ratio = RATIO; this.closed = new Uint8Array(NI); this.tanker = 0; this.sats = 0; this.torre = 1; this.cmbr = 0; this.ironWill = false; this.E = null;
    this.r = new Float64Array(NR); this.cap = new Float64Array(NR); this.rate = new Float64Array(NR); this.c = new Int32Array(NI);
    this.t = 0; this.k = 0; this.worship = 0; this.mk = 0; this.steps = 0; this.job = new Float64Array(7); this.hap = 1; this.keep = false;
    // from the snapshot; neutral values reproduce a year-0 game
    this.P = 0; this.S = 0; this.karma = 0; this.extraRatio = 0; this.mkExtra = 0; this.hapOff = 0; this.festival = 0;
    this.f = {}; for (const n of FACT) this.f[n] = 1;
    this.capF = new Float64Array(NR).fill(1); this.open0 = new Uint8Array(NI); this.live = null; this.powC = new Int32Array(NI).fill(-1); this.powV = new Float64Array(NI);
    // religion as in the game; only for a forecast from a snapshot (false = the year-0 model, equal to sim.h)
    this.relGame = false; this.epiphany = 0; this.tt = 0; this.obelisks = 0; this.atheism = 0; this.karmaRes = 0; this.apo = 0; this.hg = 1; this.mkR = 1; this.mk0 = 0; this.corrupcao = 0; this.ceuNegro = 0;
    this.deficit = 0; this.fraturado = false; this.cemiterio = 0; this.colhedores = 0; this.ciEspaco = 0; this.sifao = false; this.upfront = false; this.karmaK = 0; this.simScaling = 0;   // pacts
    // space: what the save already had of each sp: item, its effects, the Moon arrival tick, route speed
    this.spBase = null; this.spFx = null; this.chegada = 0; this.rota = 1; this.cicloEstacao = 1; this.ceuAtivo = false;
    this.tiT = 0; this.tmp = 50; this.trOk = .7; this.trRatio = 1; this.spiceT = 12; this.goldMul = 1; this.faithMul = 1;
    // leader and crafts (relGame): trait, burned paragon bonus, naga embassies, perk craft ratios, buildings off
    this.lider = ''; this.rank = 0; this.bp = 0; this.nagas = 0; this.pc = new Float64Array(NR); this.pg = new Float64Array(NR); this.off = new Int32Array(NI);
    this.crR = new Float64Array(NR); this.dSci = 1; this.dRel = 1;
    // kittens per job (relGame), the leader, anarchy and atheism being played now
    this.crews = {}; this.chefia = false; this.t0 = 0; this.anarchy = false; this.atheismNow = false; this.prK = 1;
    this.smNow = 1; this.luxD = 1;   // share of smelters running (1 in a forecast: the follower switches them); luxury demand per kitten
    // converters, zebra hunters and unicorns (relGame); busy = share of kittens with a job (a forecast employs all)
    this.catCon = 0; this.spiceCon = 0; this.manCon = 0; this.manBase = 0; this.uniR = 0; this.zebras = 0; this.busy = 1;
    this.polCat = 0; this.polSun = 0; this.polHap = 0; this.slow = 0;   // pollution
    this.nasc = 1;   // kitten arrival speed (perks: village.js kittenGrowthRatio)
    this.stand = 0;   // standing with every race from perks (diplomacy.js standingRatio)
    // races (relGame): data from the save (never mutated), names already met, what sets the first discovery year
    this.racas = {}; this.abertas = []; this.lagNeutros = false; this.navDip = false; this.dipPerk = false; this.karmaKit = 0;
    this.carav = 0; this.embNeutra = 0; this.falsas = 0;   // standingRatio of the tradeposts (caravanserai); neutral races' embassy bonus
    this.marcadores = 0; this.visita = 0; this.frenesi = false;   // markers (religion): the elders' energy cap; Feeding Frenzy
    this.emb = [];   // filled from a save only: a sim built without one (religiontest) has none
    this.ceu = 1;    // star event chance (perks: calendar.js chronomancy, astromancy)
    this.codex = false;   // Codex Leviathanianus perk
    // paragon in stock and burned, and what was spent on perks in this game
    this.paragon = 0; this.burned = 0; this.prPar = 1; this.dark = false; this.gasto = 0; this.comprados = [];
    // unicorns, cycles and the Order of the Void (perks, from a snapshot)
    this.umancy = false; this.amancy = false; this.voidOrder = false; this.zThr = Infinity; this.festF = null;
    this.riftR = 0; this.aliR = 0; this.ivR = 0; this.aliPT = 0; this.voidF = 0;
    this.cathPol = null; this.polIn = 0; this.dissip = 0; this.clean = 0; this.dirty = 0;   // null: as at the snapshot
    this.eng = []; this.nEng = 0; this.raros = 0; this.spiders = 0; this.cycle = 0; this.mapa = 0; this.huntC = 100; this.tgold = 15; this.mintF = 0; this.mintI = 0; this.mintG = 0;
    // energy and industry (relGame): automations switched off, challenges, thorium, what industry makes
    this.autoOff = new Uint8Array(NI); this.des = { en: 0, enAtivo: false, enPesq: false, inv: 0, invAtivo: false }; this.thorium = 0;
    this.eProd = 0; this.eCons = 0; this.eWin = 0; this.eMult = 1; this.short = false; this.shed = new Int32Array(NI); this.moved = new Int32Array(NI); this.flat = new Float64Array(NR); this.nom = new Float64Array(NR); this.conv = []; this.craftBase = 0;
    this.oilIn = 0; this.magOil = 0; this.urUse = 0; this.thUse = 0; this.smTi = 0; this.jam = -1; this.donos = new Set();
    this.stk = [0, 1, 2].map(() => new Float64Array(NR)); this.need = new Float64Array(NR); this.n2 = new Float64Array(NR); this.dn = new Float64Array(NR);
  }
  h(i) { return this.c[i] > 0; }
  // religion.js necrocornConsumptionDays(1): upkeep of the pacts; what the stock cannot pay becomes debt
  consumir() {
    const E = this.E || {}, per = E.necrocornPerDay || 0, rec = E.deficitRecoveryRatio || 0, r = this.r;
    if (this.sifao) { this.deficit -= per; return; }
    let mod = this.deficit > 0 ? 1 + .15 * (1 + rec / 2) : 1;
    if (r[necrocorn] + per * mod < 0) { this.deficit += Math.max(-per - r[necrocorn], 0); mod = 1; }
    else if (this.deficit > 0) this.deficit = Math.max(0, this.deficit + per * .15 * (1 + rec));
    r[necrocorn] = Math.max(0, r[necrocorn] + per * mod);
  }
  // religion.js necrocornDeficitPunishment: skills and alicorns lost, pacts gone for good
  fraturar() {
    this.fraturado = true; this.deficit = 0;
    if (this.r[alicorn] > 0 && this.raros > 0) this.raros--;
    this.r[alicorn] = 0;
    for (const i of PACTS) this.c[i] = 0;
    this.crews = Object.fromEntries(Object.entries(this.crews).map(([j, w]) => [j, { ...w, sk: 0, chiefSk: 0 }]));
    this.eng = this.eng.map(e => ({ ...e, sk: 0 }));
    for (const k of ['c:mausoleum', 'p:radicalXenophobia', 'p:feedingFrenzy']) if (I[k] !== undefined) this.open0[I[k]] = 1;
  }
  // calendar.js onNewDay and the millennium: debt day by day, fracture at 50, the pacts' karma kittens
  dias(dt, o) {
    // diplomacy.js update: the first race arrives by itself
    if (!this.abertas.length && Math.floor((this.t + dt) / 4000) >= this.anoDescoberta()) this.descobrir();
    const d =Math.floor((this.t + dt) / 10) - Math.floor(this.t / 10), antes = this.deficit;
    // diplomacy.js onNewDay: the elders' visit runs out (arrival: chegadaAnciaos)
    if (d > 0 && this.abertas.includes('leviathans')) {
      const resta = this.racas.leviathans.duracao - d;
      if (resta < 0) this.partirAnciaos(); else this.mudarRaca('leviathans', { duracao: resta });
    }
    this.chegadaAnciaos(Math.floor((this.t + dt) / 4000) - Math.floor(this.t / 4000));
    for (let n = 0; n < d && ((this.E && this.E.necrocornPerDay) || this.deficit > 0); n++) {
      this.consumir();
      if (this.deficit >= 50) { this.fraturar(); this.derive(o); break; }
    }
    // the Black Pyramid weakens with the debt
    if (Math.floor(this.deficit * 10) !== Math.floor(antes * 10)) this.derive(o);
    const mil = Math.floor((this.t + dt) / 4e6) - Math.floor(this.t / 4e6), v = mil > 0 ? vagas(this) : 0;
    let k = Math.round(this.k * (1 + this.simScaling));
    if (v > 0 && k > 35) {
      if (this.anarchy) k *= 2;
      this.karmaK += mil * (k - 35) * udr(.0001 * Math.max(1 + .1 * (this.tt - 25), 1) * v, 100);
      this.karma = this.karmaRes = udr(this.karmaK, 5);
    }
  }
  // a bought pact adds half a necrocorn of debt (not under Upfront Payment); payDebt clears the debt
  comprouPacto(i) {
    if (i === PD) { this.c[i] = 0; this.deficit = 0; } else if (!this.upfront) this.deficit += .5;
  }
  // religion.js getCorruptionEffects: necrocorn progress per tick (markers corrupt alicorns)
  corrupcaoPorTick() {
    const E = this.E || {}, v = k => E[k] || 0, r = this.r;
    if (!(r[alicorn] > 0)) return 0;
    const limite = this.frenesi ? 1 : 0;   // religion.js getExistNecrocornThreshold
    return v('corruptionRatio') * (1 + this.ceuNegro) * (r[necrocorn] > limite ? .25 * (1 + v('corruptionBoostRatio')) : 1)
      * (1 + Math.sqrt(r[sorrow] * v('blsCorruptionRatio'))) * (1 + v('necrocornCorruptionInterference'));
  }
  // religion.js update + corruptNecrocorns: whole alicorns turn into necrocorns, one alicorn is always left
  corromper(dt) {
    const r = this.r;
    if (!(r[alicorn] > 0)) { this.corrupcao = 0; return; }
    this.corrupcao += this.corrupcaoPorTick() * dt;
    if (this.corrupcao < 1) return;
    const n = Math.floor(Math.min(this.corrupcao, Math.ceil(r[alicorn]) - 1));
    if (n > 0) {
      // Siphoning: the corrupted alicorns pay the debt first
      const pago = this.sifao ? Math.min(Math.floor(this.deficit), n) : 0;
      this.corrupcao -= n; r[alicorn] -= n; this.deficit -= pago; r[necrocorn] += n - pago;
    }
    this.corrupcao = Math.min(this.corrupcao, 1);
  }
  // upgrades with prices outside RES are not items: the snapshot only says they are owned
  tem(n) { const i = U[n]; return i === undefined ? this.donos.has('u:' + n) : this.c[i] > 0; }
  // converters take their inputs from stock + this tick's production and give in proportion (getAmtDependsOnStock)
  converte(Rt, semEng) {
    const r = this.r; let ant = 1;
    for (const cv of this.conv) {
      if (semEng && cv.eng) continue;
      const k = cv.segue ? ant : 1; let a = k > 0 ? 1 : 0;
      if (a > 0) for (const [z, q] of cv.uses) a = Math.min(a, Math.max(0, r[z] + Rt[z]) / (q * k * cv.n));
      for (const [z, q] of cv.uses) Rt[z] -= q * k * cv.n * a;
      for (const [z, q] of cv.gives) Rt[z] += q * k * cv.n * a;
      ant = a;
    }
  }
  industriaTick(Rt, semEng) { for (let z = 0; z < NR; z++) if (this.flat[z]) Rt[z] += this.flat[z]; this.converte(Rt, semEng); return Rt; }
  // what runs out of fuel switches off (buildings.js magneto and reactor actions), thorium burns, and the
  // steamworks craft once per period when a store is nearly full
  combustivel(o, dt, Rt) {
    const c = this.c, r = this.r; let mudou = false;
    let mag = c[B.magneto] - this.off[B.magneto];
    if (mag > 0 && r[oil] <= .05 && Rt[oil] <= 1e-9) {
      const calc = .024 * (c[B.calciner] - this.off[B.calciner]); let v = r[oil];
      while (mag > 0) { v = Math.max(0, v + this.oilIn - this.magOil * mag); v -= Math.min(v, calc); if (v > .05) break; mag--; mudou = true; }
      this.off[B.magneto] = c[B.magneto] - mag;
    }
    if (c[B.reactor] > this.off[B.reactor] && r[uranium] <= this.urUse && Rt[uranium] <= 1e-12) { this.off[B.reactor] = c[B.reactor]; mudou = true; }
    if (this.luaUse > 0 && Math.abs(luaAmt(this) - this.luaAmt) > .01) mudou = true;
    if (this.thUse > 0) { this.thorium = Math.max(0, this.thorium - this.thUse * dt); if (this.thorium === 0) mudou = true; }
    const sw = c[B.steamworks] - this.off[B.steamworks];
    if (sw > 0 && c[U.factoryAutomation] > 0) {
      const periodo = Math.floor(this.t / (c[U.advancedAutomation] > 0 ? 2000 : 4000));
      if (this.jam !== periodo) {
        const taxa = Math.min(.02 * (sw + 1), .9);
        for (const [z, q, preco] of [[wood, beam, 175], [minerals, slab, 250], [iron, plate, 125]]) {
          if (q === plate && !(c[U.pneumaticPress] > 0)) continue;
          const n = r[z] >= this.cap[z] * .98 ? Math.floor(r[z] * taxa / preco) : 0; if (n <= 0) continue;
          this.jam = periodo;
          if (this.autoOff[B.steamworks] !== 1) { r[z] -= n * preco; r[q] += n * (1 + this.crR[q]); }
        }
      }
    }
    if (mudou) this.derive(o);
  }
  // derive for the snapshot itself: only the smelters that are switched on and fed count. As in the game,
  // this tick's production reaches the stock before the converters take from it (game getAmtDependsOnStock).
  deriveSnap(o, jobs) {
    const kk = Math.floor(this.k);
    this.busy = kk > 0 ? Math.min(1, Object.values(jobs).reduce((a, x) => a + x, 0) / kk) : 1;
    this.smNow = 1; this.derive(o);
    const n = this.c[B.smelter], on = Math.max(0, n - this.off[B.smelter]);
    if (n === 0) { this.busy = 1; return; }
    const wd = this.r[wood] + (jobs.woodcutter || 0) * this.mulW, mn = this.r[minerals] + (this.h(B.mine) ? (jobs.miner || 0) * this.mulM : 0);
    this.smNow = on === 0 ? 0 : on / n * Math.min(1, wd / (.05 * on), mn / (.1 * on));
    this.derive(o); this.busy = 1;
  }
  // the two religion actions without return, on the simulation only; false = the game would refuse
  adore() {
    if (this.c[Rl.apocripha] === 0) return false;
    this.epiphany += religion.adoreGain(this.worship, this.c[Rl.transcendence] > 0 ? this.tt : 0); this.worship = .01; this.apo = religion.apocrypha(this.epiphany); return true;
  }
  transcend() {
    const cost = religion.transcendPrice(this.tt);
    if (this.c[Rl.transcendence] === 0 || !(this.epiphany > cost)) return false;
    this.epiphany -= cost; this.tt++; this.apo = religion.apocrypha(this.epiphany); return true;
  }
  // epiphany carried into the next game by a reset now (game.js:5612); the TT is kept as it is
  resetEpiphany() { return this.epiphany + (this.c[Rl.apocripha] > 0 ? religion.adoreGain(this.worship, this.c[Rl.transcendence] > 0 ? this.tt : 0, 1) : 0); }
  // space.js getPrices: missions (flat) and planet buildings; oil grows at 1.05 and space elevators cheapen it
  precoEspaco(i, j) {
    const z = this.PR[i][j], c = this.c[i], nome = IT[i].key.slice(3), ceu = this.ceuAtivo;
    const oleo = z === oil ? 1 - ldr(.05 * (Sp.spaceElevator === undefined ? 0 : this.c[Sp.spaceElevator]), .75) : 1;
    let q = PV[i][j];
    if (ONCE[i] === 1) {   // mission
      q *= oleo;
      if (z === manpower && this.c[P.dragonRelationsDynamicists] > 0) q *= 1 - ldr(.5, .75);
      if (ceu && i === Sp.orbitalLaunch) q *= z === starchart ? 0 : 11;
      return q;
    }
    q *= Math.pow(z === oil ? 1.05 : this.ratio[i], c) * oleo;
    if (this.E !== null) q *= (1 - ldr(this.E[nome + 'CostReduction'] || 0, 1)) * (1 - ldr(this.E[RES[z] + 'CostReduction'] || 0, 1));
    if (ceu && i === Sp.sattelite && c === 0) q *= z === starchart ? 0 : 14;
    return q;
  }
  // what a purchase changes besides the effects (efeitos); moonMission starts the 30 day trip
  comprouEspaco(i) {
    if (i === Sp.moonMission) this.chegada = this.t + Math.ceil(300 / this.rota);
    if (i === Sp.sattelite) this.sats++;
    for (const [k, v] of FX[IT[i].key] || []) if (k === 'scienceMax') this.ciEspaco += v;
  }
  // a perk: paragon spent (which lowers the paragon bonus) and its effect on the rest of the game
  comprouPerk(i) {
    const n = IT[i].key.slice(2), e = (TB.perks[n] || {}).efeitos || {};
    this.paragon -= PV[i][0]; this.gasto += PV[i][0]; this.comprados.push(n);
    this.extraRatio += e.priceRatio || 0; this.powC.fill(-1); this.stand += e.standingRatio || 0;
    this.ceu *= n === 'chronomancy' ? 1.1 : n === 'astromancy' ? 2 : 1;
    if (n === 'navigationDiplomacy') this.navDip = true;
    if (n === 'diplomacy') this.dipPerk = true;
    this.bonusParagon();
  }
  // diplomacy.js getFinalStanding. The zebras' is in trOk, which follows the caravanserai bought here
  standing(n) {
    if (n === 'zebras') return this.trOk - 1;
    const x = this.racas[n];
    if (!x) return 0;
    const bonus = this.stand + this.carav + x.politica;
    if (x.standing < 0) return Math.min(x.standing + bonus, 0);
    if (x.standing > 0) return x.standing + bonus / 2;   // friendly: the bonus counts half
    return this.lagNeutros ? Math.max((bonus + x.embaixada * this.embNeutra - .25) / 3, 0) : 0;
  }
  // diplomacy.js calculateFailedNormalBonusTrades: chance of each trade failing, or of paying the bonus
  falhaTroca(n) { return Math.max(0, -this.standing(n)); }
  bonusTroca(n) { return Math.min(1, Math.max(0, this.standing(n))); }
  // diplomacy.js tradeImpl: cost and average gain of one trade with race n in season s (0..3). Race data comes
  // from the save; what is on sale follows what the save has unlocked. relGame only (null otherwise)
  troca(n, s) {
    const x = this.racas[n], t = this.trX;
    if (!x || !x.compra || !t) return null;
    const custo = { manpower: this.tmp, gold: this.tgold }, ganho = {};
    custo[x.compra.nome] = (custo[x.compra.nome] || 0) + x.compra.val * t.vol;
    const b = this.bonusTroca(n), certas = 1 - this.falhaTroca(n), peso = certas + .25 * b;   // bonus trades give 25% more
    const razao = t.razao + x.bonus, raca = 1 + x.energia * .02;
    const a = this.efeitosEmbaixadores() || SEM_EMBAIXADOR, vol = t.vol * (1 + a.volume);
    custo[x.compra.nome] += x.compra.val * (vol - t.vol);
    for (const v of x.vendas) {
      if (!v.liberado || v.chance + a.normal <= 0 || x.embaixada < v.nivel) continue;   // ambassadors can open a negative one
      const p = Math.min(1, (v.chance + a.normal) * (1 + ldr(x.embaixada * x.efeitoEmbaixada, .75 + a.teto)));
      ganho[v.nome] = peso * p * v.valor * razao * raca * (1 + v.estacoes[s]) * vol;
    }
    const sp = (.35 + a.especiaria) * (1 + x.embaixada * x.efeitoEmbaixada);
    ganho.spice = certas * Math.min(1, sp) * (25 + 25 * razao) * Math.max(1, sp);
    ganho.blueprint = certas * Math.min(1, .1 + a.planta + (n === 'nagas' ? t.plantaNaga : 0));
    if (n === 'zebras') { const navio = this.r[ship]; ganho.titanium = certas * Math.min(1, .15 + .0035 * navio) * (1.5 + .03 * navio) * (1 + .015 * t.ph) * vol; }
    return { custo, ganho };
  }
  // one trade of the plan ('tr:<race>') in season se: 'bought' when paid (crafting what is missing), 'never' when it
  // cannot be done (or without relGame), else 'wait' with what is missing added to `need`
  trocar(n, se, need) {
    const t = this.abertas.includes(n) && this.troca(n, se);
    if (!t) return 'never';
    const custo = Object.entries(t.custo);
    if (custo.some(([k, q]) => R[k] === undefined || q > this.cap[R[k]])) return 'never';
    const falta = this.n2, st = this.stk[1]; falta.fill(0); st.set(this.stk[0]);
    for (const [k, q] of custo) if (!this.expand(R[k], q, st, falta)) return 'never';
    if (falta.some(v => v > 1e-6)) { this.stk[0].set(st); for (let z = 0; z < falta.length; z++) need[z] += falta[z]; return 'wait'; }
    falta.fill(0);
    for (const [k, q] of custo) this.expand(R[k], q, this.r, falta);
    for (const [k, q] of Object.entries(t.ganho)) {
      const z = R[k]; if (z === undefined || !(q > 0)) continue;
      this.r[z] = Math.max(this.r[z], Math.min(this.r[z] + q, this.cap[z]));
    }
    // diplomacy.js trade: a trade cuts the elders' visit to one year plus one season per energy
    if (n === 'leviathans') { const x = this.racas[n]; this.mudarRaca(n, { duracao: Math.min(x.duracao, 100 * (4 + Math.floor(x.energia))) }); }
    return 'bought';
  }
  // diplomacy.js getMarkerCap: most energy the elders hold (markers come from the save, the model buys none)
  tetoEnergia() { return Math.floor((this.marcadores * 5 + 5) * (this.c[P.necrocracy] > 0 ? 1.05 : 1)); }
  // diplomacy.js feedElders: n necrocorns for energy; with none to give the elders leave. relGame only
  alimentar(n) {
    const x = this.racas.leviathans;
    if (!x || !this.abertas.includes('leviathans')) return false;
    const qtd = Math.floor(Math.min(Math.max(n, 1), this.r[necrocorn]));
    if (qtd > 0) {
      const ef = 1 + (this.frenesi ? udr(vagas(this), 50) : 0);   // Feeding Frenzy is no table item: from the save
      this.mudarRaca('leviathans', { energia: Math.min(x.energia + qtd * ef, this.tetoEnergia()) });
      this.r[necrocorn] -= qtd;
    } else {
      this.r[necrocorn] = 0; this.partirAnciaos();
    }
    return true;
  }
  // calendar.js new year: each Black Pyramid gives 3.5% (+10% per marker) of an elders' visit (diplomacy.js unlockElders:
  // not while they are here, nor before another race). Instead of the game's roll the chances add up and the visit comes
  // at 1: the same mean wait, and reproducible
  chegadaAnciaos(anos) {
    const x = this.racas.leviathans, p = .035 * this.c[Zg.blackPyramid] * (1 + .1 * this.marcadores);
    for (let n = 0; n < anos && x && p > 0 && this.abertas.length && !this.abertas.includes('leviathans'); n++) {
      this.visita += Math.min(1, p);
      if (this.visita < 1 - 1e-9) continue;
      this.visita = 0;
      this.mudarRaca('leviathans', { aberta: true, duracao: 400 * (5 + Math.floor(x.energia)) });
      this.abertas = this.abertas.concat('leviathans');
    }
  }
  // the race data is shared with the snapshot: copy before changing
  mudarRaca(n, m) { this.racas = Object.assign({}, this.racas, { [n]: Object.assign({}, this.racas[n], m) }); }
  partirAnciaos() { this.mudarRaca('leviathans', { duracao: 0 }); this.abertas = this.abertas.filter(n => n !== 'leviathans'); }
  // village.js getJobLimit('ambassador'): one per known race, plus one per 30 embassy levels with Treaties
  limiteEmbaixadores() {
    if (!this.relGame || !this.racas || !this.c[I['k:ambassadors']]) return 0;
    const racas = this.abertas.filter(n => n !== 'leviathans' || this.racas[n].energia > 0).length;
    const d = this.c[I['k:treaties']] ? TB.perks.treaties.efeitos.embassiesPerAmbassadorSlot : 0;
    return racas + (d > 0 ? Math.floor(Object.values(this.racas).reduce((a, x) => a + x.embaixada, 0) / d) : 0);
  }
  // culture and spice the ambassadors at work ask for, per tick (0 with none)
  consumoEmbaixadores() {
    const u = this.relGame && this.embU || 0;
    return { cultura: u * TB.embaixador.cultureConsumptionAmbassadors, especiaria: u * TB.embaixador.spiceConsumptionAmbassadors };
  }
  // village.js assignJob: one kitten more as ambassador ('am:um' in a plan), up to the limit. A new one has no skill
  // and no rank. false while there is no room (always so without relGame)
  nomearEmbaixador(o) {
    const w = this.crews.ambassador || { n: 0, sk: 0, chief: 0, chiefSk: 0 };
    if (w.n + w.chief >= Math.min(this.limiteEmbaixadores(), Math.floor(this.k))) return false;
    this.crews = Object.assign({}, this.crews, { ambassador: Object.assign({}, w, { n: w.n + 1 }) });
    this.emb = this.emb.concat({ rank: 0, chief: false, sk: 0 });
    this.derive(o);
    return true;
  }
  // village.js actionAmbassadors: what they add to trading, scaled down when the stock cannot pay. null with none
  efeitosEmbaixadores() {
    const u = this.relGame && this.embU || 0;
    if (!(u > 0)) return null;
    const m = TB.embaixador, q = this.consumoEmbaixadores();
    const f = u * Math.min(1, this.r[culture] / q.cultura, this.r[spice] / q.especiaria);
    const teto = m.embassyEffectCap * f, chance = k => ldr(m[k] * f, .25);
    return { volume: m.tradeVolume * f, teto: teto > 1 ? Math.sqrt(teto) : teto,
      planta: chance('tradeBlueprintChance'), especiaria: chance('tradeSpiceChance'), normal: chance('tradeNormalResChance') };
  }
  // diplomacy.js update: first year in which a race shows up by itself while none is known
  anoDescoberta() { return this.navDip && this.r[ship] > 0 ? 0 : this.dipPerk ? 1 : this.karmaKit > 0 ? 5 : 20; }
  // diplomacy.js EmbassyButtonController.getPrices: culture for the next level of race n. relGame only (null otherwise)
  precoEmbaixada(n) {
    const x = this.racas[n], t = this.trX;
    if (!x || !x.preco || !t) return null;
    return x.preco * (1 - t.desconto) * Math.pow(1.15, x.embaixada + this.falsas);
  }
  // diplomacy.js buyItem: race known and writing researched. o as in derive
  comprarEmbaixada(n, o) {
    const q = this.precoEmbaixada(n);
    if (q === null || !this.abertas.includes(n) || !this.h(Tc.writing) || this.r[culture] < q) return false;
    this.r[culture] -= q;
    const x = this.racas[n];   // the race data is shared with the snapshot: copy before changing
    this.racas = Object.assign({}, this.racas, { [n]: Object.assign({}, x, { embaixada: x.embaixada + 1 }) });
    if (n === 'nagas') this.nagas++; else if (n === 'spiders') this.spiders++;
    this.derive(o);
    return true;
  }
  // buildings.js deltagrade: second stage once its research is done. Sells every unit (half of each price back,
  // up to the storage cap), then the count restarts at zero with the stage's prices. o as in derive
  converter(i, o) {
    // science.js unlocks.stages. Spaceport has no prices here yet
    const key = IT[i].key, st = TB.estagios[key], tec = { 'b:library': 'electronics', 'b:pasture': 'ecology', 'b:aqueduct': 'robotics', 'b:amphitheatre': 'electronics' }[key];
    if (!st || !tec || this.stage[i] !== 0 || !this.h(Tc[tec])) return false;
    const r = this.r, cap = this.cap;
    while (this.c[i] > 0) {
      this.c[i]--;
      for (let j = 0; j < this.PR[i].length; j++) { const z = this.PR[i][j]; r[z] = Math.max(r[z], Math.min(r[z] + .5 * this.price(i, j), cap[z])); }
    }
    this.off[i] = 0; this.stage[i] = 1;
    if (this.PR === PR) { this.PR = PR.slice(); this.ratio = RATIO.slice(); }
    if (this.live === null) this.live = new Array(NI).fill(null);
    this.PR[i] = st.p.map(q => R[q[0]]); this.live[i] = st.p.map(q => q[1]); this.ratio[i] = st.ratio; this.powC[i] = -1;
    this.derive(o);
    return true;
  }
  // diplomacy.js unlockRandomRace (explorers or update). The draw among the first three is unknown: takes the first
  descobrir(certa) {
    const falta = n => this.racas[n] && !this.abertas.includes(n);
    const base = ['lizards', 'sharks', 'griffins'].filter(falta);
    if (!base.length && !['nagas', 'zebras', 'spiders', 'dragons'].some(falta)) return null;
    const n = falta('nagas') && this.r[culture] >= 1500 ? 'nagas'
      : falta('zebras') && this.r[ship] >= 1 ? 'zebras'
      : falta('spiders') && this.r[ship] >= 100 && this.cap[science] > 125000 ? 'spiders'
      : falta('dragons') && this.h(Tc.nuclearFission) ? 'dragons' : certa && base.length > 1 ? null : base[0];
    if (n) this.abertas = this.abertas.concat(n);
    return n || null;
  }
  // 'ex:um' of the plan: explorers (SendExplorersButtonController, 1000 catpower), only when the race is certain (no
  // draw among the first three) and one race is already known (diplomacy tab). Returns as trocar. relGame only
  explorar(need) {
    const z = R.manpower, abertas = this.abertas;
    if (!this.trX || !abertas.length || 1000 > this.cap[z]) return 'never';
    const n = this.descobrir(true);
    if (!n) return 'never';
    this.abertas = abertas;   // only opened once paid
    const falta = this.n2, st = this.stk[1]; falta.fill(0); st.set(this.stk[0]);
    if (!this.expand(z, 1000, st, falta)) return 'never';
    if (falta.some(v => v > 1e-6)) { this.stk[0].set(st); for (let k = 0; k < falta.length; k++) need[k] += falta[k]; return 'wait'; }
    falta.fill(0); this.expand(z, 1000, this.r, falta);
    this.abertas = abertas.concat(n);
    return 'bought';
  }
  // production and storage bonus of paragon (prestige.js getParagonProductionRatio / getParagonStorageRatio)
  bonusParagon() {
    const pr = this.prPar, paragon = this.paragon, burned = this.burned, dark = this.dark;
    this.P = ldr(paragon * .01 * pr, 2 * pr) + ldr(burned * .01 * pr, (dark ? 4 : 1) * pr);
    this.S = paragon / 1000 * pr + burned / (dark ? 500 : 2000) * pr;
  }
  price(i, j) {
    if (KIND[i] === 'k') return PV[i][j];
    if (KIND[i] === 's') return this.precoEspaco(i, j);
    if (i === PD) return Math.ceil(this.deficit);
    let q = this.live === null || this.live[i] === null ? PV[i][j] : this.live[i][j];
    const t = TYPE[i];
    if (t === 1) {
      if (this.relGame && XR[i] === manuscript && this.c[P.tradition] > 0) q -= this.PR[i][j] === culture ? 100 : 5;
      return q / (1 + this.crR[XR[i]]);
    }
    const d = DK[i];
    if (d !== 0) { const z = this.PR[i][j]; if (d === 1) { if (z === science) q *= this.dSci; } else if (z === faith || z === gold) q *= this.dRel; }
    const desc = this.relGame && this.E !== null && KIND[i] === 'b';   // buildings.js getPrices
    if (desc) q *= (1 - ldr(this.E[IT[i].key.slice(2) + 'CostReduction'] || 0, 1)) * (1 - ldr(this.E[RES[this.PR[i][j]] + 'CostReduction'] || 0, 1));
    if (PRAT[i] !== null) q *= Math.pow(PRAT[i][j], this.c[i]);
    else if (t === 2) q *= Math.pow(this.hutR, this.c[i]);
    else if (ONCE[i] === 0) {
      const c = this.c[i];
      if (this.powC[i] !== c) { this.powC[i] = c; this.powV[i] = Math.pow(this.extraRatio !== 0 && t === 3 ? this.ratio[i] + ldr(this.extraRatio, this.ratio[i] - 1) : this.ratio[i], c); }
      q *= this.powV[i];
    }
    if (!desc && i === LOG && this.c[FASC] !== 0) q *= .5;
    return q;
  }
  derive(o) {
    const c = this.c, r = this.r, cap = this.cap, f = this.f;
    const h = i => c[i] > 0;
    const barnR = (h(U.stoneBarns) ? .75 : 0) + (h(U.reinforcedBarns) ? .8 : 0) + (h(U.titaniumBarns) ? 1 : 0) + (h(U.alloyBarns) ? 1 : 0) + (h(U.concreteBarns) ? .75 : 0) + (h(U.strenghtenBuild) ? .05 : 0);
    const whR = 1 + (h(U.reinforcedWarehouses) ? .25 : 0) + (h(U.titaniumWarehouses) ? .5 : 0) + (h(U.alloyWarehouses) ? .45 : 0) + (h(U.concreteWarehouses) ? .35 : 0) + (h(U.strenghtenBuild) ? .05 : 0);
    const sh = h(U.cargoShips) ? 1 + ldr(.01 * r[ship], 2.25) : 1, Bn = c[B.barn], W = c[B.warehouse], H = c[B.harbor] * sh;
    cap.fill(1e18);
    const si = h(U.silos);
    cap[catnip] = (5000 + (5000 * Bn + 2500 * H + (si ? 750 * W : 0)) * (si ? 1 + barnR * .25 : 1)) * (h(U.refrigeration) ? 1.75 : 1);
    cap[wood] = 200 + (200 * Bn + 150 * W + 700 * H) * (1 + barnR) * whR; cap[minerals] = 250 + (250 * Bn + 200 * W + 950 * H) * (1 + barnR) * whR;
    cap[iron] = 50 + (50 * Bn + 25 * W + 150 * H) * (1 + barnR) * whR; cap[coal] = 60 + (60 * Bn + 30 * W + 100 * H * (h(U.barges) ? 1.5 : 1)) * whR;
    cap[titanium] = 2 + (2 * Bn + 10 * W + 50 * H) * whR; cap[gold] = 10 + (10 * Bn + 5 * W + 25 * H + 100 * c[B.mint]) * whR; cap[oil] = 1500 + 1500 * c[B.oilWell]; cap[uranium] = 250;
    cap[manpower] = 100 + 75 * c[B.hut] + 50 * c[B.logHouse] + 50 * c[B.mansion];
    const obs = c[B.observatory], sch = c[Rl.scholasticism];
    const sm = 250 + c[B.library] * 250 * (1 + (h(U.titaniumMirrors) ? .02 * obs : 0)) + 500 * c[B.academy] + obs * (h(U.astrolabe) ? 1500 : 1000) + 1500 * c[B.biolab] + (sch ? c[B.temple] * (400 + 100 * sch) : 0);
    cap[science] = sm + Math.min(sm, 10 * r[compedium]);
    const cm = 100 + 10 * c[B.library] + 25 * c[B.academy] + 50 * c[B.amphitheatre] + 200 * c[B.chapel] + (c[Rl.basilica] ? c[B.temple] * (75 + 50 * c[Rl.basilica]) : 0);
    cap[culture] = (cm + Math.sqrt(200 * Math.max(0, r[manuscript])) * (h(P.tradition) ? 2 : 1)) * (1 + .08 * c[B.ziggurat]);
    const rg = this.relGame;
    cap[faith] = 100 + (rg ? religion.faithMax(c[B.temple], c[Rl.sunAltar], c[Rl.goldenSpire], c[B.chapel], c[Rl.frescoes], this.karmaRes) : 100 * c[B.temple]);
    if (rg && c[Rl.templars]) cap[manpower] += c[B.temple] * (50 + 25 * c[Rl.templars]);
    const S1 = 1 + this.S;
    for (let i = 0; i < NR; i++) if (cap[i] < 1e18) cap[i] *= S1 * this.capF[i];
    this.mk0 = 2 * c[B.hut] + c[B.logHouse] + c[B.mansion] + this.mkExtra; this.mk = Math.round(this.mk0 * this.mkR);
    const hr = -(h(U.ironwood) ? .5 : 0) - (h(U.concreteHuts) ? .3 : 0); this.hutR = 2.5 + ldr(hr + this.extraRatio, 1.5);
    this.crR.fill(.06 * c[B.workshop]); this.dSci = 1; this.dRel = 1;
    const E = rg ? (this.E = efeitos(this)) : null;
    if (rg) { oficios(this); if (this.cathPol !== null) poluicao(this, E); }
    const yrs = this.t / 4000, skill = Math.min(o.skillCap, yrs * .0012 + (yrs > 3 ? .0125 : 0));
    // a broadcast tower calms far more than an amphitheatre
    const tw = this.stage[B.amphitheatre] === 1, amph = c[B.amphitheatre] - this.off[B.amphitheatre];
    let unh = 1 - ldr((tw ? .75 : .048) * amph, 1); if (h(P.fascism)) unh = 0;
    const kk = Math.floor(this.k), lux = (this.keep && r[furs] > 0 ? 1 : 0) + (this.keep && r[ivory] > 0 ? 1 : 0) + (r[spice] > 0 ? 1 : 0) + (r[unicorns] >= 1 ? 1 : 0);
    let hap = 100 + o.hap0 - (kk > 5 ? 2 * (kk - 5) * unh : 0) + (rg ? (10 + (E.luxuryHappinessBonus || 0)) * (lux + this.raros) + (E.consumableLuxuryHappiness || 0) * (lux - (r[unicorns] >= 1 ? 1 : 0)) + (E.environmentHappinessBonus || 0) + (E.environmentUnhappiness || 0) + this.polHap : 10 * lux + (h(P.environmentalism) ? 3 : 0)) + (c[Rl.sunAltar] ? c[B.temple] * (.4 + .1 * c[Rl.sunAltar]) : 0) + this.karma + this.hapOff + this.festival;
    if (rg) hap -= 2 * Math.max(0, kk - Math.round(((E.maxKittens || 0) + this.mkExtra) * this.mkR));   // overpopulation: all housing, not just the three houses
    if (!rg && h(P.clearCutting)) hap -= 2; if (!rg && h(P.stripMining)) hap -= 2; hap = this.hap = Math.max(25, hap) / 100;
    const hm = hap + (h(P.liberty) ? (hap - 1) * .1 : 0), wm = hm * (1 + skill) * o.cal;
    const solar = rg ? 1 + (h(Rl.solarRevolution) ? religion.solar(this) : 0) : h(Rl.solarRevolution) ? 1 + ldr((Math.sqrt(1 + 8 * this.worship / 1000) - 1) / 200, 10) : 1;
    const pp = 1 + this.P, pa = 1 + .05 * this.P;
    const wj = 1 + (h(U.mineralAxes) ? .7 : 0) + (h(U.ironAxes) ? .5 : 0) + (h(U.steelAxe) ? .5 : 0) + (h(U.titaniumAxe) ? .5 : 0) + (h(U.alloyAxe) ? .5 : 0);
    const lm = 1 + (h(U.reinforcedSaw) ? .2 : 0) + (h(U.steelSaw) ? .2 : 0) + (h(U.titaniumSaw) ? .15 : 0) + (h(U.alloySaw) ? .15 : 0);
    this.mulW = .018 * wm * wj * (1 + .1 * lm * c[B.lumberMill]) * (1 + (h(P.clearCutting) ? .3 : 0) + (h(P.openWoodlands) ? .125 : 0)) * solar * pp * f.wood;
    this.mulM = .05 * wm * (1 + .2 * c[B.mine] + .35 * c[B.quarry]) * (1 + (h(P.stripMining) ? .3 : 0) + (h(P.openWoodlands) ? .125 : 0)) * solar * pp * f.minerals;
    this.sciR = .1 * c[B.library] + .2 * c[B.academy] + .25 * obs + .35 * c[B.biolab];
    this.mulS = .035 * wm * (1 + this.sciR) * (1 + (h(P.knowledgeSharing) ? .05 : 0) + (h(P.rationality) ? .05 : 0)) * solar * pp * f.science;
    // wood, science and faith as the game adds them up; per kitten output replaces the uniform skill
    let faithM = 0, priest = 0, job = null;
    if (rg) {
      const v = k => E[k] || 0, age = this.anarchy ? 0 : skillByAge(this.t, o), grow = this.anarchy ? 0 : Math.max(0, age - skillByAge(this.t0, o));
      const lead = rank => (rank === 0 ? 1 : (rank + 1) / 1.4) * (h(P.authocracy) ? 2 : 1);
      const lm = this.chefia ? 1 + (lead(this.rank) - 1) * v('boostFromLeader') : 1, sm = 1 + v('skillMultiplier');
      // religion.getHGScalingBonus: Holy Genocide raises all the kittens bring and craft
      const happy = (hap + (hap - 1) * v('happinessKittenProductionRatio')) * o.cal * this.hg;
      job =(name, res) => happy * crew(this, this.crews[name], grow, age, sm, lead(this.rank), lm) * (1 + v(res + 'JobRatio'));
      const all = n => mult(this, E, n, solar);
      // ambassadors at work, in units of one plain kitten (village.js: skill, leader, happiness; Treaties adds rank)
      const am = this.crews.ambassador, amN = am ? am.n + am.chief : 0;
      let peso = 0, posto = 0;   // mean rank, weighted by what each one brings (skill, leader or led)
      for (const x of this.emb) { const w = (1 + x.sk * sm) * (x.chief ? lead(this.rank) : lm); peso += w; posto += w * x.rank; }
      const porPosto = c[I['k:treaties']] ? TB.perks.treaties.efeitos.ambassadorBoostPerRank : 0;
      this.embU = amN ? amN * job('ambassador', 'ambassador') / this.hg * (1 + porPosto * (peso ? posto / peso : 0)) : 0;
      this.sciR = v('scienceRatio');
      this.mulW = .018 * job('woodcutter', 'wood') * all('wood') * f.wood;
      this.mulM = .05 * job('miner', 'minerals') * all('minerals') * f.minerals;
      this.mulS = .035 * job('scholar', 'science') * all('science') * f.science;
      faithM = all('faith') * f.faith; priest = job('priest', 'faith');
    }
    this.catCon = 0; this.spiceCon = 0; this.manCon = 0; this.manBase = 0; this.mintF = 0; this.mintI = 0; this.mintG = 0;
    this.mulH = .06 * wm * (1 + (h(U.compositeBow) ? .5 : 0) + (h(U.crossbow) ? .25 : 0)) * solar * pp * f.manpower;
    const catMul = (1 + .03 * c[B.aqueduct]) * solar * pp * f.catnip;
    this.basecat = .125 * c[B.field] * catMul; this.catFarm = wm * (1 + (h(U.mineralHoes) ? .5 : 0) + (h(U.ironHoes) ? .3 : 0)) * catMul;
    const dem = .85 * (1 - ldr(.005 * c[B.pasture] + .0015 * c[B.unicornPasture], 1)); this.cons = dem * kk * (hap > 1 ? hap : 1);
    this.uniR = .001 * c[B.unicornPasture];
    if (rg) {
      const all = n => mult(this, E, n, solar) * f[n], on = i => c[i] - this.off[i];
      const catM = all('catnip'), manM = mult(this, E, 'manpower', solar) * f.manpower;
      this.basecat = (E.catnipPerTickBase || 0) * catM; this.catFarm = job('farmer', 'catnip') * catM;
      this.mulH = .06 * job('hunter', 'manpower') * manM;
      // village.js getResProduction: zebras hunt too, without happiness
      // calendar.js: outside Iron Will the hunters leave at the turn of the year, but for those the perks keep
      const z = this.ironWill || Math.floor(this.t / 4000) <= Math.floor(this.t0 / 4000) ? this.zebras : Math.min(this.zebras, this.zThr), zeb= z > 0 ? .15 + (z > 1 ? ldr((z - 1) * .05, 2 + Math.floor(E.zebraPreparations || 0) * .05) : 0) : 0;
      this.manBase = zeb * (1 + (E.manpowerJobRatio || 0)) * manM * this.hg;
      this.uniR = (E.unicornsPerTickBase || 0) * mult(this, E, 'unicorns', solar);
      // calendar.js daily events, as their average per tick (10 ticks a day)
      const ucr = (this.umancy ? 1.1 : 1) * (1 + .25 * ((E.timeRatio || 0) + .1 * c[Cr.blazar]));
      this.riftR = (E.riftChance || 0) * ucr * 500 * (1 + .1 * (E.unicornsRatioReligion || 0)) / 10;
      this.aliR = (E.alicornChance || 0) * (1 + ldr(E.alicornPerTickRatio || 0, 1.2)) / 10;
      this.ivR = (E.ivoryMeteorChance || 0) * ucr * (250 + 749.5 * (1 + (E.ivoryMeteorRatio || 0))) / 10;
      // religion.js calculateEffects: these buildings make alicorns once there is one, or with alicornmancy
      const zn = n => c[I['z:' + n]] || 0;
      this.aliPT = this.amancy || r[alicorn] > 0 ? 2e-5 * zn('skyPalace') + 2.5e-5 * zn('unicornUtopia') + 5e-5 * zn('sunspire') : 0;
      // religion.js triggerOrderOfTheVoid: share of the faith produced that goes straight to worship
      this.voidF = this.voidOrder ? .1 * (1 + (E.voidResonance || 0)) * (1 + this.apo / 4) : 0;
      // game.js: the happiness of the kittens with a job makes them eat more
      // a solar farm is no pasture any more
      const eat = .85 * (1 - ldr(.005 * (this.stage[B.pasture] ? 0 : on(B.pasture)) + .0015 * on(B.unicornPasture), 1)) * kk;
      const hc = hap > 1 ? Math.max(hap * (h(P.rationing) ? .9 : 1) - 1, 0) : 0;
      this.cons = eat * (1 + hc * (h(U.assistance) ? .75 : 1) * (this.anarchy ? 1 : this.busy));
      // converters that eat catnip, spice and manpower
      const bw = brewery(this), mint = on(B.mint);
      this.catCon = bw.k * bw.n + (h(U.biofuel) ? Math.min(on(B.biolab), r[catnip]) : 0);
      this.spiceCon = .1 * bw.k * bw.n;
      this.manCon = mint > 0 ? .75 * mint * Math.min(1, r[gold] / (.005 * mint), r[manpower] / (.75 * mint)) : 0;
    }
    // village.js sendHunters: hunting upgrades plus a manager leader
    const hun = (h(U.bolas) ? 1 : 0) + (h(U.huntingArmor) ? 2 : 0) + (rg ? E.hunterRatio || 0 : (h(U.steelArmor) ? .5 : 0) + (h(U.alloyArmor) ? .5 : 0) + (h(U.nanosuits) ? .5 : 0))
      + (rg && this.lider === 'manager' ? .5 * (1 + this.bp) * (h(P.monarchy) ? 1.95 : 1) : 0);
    this.huntC = 100 - (rg ? E.huntCatpowerDiscount || 0 : 0); this.furU = 40 + 32.5 * hun; this.ivU = (.45 + .02 * hun) * (25 + 20 * hun);
    // tradeposts lower luxury demand with diminishing returns; policies and the carnival change it
    this.luxD = rg
      ? (1 - ldr(.04 * c[B.tradepost], 1)) * (1 - (h(P.stoicism) ? .5 : 0) + (h(P.extravagance) ? 2 : 0)) * (1 + (this.festival > 0 && h(P.carnivale) ? .3 : 0))
      : (h(P.stoicism) ? .5 : 1) * (1 - Math.min(.9, .04 * c[B.tradepost]));
    this.starRate = h(Tc.calendar) ? (.0025 + (rg ? E.starEventChance || 0 : 0) + .002 * obs) * (rg ? this.ceu * (1 + .25 * ((E.timeRatio || 0) + .1 * c[Cr.blazar])) : 1) / 10 : 0;
    const s_ = c[B.smelter] * this.smNow; this.smWood = .05 * s_; this.smMin = .1 * s_;
    // autocracy: the leader's rank boosts automatic conversion, per population building whose next one fits in storage
    const auto = rg && h(P.authocracy) ? 1 + .004 * this.rank * [B.hut, B.logHouse, B.mansion].filter(i => this.PR[i].every((z, j) => this.price(i, j) <= Math.max(this.cap[z], r[z]))).length : 1;
    let biron = .02 * s_ * (h(U.electrolyticSmelting) ? 1.95 : 1) * solar * auto, bgold = (h(U.goldOre) ? .001 * s_ * auto : 0);
    let bcoal = ((h(U.deepMining) ? .003 * c[B.mine] : 0) + .015 * c[B.quarry] + (h(U.coalFurnace) ? .005 * s_ * auto : 0)) * (1 + (h(U.pyrolysis) ? .2 : 0));
    const comm = h(P.communism) ? .25 : 0, myst = h(P.mysticism) ? .05 : 0;
    biron *= (1 + comm + (h(P.rationality) ? .05 : 0)) * pa * f.iron; bcoal *= (1 + comm) * pp * f.coal; this.solarG = rg ? solar : 1; bcoal *= this.solarG;   // sim.h leaves coal, oil and unicorns without the solar bonus
    this.goldMul = solar * (1 - (h(P.monarchy) ? .1 : 0) - (h(P.zebraRelationsAppeasement) ? .05 : 0)); bgold *= this.goldMul * pa * f.gold;
    // per geologist (village.js: the drills raise what one brings)
    this.geoCoal = .015 * this.hap * 1.1 * (1 + this.P) * f.coal * this.solarG; this.geoGold = h(U.geodesy) ? .0008 * this.goldMul * (1 + this.P) : 0;
    if (rg) {
      // converters: electrolytic smelting raises coal as it does iron, but not gold
      const sr = h(U.electrolyticSmelting) ? 1.95 : 1, conv = s_ * pa * auto, gC = own(this, E, 'coal'), pC = post(this, E, 'coal', solar) * f.coal;
      biron = .02 * sr * conv * post(this, E, 'iron', solar) * f.iron;
      bgold = (h(U.goldOre) ? .001 * conv : 0) * post(this, E, 'gold', solar) * f.gold;
      bcoal = ((E.coalPerTickBase || 0) * gC + (h(U.coalFurnace) ? .005 * sr * conv : 0)) * pC;
      this.geoCoal = (.015 + (h(U.miningDrill) ? .01 : 0) + (h(U.unobtainiumDrill) ? .015 : 0) + (h(U.geodesy) ? .0075 : 0)) * job('geologist', 'coal') * gC * pC;
      this.geoGold = h(U.geodesy) ? (.0008 + (h(U.miningDrill) ? .0005 : 0) + (h(U.unobtainiumDrill) ? .0005 : 0)) * job('geologist', 'gold') * mult(this, E, 'gold', solar) * f.gold : 0;
      biron *= fest(this, 'iron'); bgold *= fest(this, 'gold'); bcoal *= fest(this, 'coal'); this.geoCoal *= fest(this, 'coal'); this.geoGold *= fest(this, 'gold');
      industria(this, E, solar, pa, auto);
      if (this.eng.length) {
        const v = k => E[k] || 0, lead = (this.rank === 0 ? 1 : (this.rank + 1) / 1.4) * (h(P.authocracy) ? 2 : 1);
        const grow = this.anarchy ? 0 : Math.max(0, skillByAge(this.t, o) - skillByAge(this.t0, o));
        engenheiros(this, E, (hap + (hap - 1) * v('happinessKittenProductionRatio')) * o.cal * this.hg, grow, 1 + v('skillMultiplier'), lead, this.chefia ? 1 + (lead - 1) * v('boostFromLeader') : 1);
      }
    }
    this.faithMul = solar * (1 + (rg ? .1 * c[Rl.solarchant] : c[Rl.solarchant] ? .1 : 0)) * (1 + myst + (h(P.theocracy) ? .2 : 0)) * pp * f.faith;
    let bcul = (tw ? this.torre * amph : .005 * c[B.amphitheatre]) + .05 * c[B.chapel] + c[B.temple] * (.1 + (c[Rl.basilica] ? .2 + (rg ? .05 * (c[Rl.basilica] - 1) : 0) : 0) + (rg ? .05 * c[Rl.stainedGlass] : 0)); bcul *= solar * (1 + myst + (h(P.culturalExchange) ? .05 : 0)) * pp * f.culture * (1 + ((E || {}).pyramidGlobalProductionRatio || 0));
    let bfaith = (h(Tc.theology) ? .0015 * c[B.temple] : 0) + .005 * c[B.chapel];
    this.prK = hap;
    if (rg) { this.faithMul = faithM; bfaith = E.faithPerTickBase || 0; this.prK = priest; }
    bfaith *= this.faithMul;
    this.biron = biron; this.bgold = bgold; this.bcoal = bcoal; this.bcul = bcul; this.bfaith = bfaith;
    const shp = r[ship], ch = Math.min(1, .15 + .0035 * shp), ph = (h(P.zebraRelationsAppeasement) ? 15 : 0) - (h(P.zebraRelationsBellicosity) ? 10 : 0), tp = c[B.tradepost] + ph + (rg ? E.globalRelationsBonus || 0 : 0);
    const merc = rg && this.lider === 'merchant' ? .03 * (1 + this.bp) * (h(P.monarchy) ? 1.95 : 1) : 0;
    this.carav = h(U.caravanserai) ? .0035 * c[B.tradepost] : 0;
    this.trX = rg ? { razao: 1 + .015 * c[B.tradepost] + merc, vol: 1 + (E.tradeVolume || 0), plantaNaga: E.nagaBlueprintTradeChance || 0, ph, desconto: h(P.bigStickPolicy) ? .15 : 0 } : null;
    this.trOk = 1 - Math.max(0, .3 - this.stand -(h(U.caravanserai) ? .0035 * tp : 0));this.trRatio = 1 + .015 * tp + merc; this.tgold = 15 - (rg ? E.tradeGoldDiscount || 0 : 0); this.spiceT = this.trOk * .35 * (25 + 25 * this.trRatio);
    this.tiT = shp >= 1 && yrs > 20 && h(Tc.currency) ? this.trOk * ch * (1.5 + .03 * shp) * (1 + .015 * ph) : 0; this.tmp = rg ? 50 - (E.tradeCatpowerDiscount || 0) : h(P.diplomacy) ? 45 : 50;
    if (rg) {
      tetos(this);
      const amt = this.manCon / .75;   // mints at work (buildings.js mint)
      if (amt > 0) {
        const v = k => E[k] || 0, tail = n => (1 + v('pyramidGlobalProductionRatio')) * (1 + v(n + 'PolicyRatio'));
        const m = cap[manpower] * .007 / 100 * (1 + this.mapa * .005) * (1 + v('mintRatio'));
        const au = h(P.authocracy) ? .004 * this.rank * [B.hut, B.logHouse, B.mansion].filter(i => this.PR[i].every((z, j) => this.price(i, j) <= Math.max(cap[z], r[z]))).length : 0;
        this.mintF = m * (1 + au / 2) * 1.25 * amt * tail('furs'); this.mintI = m * (1 + au / 6) * .3 * (1 + v('mintIvoryRatio')) * amt * tail('ivory'); this.mintG = .005 * amt;
      }
    }
  }
  ironT(s) { return 300 * this.trOk * this.trRatio * (1 + [0, .15, -.1, -.2][s]); }
  plateT(s) { return 2 * .65 * this.trOk * this.trRatio * (1 + [.05, -.15, .05, .25][s]); }
  open(i) {
    const c = this.c;
    if (i === PD) return this.relGame && this.deficit > 0;
    if (this.closed[i] === 1 || (ONCE[i] === 1 && c[i] !== 0)) return false;
    if (KIND[i] === 's') return this.relGame && PRE[i].every(x => c[x] !== 0) && !(LUA[i] === 1 && this.t < this.chegada);
    // Metaphysics and its perks (science.js, prestige.js): a perk needs the tech of this game and the perk before it
    if (i === MP && !this.relGame) return false;
    if (KIND[i] === 'k') return this.relGame && c[MP] !== 0 && (START[i] === 1 || PRE[i].some(x => c[x] !== 0));
    if (REL[i] === 1) return c[i] === 0 && this.worship >= WOR[i];
    if (KIND[i] === 'z') return this.relGame && this.open0[i] === 1;
    if (KIND[i] === 'a') return this.relGame && (this.open0[i] === 1 || c[P.radicalXenophobia] > 0 || c[Cr.mausoleum] > 0) && vagas(this) >= 1;
    if (CRY[i] === 1) return this.open0[i] === 1 || (this.relGame && TIER[i] > 0 && this.tt >= TIER[i]);
    const bl = BLK[i]; for (let b = 0; b < bl.length; b++) if (c[bl[b]] !== 0) return false;
    if (this.open0[i] === 1) return true;
    if (i === FASC) return c[B.factory] !== 0 && (c[P.monarchy] !== 0 || c[P.authocracy] !== 0);
    if (START[i] === 1) return true;
    const pre = PRE[i]; for (let j = 0; j < pre.length; j++) if (c[pre[j]] !== 0) return true;
    return false;
  }
  // expand a need of `amt` of resource q into raw needs, using a working stock; false if an input does not fit
  expand(q, amt, stk, need) {
    const use = Math.min(stk[q], amt); stk[q] -= use; amt -= use; if (amt <= 1e-9) return true;
    const ci = CIDX[q]; if (ci < 0) { need[q] += amt; return true; }
    const C = CR[ci], inp = C[1], n = amt / (1 + this.crR[q]); let ok = true;
    for (let j = 0; j < inp.length; j++) { let v = C[2][j]; if (q === manuscript && this.h(P.tradition)) v -= inp[j] === culture ? 100 : 5; if (this.cap[inp[j]] < v) ok = false; if (!this.expand(inp[j], v * n, stk, need)) ok = false; }
    return ok;
  }
  // paragon is not a stock of the model: perks are checked and paid here
  feasible(i) { if (KIND[i] === 'k') return PV[i][0] <= this.paragon; const pr = this.PR[i];for (let j = 0; j < pr.length; j++) if (this.price(i, j) > this.cap[pr[j]]) return false; return true; }
  craftFor(q, amt) {
    const r = this.r; if (r[q] >= amt) return; const ci = CIDX[q]; if (ci < 0) return; const C = CR[ci], inp = C[1], n = (amt - r[q]) / (1 + this.crR[q]);
    const v = C[2].slice(); if (q === manuscript && this.h(P.tradition)) for (let j = 0; j < inp.length; j++) v[j] -= inp[j] === culture ? 100 : 5;
    for (let j = 0; j < inp.length; j++) this.craftFor(inp[j], v[j] * n);
    let m = n; for (let j = 0; j < inp.length; j++) m = Math.min(m, r[inp[j]] / v[j]); if (m <= 0) return;
    for (let j = 0; j < inp.length; j++) r[inp[j]] -= v[j] * m; r[q] += m * (1 + this.crR[q]);
  }
  buyShip() {
    const stk = this.stk[2], nd = this.dn; stk.set(this.r); nd.fill(0); if (!this.expand(ship, 1, stk, nd)) return false;
    for (let q = 0; q < NR; q++) if (nd[q] > 1e-6) return false; this.r.set(stk); this.r[ship] += 1; return true;
  }
  foodOK(kk) { let cn = this.cons / Math.max(1, Math.floor(this.k)) * kk; if (this.k < 1) cn = .85 * kk; const maxF = kk * .45; const win = (this.basecat * .10 + this.catFarm * maxF - cn - this.catCon) * 1000; const yr = this.basecat * .8 + this.catFarm * maxF - cn - this.catCon; return yr > 0 && this.cap[catnip] * .9 + win > 0; }
}

// plan: array of [itemIndex, n] (or the text format "key n" / "key;key*n")
function parsePlan(text) {
  const out = [];
  for (const tok of text.split(/[;\n]+/)) {
    const m = /^\s*([a-z]+:\w+)(?:[ *](\d+))?/.exec(tok);
    if (!m) continue;
      const i = /^(em|tr|am|ex):/.test(m[1]) ? m[1] : I[m[1]];   // 'em:<race>', 'tr:<race>', 'am:um', 'ex:um' stay strings (see avancar)
      if (i !== undefined) out.push([i, +(m[2] || 1)]);
  }
  return out;
}
// drop what the game already has (counted buildings: the first val units of the plan; ships/manuscripts: the stock)
function adaptar(sim, plano) {
  const have = new Float64Array(NI);
  for (let i = 0; i < NI; i++) have[i] = KIND[i] === 'x' ? Math.floor(sim.r[R[IT[i].key.slice(2)]]) : sim.c[i];
  const out = [];
  for (const [i, n] of plano) { if (typeof i === 'string') { out.push([i, n]); continue; } const d = Math.min(n, have[i]); have[i] -= d; if (n - d > 0) out.push([i, n - d]); }
  return out;
}

function goal(meta) {
  if (typeof meta === 'function') return meta;
  if (!meta) meta = { gatinhos: 130 };
  if (meta.gatinhos) return s => s.k >= meta.gatinhos;
  if (meta.item) { const i = id(meta.item); return s => s.c[i] >= (meta.n || 1); }
  if (meta.nunca) return () => false;
  throw new Error('unknown meta');
}

// advance `s` (mutated) following the plan until meta or o.tmax (absolute ticks). Returns {T, left, reached}
function avancar(s, plano, o, meta) {
  o = opts(o); const done = goal(meta);
  // `plano` is a plan, or the `rest` of a paused call (resumed as it is, without copying the plan again)
  const q = plano.q || plano.map(g => ({ item: g[0], n: g[1] })); let head = plano.head || 0;
  s.derive(o);
  let T = 1e9, guard = 0, reached = false, rescued = !!plano.rescued;
  const need = s.need, stk = s.stk[0], st2 = s.stk[1], n2 = s.n2, dn = s.dn, n1 = new Float64Array(NR), wl = new Int32Array(64), dem = new Float64Array(NR), later = new Float64Array(NR), b = new Float64Array(NR), real = new Float64Array(NR);
  const x_ship = X.ship, x_comp = X.compedium, x_man = X.manuscript;
  const ls = [{ j: J.wood, d: 0, p: 0, b: 0 }, { j: J.mine, d: 0, p: 0, b: 0 }, { j: J.sci, d: 0, p: 0, b: 0 }, { j: J.hunt, d: 0, p: 0, b: 0 }, { j: J.geo, d: 0, p: 0, b: 0 }];
  const r = s.r, cap = s.cap, c = s.c, held = new Uint8Array(NI);
  while (s.t < o.tmax) {
    if (++guard > 60000) break; s.steps++;
    // page fallback: stop at a deadline and hand back what is left of the plan (the state stays in s)
    if (o.deadline && performance.now() > o.deadline) return { paused: true, rest: { q, head, rescued } };
    if (done(s)) { T = s.t / 4000; reached = true; break; }
    // saved games only (o.socorro): every house is over a storage cap -> buy a barn first, like the follower's rescue
    if (o.socorro && !rescued && s.k >= s.mk - 1e-9 && s.open(B.barn) && s.feasible(B.barn) && ![B.hut, B.logHouse, B.mansion].some(i => s.open(i) && s.feasible(i))) { q.splice(head, 0, { item: B.barn, n: 1 }); rescued = true; }
    if (s.relGame && !o.filme && s.k >= 130 && desligaEnergia(s)) s.derive(o);
    let nau = false, again = true, target = -1, nw = 0,bought = 0, led = false, leadFaith = 0;
    while (again) {
      again = false; need.fill(0); later.fill(0); led = false; leadFaith = 0; stk.set(r); target = -1; let seen = 0; nw = 0; if (o.dedup) held.fill(0);
      for (let p = head; p < q.length && seen < o.window; p++) {
        if (q[p].n <= 0) continue; const i = q[p].item;
        if (typeof i === 'string' && i.startsWith('tr:')) {   // trade with a race, at this season's average gain
          const res = s.trocar(i.slice(3), Math.floor((s.t / 1000) % 4), need);
          if (res === 'bought') { q[p].n--; if (o.log) o.log.push([s.t, i]); again = true; bought++; break; }
          continue;
        }
        if (i === 'ex:um') {   // explorers: a new race, when which one is certain
          if (s.explorar(need) === 'bought') { q[p].n--; if (o.log) o.log.push([s.t, i]); again = true; bought++; break; }
          continue;
        }
        if (i === 'am:um') {   // one ambassador more; waits for room (a new race or more embassies)
          if (s.nomearEmbaixador(o)) { q[p].n--; if (o.log) o.log.push([s.t, i]); again = true; bought++; break; }
          continue;
        }
        if (typeof i === 'string') {   // 'em:<race>': embassy, paid in culture; skipped when it can never be bought (or without relGame)
          const n = i.slice(3), price = s.precoEmbaixada(n);
          if (price === null || !s.abertas.includes(n) || !s.h(Tc.writing) || price > cap[culture]) continue;
          if (s.comprarEmbaixada(n, o)) { q[p].n--; if (o.log) o.log.push([s.t, i]); again = true; bought++; break; }
          n2.fill(0); st2.set(stk); s.expand(culture, price, st2, n2); stk.set(st2); need[culture] += n2[culture];
          continue;
        }
        if (!s.open(i)) { if (c[i] && RATIO[i] <= 1) q[p].n = 0; continue; }
        if (!s.feasible(i)) continue;
        if (KIND[i] === 'k') { c[i]++; q[p].n--; s.comprouPerk(i); s.derive(o); if (o.log) o.log.push([s.t, i]); again = true; bought++; break; }
        // the follower holds one window place per research and two per craft; repeats do not take places
        if (o.dedup && KIND[i] !== 'b' && !(KIND[i] === 's' && ONCE[i] === 0) && held[i] >=(KIND[i] === 'x' ? 2 : 1)) continue;
        seen++; const house = i === B.hut || i === B.logHouse || i === B.mansion; if (house && !s.foodOK(Math.floor(s.mk) + (i === B.hut ? 2 : 1))) continue;
        n2.fill(0); st2.set(stk); let ok = true; const pr = s.PR[i];
        for (let j = 0; j < pr.length; j++) if (!s.expand(pr[j], s.price(i, j), st2, n2)) ok = false;
        if (!ok) continue;
        if (o.dedup) held[i]++;
        if (n2[titanium] > 0 && r[ship] < 1 && s.h(Tc.navigation) && i !== x_ship) { if (r[starchart] >= 25 && s.buyShip()) { again = true; s.derive(o); break; } s.expand(ship, 1, st2, n2); if (s.relGame) nau = true; }
        // no ship and no navigation: titanium has no source, so the entry holds nothing back
        if (n2[titanium] > 0 && r[ship] < 1 && !s.h(Tc.navigation) && !(s.rate[titanium] > 0)) continue;
        if (nw < 64) wl[nw++] = i; let can = true; for (let z = 0; z < NR; z++) if (n2[z] > 1e-6) { can = false; break; }
        if (can) {
          if (s.relGame && !o.filme && !energiaSegura(s, i)) continue;
          real.set(r); dn.fill(0); for (let j = 0; j < pr.length; j++) s.expand(pr[j], s.price(i, j), r, dn);
          c[i]++; if (i === Cr.blackObelisk) s.obelisks++; if (i === x_ship) r[ship]++; else if (i === x_comp) r[compedium]++; else if (i === x_man) r[manuscript]++; q[p].n--; if (KIND[i] === 'a') s.comprouPacto(i); if (KIND[i] === 's') s.comprouEspaco(i); s.derive(o); if (o.log) o.log.push([s.t, i]); again = true; bought++; break;
        }
        // as the follower: a waiting entry gives back part of what will be produced again during its wait
        if (o.release) {
          let wait = 0, known = true;
          for (let z = 0; z < NR; z++) if (n2[z] > 1e-6) { if (!(s.rate[z] > 0)) { known = false; break; } wait = Math.max(wait, n2[z] / s.rate[z]); }
          if (known) for (let z = 0; z < NR; z++) { const used = stk[z] - st2[z]; if (used > 0 && s.rate[z] > 0 && z !== catnip && !(CIDX[z] >= 0)) st2[z] += Math.min(used, o.release * s.rate[z] * wait); }
        }
        stk.set(st2); // as the follower: the first entry leads until one that jobs can speed up; the others ask for no more than fits
        const first = o.lead ? !led : target < 0;
        if (first) { for (let z = 0; z < NR; z++) { need[z] += n2[z]; if (n2[z] > 1e-6 && WORKED.has(z) && r[z] < cap[z] * .9999) led = true; } leadFaith += n2[faith]; } else { const to = o.room ? later : need; for (let z = 0; z < NR; z++) to[z] += n2[z] * o.rest; }
        if (target < 0) target = i;
      }
      // as the follower: short of energy, one source outside the plan a cycle, from what the window left
      if (!again && s.short && s.relGame && !o.filme && s.k >= 130) for (const i of [B.reactor, B.aqueduct, B.pasture]) {
        if (!s.open(i) || !s.feasible(i) || (i === B.reactor ? !(s.rate[uranium] >= .001) : s.stage[i] !== 1)) continue;
        n2.fill(0); st2.set(stk); let ok = true; const pr = s.PR[i];
        for (let j = 0; j < pr.length; j++) if (!s.expand(pr[j], s.price(i, j), st2, n2)) ok = false;
        for (let z = 0; z < NR; z++) if (n2[z] > 1e-6) ok = false;
        if (!ok) continue;
        dn.fill(0); for (let j = 0; j < pr.length; j++) s.expand(pr[j], s.price(i, j), r, dn);
        c[i]++; s.short = false; s.derive(o); if (o.log) o.log.push([s.t, i]); again = true; bought++; break;
      }
      while (head < q.length && q[head].n <= 0) head++;
      if (bought > 400) break;
    }
    if (o.room) for (let z = 0; z < NR; z++) if (later[z] > 0) need[z] += CAPPED.includes(z) ? Math.min(later[z], Math.max(cap[z] - r[z], .05 * cap[z])) : later[z];
    if (target < 0 && head >= q.length && s.k >= s.mk - 1e-9 && !o.filme) { if (done(s)) { T = s.t / 4000; reached = true; } break; }
    if (target >= 0) for (let j = 0; j < s.PR[target].length; j++) if (CIDX[s.PR[target][j]] >= 0) s.craftFor(s.PR[target][j], s.price(target, j));
    // first ship for titanium: craft its parts ahead, the raw wood may not fit in storage at once
    if (nau && r[ship] < 1) for (let j = 0; j < s.PR[x_ship].length; j++) s.craftFor(s.PR[x_ship][j], s.price(x_ship, j));
    for (let w = 0; w < nw; w++) {
      const i = wl[w]; if (i === target) continue;
      for (let j = 0; j < s.PR[i].length; j++) {
        const z = s.PR[i][j]; if (CIDX[z] < 0 || r[z] >= s.price(i, j)) continue; const C = CR[CIDX[z]]; let full = false;
        for (let a = 0; a < C[1].length; a++) if (r[C[1][a]] >= .97 * cap[C[1][a]]) full = true;
        if (z === compedium && r[culture] >= .97 * cap[culture]) full = true;
        if (z === ship && (r[wood] >= .97 * cap[wood] || r[iron] >= .97 * cap[iron])) full = true;
        if (full) s.craftFor(z, s.price(i, j));
      }
    }
    s.derive(o);
    const season = Math.floor((s.t / 1000) % 4), kk = Math.floor(s.k);
    let avail = kk; const job = s.job; job.fill(0);
    if (s.h(Tc.agriculture) && kk > 0) {
      const yr = s.basecat * .85 - s.cons * 1.02 - s.catCon; let nd = yr < 0 ? -yr / s.catFarm : 0;
      const tw = season === 3 ? 1000 * (1 - (s.t % 1000) / 1000) : 0; if (season === 3 && r[catnip] + (s.basecat * .1 - s.cons - s.catCon) * tw < 0) nd = Math.max(nd, (s.cons + s.catCon - s.basecat * .1 - r[catnip] / Math.max(1, tw)) / s.catFarm);
      job[J.farm] = Math.min(avail, Math.ceil(nd)); avail -= job[J.farm];
    }
    let luxH = 0; s.keep = false;
    if (s.h(Tc.archery) && kk > 14 && o.lux > 0) { const d = Math.max(.01 * kk * s.luxD / s.furU, .007 * kk * s.luxD / s.ivU) * s.huntC; luxH = d * 1.05 / s.mulH; if (luxH < avail * o.luxShare) { s.keep = true; job[J.hunt] = luxH; avail -= luxH; } else luxH = 0; }
    if (s.h(Tc.theology) && kk > 40) { job[J.priest] = o.priests && leadFaith > 0 ? Math.min(avail, Math.max(1, Math.floor(kk * .15))) : 1; avail -= job[J.priest]; }
    avail -= Math.min(avail, s.nEng);
    const am = s.relGame && s.crews.ambassador; if (am) avail -= Math.min(avail, am.n + am.chief);
    b.fill(0); dem.set(need);
    for (const z of CAPPED) if (r[z] >= cap[z] * .99999) dem[z] = 0;
    let manNeed = 0; const hunt = s.h(Tc.archery);
    if (dem[furs] > 0) manNeed += dem[furs] / s.furU * s.huntC;
    if (dem[ivory] > 0) manNeed += dem[ivory] / s.ivU * s.huntC;
    // follower: zebras unknown -> catpower is held (no hunting) and 1000 of it sends the explorers, then only they trade
    let holdMan = false;
    const semZebra = s.relGame && s.racas.zebras && !o.filme && !s.abertas.includes('zebras');
    if (semZebra && s.t >= 80000 && cap[manpower] >= 1000 && s.h(Tc.currency) && (r[ship] >= 1 || !s.abertas.includes('lizards'))) {
      holdMan = true; if (r[manpower] >= 1000) { r[manpower] -= 1000; s.descobrir(); }
    }
    const zebra = !s.relGame || !s.racas.zebras || o.filme || s.abertas.includes('zebras');
    let trades = 0; if (dem[titanium] > 0 && s.tiT > 0 && zebra) trades = dem[titanium] / s.tiT;
    if (dem[spice] > 0 && s.h(Tc.currency) && s.t > 80000 && zebra) trades = Math.max(trades, dem[spice] / s.spiceT);
    const goldNeed = dem[gold] + trades * s.tgold;
    manNeed += trades * s.tmp; dem[minerals] += trades * 50 * 250 / (1 + s.crR[slab]);
    manNeed = Math.max(0, manNeed - r[manpower] * (manNeed > 0 ? 1 : 0));
    let smF = 1; const wavail = s.mulW * avail, mavail = s.mulM * avail; if (s.smWood > .35 * wavail) smF = Math.min(smF, .35 * wavail / s.smWood); if (s.smMin > .35 * mavail) smF = Math.min(smF, .35 * mavail / Math.max(1e-9, s.smMin));
    if (s.relGame) {   // follower: whole smelters, sized by all kittens, (its wood > 100, minerals > 200 test is momentary: not modeled)
      const n = c[B.smelter] * s.smNow, wj = .018 * s.hap * (1 + (s.E.woodJobRatio || 0)) * (1 + (s.E.woodRatio || 0)), mj = .05 * s.hap * (1 + (s.E.mineralsRatio || 0));
      smF = n > 0 ? Math.min(1, Math.floor(Math.min(c[B.smelter], .35 * wj * kk / .05, .35 * mj * kk / .1)) / n) : 0;
    }
    if (!(dem[iron] > 0 || dem[coal] > 0 || goldNeed > 0 || r[iron] < cap[iron] * .5)) smF = 0;
    if (o.filme) smF = 1;   // film against the game: nobody switches smelters off
    b[wood] = -s.smWood * smF; b[minerals] = -s.smMin * smF; b[iron] = s.biron * smF; b[gold] = s.bgold * smF; b[coal] = s.bcoal; b[culture] = s.bcul; b[faith] = s.bfaith;
    b[science] = s.starRate * 25 * 1.2 * (1 + s.sciR); b[starchart] = s.h(Tc.astronomy) ? s.starRate * (1 + (s.relGame ? s.E.starchartPolicyRatio || 0 : 0)) : 0; b[oil] = s.relGame ? 0 : .02 * c[B.oilWell] * (s.h(U.pumpjack) ? 1.45 : 1) * (1 + s.P) * s.f.oil * s.solarG; b[titanium] = s.relGame ? s.smTi * smF : 0;
    // what the converters would take and give at full work: the jobs see it
    const nom = s.nom; nom.fill(0);
    for (const cv of s.conv) { for (const [z, q] of cv.uses) nom[z] -= q * cv.n; for (const [z, q] of cv.gives) nom[z] += q * cv.n; }
    const pw = s.mulW, pm = s.h(B.mine) ? s.mulM : 0, ps = s.h(B.library) ? s.mulS : 0, ph = hunt ? s.mulH : 0, pg = s.h(Tc.archeology) ? s.geoCoal : 0;
    dem[manpower] += manNeed;
    ls[0].d = dem[wood]; ls[0].p = pw; ls[0].b = b[wood]; ls[1].d = dem[minerals]; ls[1].p = pm; ls[1].b = b[minerals] + nom[minerals]; ls[2].d = dem[science]; ls[2].p = ps; ls[2].b = b[science];
    ls[3].d = dem[manpower]; ls[3].p = ph; ls[3].b = 0; ls[4].d = dem[coal]; ls[4].p = pg; ls[4].b = b[coal] + nom[coal];
    if (avail > 0) {
      let lo = 1, hi = 1e8;
      for (let it = 0; it < 26; it++) { const m = Math.sqrt(lo * hi); let n = 0; for (let a = 0; a < 5; a++) { const l = ls[a]; if (l.p <= 0) continue; const x = (l.d / m - l.b) / l.p; if (x > 0) n += x; } if (n > avail) lo = m; else hi = m; }
      let used = 0; for (let a = 0; a < 5; a++) { const l = ls[a]; if (l.p <= 0) continue; const x = Math.max(0, (l.d / hi - l.b) / l.p); job[l.j] += x; used += x; }
      const left = avail - used; if (left > 0) { const sci = ps > 0 && r[science] < cap[science] ? .3 : 0, mm = pm > 0 ? .4 : 0; job[J.sci] += left * sci; job[J.mine] += left * mm; job[J.wood] += left * (1 - sci - mm); }
      if (o.jobPrices) repricar(s, o, job, b, luxH, avail + luxH);
    }
    const Rt = s.rate; Rt.fill(0);
    Rt[catnip] = s.basecat * (season === 0 ? 1.5 : season === 3 ? .25 : 1) + job[J.farm] * s.catFarm - s.cons - s.catCon;
    Rt[wood] = job[J.wood] * pw + b[wood]; Rt[minerals] = job[J.mine] * pm + b[minerals]; Rt[science] = job[J.sci] * ps + b[science]; Rt[iron] = b[iron]; Rt[gold] = b[gold] + job[J.geo] * s.geoGold;
    Rt[coal] = b[coal] + job[J.geo] * pg; Rt[culture] = b[culture]; Rt[faith] = b[faith] + job[J.priest] * .0015 * s.prK * s.faithMul; Rt[starchart] = b[starchart]; Rt[oil] = b[oil]; Rt[titanium] = b[titanium];
    Rt[unicorns] = s.uniR;
    const mpr = job[J.hunt] * ph + s.manBase - s.manCon;
    let tr = 0; if (trades > 0) { const mpT = Math.max(0, mpr - luxH * ph) + r[manpower] / 1000; tr = Math.min(mpT / s.tmp, (Rt[gold] + r[gold] / 1000) / s.tgold); const ms = (Rt[minerals] + r[minerals] / 1000) * (1 + s.crR[slab]) / 250 / 50; tr = Math.min(tr, Math.max(0, ms + r[slab] / 50 / 1000)); if (tr < 0) tr = 0; }
    let hu = hunt && s.t > 0 ? Math.max(0, mpr - tr * s.tmp) / s.huntC : 0; if (dem[manpower] - manNeed > 0) hu = Math.min(hu, luxH * ph / s.huntC); if (holdMan) hu = 0;
    Rt[manpower] = mpr - tr * s.tmp - hu * s.huntC; Rt[gold] -= tr * s.tgold; { const sl = tr * 50, fs = Math.min(sl, r[slab] / 1000); Rt[slab] -= fs; Rt[minerals] -= (sl - fs) * 250 / (1 + s.crR[slab]); }
    if (s.embU > 0 && r[culture] > 0 && r[spice] > 0) { const q = s.consumoEmbaixadores(); Rt[culture] -= q.cultura; Rt[spice] -= q.especiaria; }
    Rt[titanium] += tr * s.tiT; Rt[spice] += tr * s.spiceT - .001 * kk * s.luxD - s.spiceCon; Rt[iron] += tr * s.ironT(season); Rt[plate] += tr * s.plateT(season); Rt[blueprint] += tr * .1 * s.trOk;
    Rt[furs] += hu * s.furU - (s.keep ? .01 * kk * s.luxD : 0); Rt[ivory] += hu * s.ivU - (s.keep ? .007 * kk * s.luxD : 0); Rt[unicorns] += hu * .05;
    Rt[furs] += s.mintF; Rt[ivory] += s.mintI; Rt[gold] -= s.mintG;
    Rt[unicorns] += s.riftR; Rt[ivory] += s.ivR; Rt[alicorn] += s.aliR + s.aliPT;
    if (s.relGame) s.industriaTick(Rt);
    let dt = 1000 - (s.t % 1000); if (dt < 1) dt = 1000;
    // industry: stop the step where an input runs out, the converters slow down from there
    if (s.relGame && (s.conv.length || s.flat[oil] < 0 || s.flat[uranium] < 0)) for (const z of [minerals, coal, iron, titanium, oil, uranium]) if (Rt[z] < -1e-12 && r[z] > 1e-9) dt = Math.min(dt, Math.max(1, Math.ceil(r[z] / -Rt[z])));
    for (const cv of s.conv) if (cv.eng) for (const [z] of cv.uses) if (Rt[z] < -1e-12 && r[z] > 1e-9) dt = Math.min(dt, Math.max(1, Math.ceil(r[z] / -Rt[z])));
    if (target >= 0) {
      let tt = 0, never = false; st2.set(r); n1.fill(0); for (let j = 0; j < s.PR[target].length; j++) s.expand(s.PR[target][j], s.price(target, j), st2, n1);
      for (let z = 0; z < NR; z++) if (n1[z] > 1e-6) { const lim = cap[z] - r[z]; const w = Math.min(n1[z], Math.max(lim, cap[z] * .02)); if (Rt[z] > 1e-9) tt = Math.max(tt, w / Rt[z]); else never = true; }
      if (!never && tt > 0) dt = Math.min(dt, Math.max(20, Math.ceil(tt / 20) * 20));
    }
    if (s.k < s.mk) dt = Math.min(dt, Math.max(20, Math.min(200, (Math.floor(s.k) + 1 - s.k) * 100)));
    if (s.k < 1 && c[B.field] < 30) dt = Math.min(dt, 100);
    if (Rt[catnip] < 0) dt = Math.min(dt, Math.max(20, r[catnip] / -Rt[catnip]));
    // steamworks crafts the moment a stock gets to 98% of its cap: stop the step there
    if (s.relGame && c[U.factoryAutomation] > 0 && c[B.steamworks] > s.off[B.steamworks] && s.jam !== Math.floor(s.t / (c[U.advancedAutomation] > 0 ? 2000 : 4000))) {
      const taxa = Math.min(.02 * (c[B.steamworks] - s.off[B.steamworks] + 1), .9);
      for (const [z, preco] of [[wood, 175], [minerals, 250], [iron, 125]]) {
        const lim = cap[z] * .98; if ((z === iron && !(c[U.pneumaticPress] > 0)) || lim * taxa < preco) continue;
        if (r[z] >= lim) dt = 1; else if (Rt[z] > 0) dt = Math.min(dt, Math.max(1, Math.ceil((lim - r[z]) / Rt[z])));
      }
    }
    dt = Math.min(dt, Math.max(1, o.tmax - s.t));
    if (s.chegada > s.t) dt = Math.min(dt, s.chegada - s.t);   // stop the step where the Moon is reached
    if (Rt[faith] > 0) s.worship += Rt[faith] * dt * s.voidF;
    if (Rt[faith] > 0) { const sp = r[faith] + Rt[faith] * dt - cap[faith]; if (sp > 0) s.worship += sp * (s.relGame ? 1 + s.apo : s.h(Rl.solarchant) ? 1.1 : 1); }
    // manuscripts printed during the step raise the culture storage (the game refreshes it every tick)
    if (s.relGame && Rt[manuscript] > 0 && s.E.cultureMax > 0) {
      const m = Math.floor(r[manuscript] + Rt[manuscript] * dt), d = (udrS(m, .01) - udrS(s.msTeto, .01)) * (1 + (s.E.cultureFromManuscripts || 0));
      cap[culture] *= 1 + d / s.E.cultureMax; s.E.cultureMax += d; s.msTeto = m;
    }
    for (let z = 0; z < NR; z++) if (Rt[z]) { r[z] = Math.min(Math.max(r[z], Math.min(r[z], cap[z])), cap[z]); r[z] = Math.max(0, Math.min(cap[z], r[z] + Rt[z] * dt)); }
    if (s.k < s.mk && r[catnip] > 0) s.k = Math.min(s.mk, s.k + .01 * s.nasc * dt / (s.slow > 1 ? s.slow : 1));
    if (s.cathPol !== null) s.cathPol = Math.max(0, s.cathPol + (s.polIn - s.cathPol * s.dissip) * dt);
    if (s.t < 2000) r[catnip] = Math.min(cap[catnip], r[catnip] + dt * .5);
    if (kk < 12 && need[wood] > 0 && r[catnip] > (kk > 0 ? .55 * cap[catnip] : 600)) { const u = Math.min(r[catnip] - (kk > 0 ? .55 * cap[catnip] : 600), need[wood] * 100); r[catnip] -= u; r[wood] = Math.min(cap[wood], r[wood] + u / 100); }
    if (s.relGame) { s.combustivel(o, dt, Rt); s.corromper(dt); s.dias(dt, o); }
    if (o.hook) o.hook(s, dt, tr);
    s.t += dt;
    if (s.steps % 64 === 0) s.derive(o);
  }
  let left = 0; for (let p = head; p < q.length; p++) left += q[p].n;
  return { T, left, reached };
}

// snapshot (ARCHITECTURE_V4 section 3) -> {sim, opts, desconhecidos}. No snapshot = a fresh game.
function criar(snap, o) {
  const s = new Sim();
  if (!snap) { s.r[catnip] = 20; return { sim: s, opts: opts(o), desconhecidos: [] }; }
  const unknown = (snap.desconhecidos || []).slice();
  const t = snap.tempo, v = snap.vila, rel = snap.religiao || {}, pres = snap.prestigio || {};
  s.t = t.ano * 4000 + t.estacao * 1000 + Math.floor(t.dia || 0) * 10;
  for (const n of RES) if (snap.recursos[n]) s.r[R[n]] = snap.recursos[n].valor || 0;
  s.live = new Array(NI).fill(null);
  for (const [key, it] of Object.entries(snap.itens || {})) {
    const i = I[key], val = it.val || 0;
    if (i === undefined) { if (val > 0) { unknown.push(key); s.donos.add(key); if (FX[key] && key !== 'b:aiCore' && key !== 'b:chronosphere') somar(s.fora, FX[key], val); } continue; }
    if (KIND[i] === 'x') continue;
    s.c[i] = val; if (it.liberado) s.open0[i] = 1;
    if (it.estagio > 0) {   // second stage: its own prices, or not buyable here (spaceport)
      s.stage[i] = it.estagio;
      const st = TB.estagios[key];
      if (st) {
        if (s.PR === PR) { s.PR = PR.slice(); s.ratio = RATIO.slice(); }
        s.PR[i] = st.p.map(q => R[q[0]]); s.live[i] = st.p.map(q => q[1]); s.ratio[i] = st.ratio;
      } else s.closed[i] = 1;
    }
    if (val > 0 && it.estagio > 0 && i === B.warehouse) unknown.push(key + ' stage ' + it.estagio);   // spaceport: space
    // non-repeatable items: the live price (discounts) replaces the table's
    if (KIND[i] !== 'b' && KIND[i] !== 'r' && it.precos && it.precos.length === PV[i].length) s.live[i] = IT[i].p.map((q, j) => { const x = it.precos.find(y => y.name === q[0]); return x ? x.val : PV[i][j]; });
  }
  // Cryptotheology ('c:') and the ziggurat items read as items are in the item table: not counted again here
  // numerology (calendar.js cycleEffectsBasics): the cycle scales some effects of the space buildings
  const perks = pres.perks || [], ciclo = (TB.cycles || [])[v.cicloIdx || 0] || { e: {}, f: {} };
  const noCiclo = k => perks.includes('numerology') && ciclo.e[k] !== undefined ? ciclo.e[k] : 1;
  for (const [key, n] of Object.entries(snap.outros || {})) if (n > 0 && FX[key] && !(key.startsWith('z:') && (snap.itens || {})[key]) && !(key.startsWith('tu:') && I['c:' + key.slice(3)] !== undefined)) somar(s.fora, key.startsWith('sp:') ? FX[key].map(([k, x]) => [k, x * noCiclo(key.slice(3) + '-' + k)]) : FX[key], n);
  const fora_ = snap.outros || {};
  s.deficit = rel.deficit || 0; s.fraturado = !!rel.fraturado; s.cemiterio = fora_['z:unicornGraveyard'] || 0; s.colhedores = fora_['sp:hrHarvester'] || 0;
  for (const [key, n] of Object.entries(fora_)) if (key.startsWith('sp:') && FX[key]) for (const [k, v] of FX[key]) if (k === 'scienceMax') s.ciEspaco += v * n;
  // space items: counts from the save; efeitos adds only what the model buys on top
  const esp = snap.espaco || {}, prog = esp.programas || {}, lua = (esp.planetas || {}).moon;
  s.spBase = new Int32Array(NI); s.spFx = new Array(NI).fill(null); s.cicloEstacao = noCiclo('spaceStation-scienceRatio'); s.cicloLua = noCiclo('moonOutpost-unobtainiumPerTickSpace'); s.rota = esp.rota || 1;
  for (const i of SPI) {
    const key = IT[i].key, n = key.slice(3);
    s.c[i] = s.spBase[i] = key[1] === 'm' ? (prog[n] > 0 ? 1 : 0) : (fora_[key] || 0);
    if (FX[key]) s.spFx[i] = FX[key].map(([k, x]) => [k, x * noCiclo(n + '-' + k)]);
  }
  if (lua && !lua.chegou && s.c[Sp.moonMission] > 0) s.chegada = s.t + Math.ceil(lua.dias * 10 / s.rota);
  s.ceuAtivo = !!(snap.desafios && snap.desafios.ceuNegro);
  s.sifao = ((snap.itens || {})['p:siphoning'] || {}).val > 0;
  // Upfront Payment: each pact also costs necrocorns (science.js pactNecrocornUpfrontCost)
  s.upfront = ((snap.itens || {})['p:upfrontPayment'] || {}).val > 0;
  if (s.upfront) {
    if (s.PR === PR) { s.PR = PR.slice(); s.ratio = RATIO.slice(); }
    for (const i of PACTS) { s.PR[i] = [...PR[i], necrocorn]; s.live[i] = [...PV[i], 2]; }
  }
  s.tanker = snap.tanker || 0; s.sats = (snap.outros || {})['sp:sattelite'] || 0; s.cmbr = snap.cmbr || 0; s.ironWill = !!snap.ironWill;
  const des = snap.desafios || {}, en = des.energia || {}, inv = des.inverno || {};
  s.des = { en: en.on || 0, enAtivo: !!en.ativo, enPesq: !!en.pesquisado, inv: inv.on || 0, invAtivo: !!inv.ativo };
  s.thorium = (snap.recursos.thorium && snap.recursos.thorium.valor) || 0;
  if (snap.oficinaTravada) s.jam = Math.floor(s.t / (s.c[U.advancedAutomation] > 0 ? 2000 : 4000));
  for (const [key, it] of Object.entries(snap.itens || {})) if (I[key] !== undefined && it.auto === false) s.autoOff[I[key]] = 1;
  // energy users outside the item table (buildings.js chronosphere, aiCore): counted only here, not from their static table
  const fora = k => { const it = (snap.itens || {})[k]; return it ? (it.on >= 0 ? it.on : it.val || 0) : 0; };
  const cr = fora('b:chronosphere'), ai = fora('b:aiCore'), extraE = 20 * cr + (ai > 0 ? (3 * ai + 5) / 4 * ai : 0);
  if (ai > 0) s.fora.aiCoreOn = ai;
  if (extraE > 0) s.fora.energyConsumption = (s.fora.energyConsumption || 0) + extraE;
  s.k = v.gatinhos; s.worship = rel.worship || 0;
  s.zebras = (snap.recursos.zebras && snap.recursos.zebras.valor) || 0;
  const pol = snap.poluicao || {}; s.polCat = pol.catnipPollutionRatio || 0; s.polSun = pol.solarRevolutionPollution || 0;
  if (pol.cathPollution !== undefined) { s.cathPol = pol.cathPollution; s.dissip = pol.dissipacao || 0; }
  s.relGame = !(o && o.relGame === false); s.epiphany = rel.epifania || 0; s.tt = rel.TT || 0; s.obelisks = rel.obeliscos || 0; s.atheism = rel.ateismo || 0; s.apo = religion.apocrypha(s.epiphany); s.hg = rel.hg || 1; s.mkR = rel.mkR || 1; s.corrupcao = rel.corrupcao || 0; s.ceuNegro = rel.ceuNegro || 0;
  s.karmaRes = pres.karma || 0; s.karmaK = 5 * s.karmaRes * (s.karmaRes + 1) / 2; s.simScaling = rel.simScaling || 0;
  const paragon = pres.paragon || 0, burned = pres.burnedParagon || 0;
  s.umancy = perks.includes('unicornmancy'); s.amancy = perks.includes('alicornmancy'); s.voidOrder = s.relGame && perks.includes('voidOrder');
  if (s.relGame) s.zThr = Math.floor((perks.includes('zebraCovenant') ? .5 : perks.includes('zebraDiplomacy') ? .1 : 0) * ((snap.recursos.zebras && snap.recursos.zebras.maximo) || 0));
  let pr = 1, extra = 0;
  for (const p of perks) {
    const e = (TB.perks[p] || {}).efeitos || {}; pr += e.paragonRatio || 0; extra += e.priceRatio || 0;
    if (s.relGame) { s.nasc += e.kittenGrowthRatio || 0; s.stand += e.standingRatio || 0; }
    s.ceu *= p === 'chronomancy' ? 1.1 : p === 'astromancy' ? 2 : 1;
    for (const craft of CR) { const n = RES[craft[0]]; s.pc[craft[0]] += e[n + 'CraftRatio'] || 0; s.pg[craft[0]] += e[n + 'GlobalCraftRatio'] || 0; }
  }
  if (s.relGame) {
    s.racas = snap.racas || {}; s.abertas = Object.keys(s.racas).filter(n => s.racas[n].aberta);
    s.lagNeutros = !!snap.lagartosNeutros; s.embNeutra = snap.embaixadaNeutra || 0;s.karmaKit = snap.karmaKittens || 0; s.falsas = snap.embaixadasFalsas || 0; s.marcadores = snap.marcadores || 0; s.frenesi = !!snap.frenesi;
    s.navDip = perks.includes('navigationDiplomacy'); s.dipPerk = perks.includes('diplomacy');
  }
  s.codex = s.relGame && perks.includes('codexLeviathanianus');
  s.lider = (v.lider && v.lider.traco) || ''; s.rank = (v.lider && v.lider.rank) || 0; s.bp = udr(burned, 500); s.nagas = v.embaixadaNagas || 0;
  for (let i = 0; i < NI; i++) { if (KIND[i] !== 'b') continue; const it = snap.itens && snap.itens[IT[i].key]; if (it && it.on >= 0) s.off[i] = Math.max(0, (it.val || 0) - it.on); }
  const an = v.anarquia || {}, master = an.ativa ? 0 : ldr(.2 * (an.vezes || 0), 4);
  s.chefia = !!v.lider; s.t0 = s.t; s.anarchy = !!an.ativa; s.atheismNow = !!rel.ateismoAtivo;
  s.spiders = v.embaixadaAranhas || 0; s.cycle = v.ciclo || 0; s.mapa = v.mapa || 0;
  const tem = n => !!(snap.recursos[n] && snap.recursos[n].valor > 0);
  s.raros = s.relGame ? ['alicorn', 'necrocorn', 'tears', 'karma', 'relic', 'void', 'elderBox', 'wrappingPaper', 'blackcoin', 'bloodstone', 'tMythril'].filter(n => tem(n) && !(n === 'elderBox' && tem('wrappingPaper'))).length : 0;
  s.nEng = s.relGame ? ((v.oficios || {}).engineer || []).length : 0;
  s.eng = s.relGame ? ((v.oficios || {}).engineer || []).filter(x => TB.crafts[x[3]] && R[x[3]] !== undefined).map(([xp, rank, chief, craft]) => ({ craft, rank, chief: !!chief, sk: an.ativa ? 0 : skillBonus(xp, master) })) : [];
  s.emb = ((v.oficios || {}).ambassador || []).map(([xp, rank, chief]) => ({ rank, chief: !!chief, sk: an.ativa ? 0 : skillBonus(xp, master) }));
  for (const [job, list] of Object.entries(v.oficios || {})) {
    const w = s.crews[job] = { n: 0, sk: 0, chief: 0, chiefSk: 0 };
    for (const [xp, , chief] of list) { const sk = an.ativa ? 0 : skillBonus(xp, master); if (chief) { w.chief = 1; w.chiefSk = sk; } else { w.n++; w.sk += sk; } }
  }
  const stations = (snap.outros || {})['sp:spaceStation'] || 0; if (stations > 0) s.fora.scienceRatio = (s.fora.scienceRatio || 0) + .5 * stations * noCiclo('spaceStation-scienceRatio');
  if (perks.includes('numeromancy')) { const br = 1 + .01 * (((snap.itens || {})['b:brewery'] || {}).on || 0); s.festF = {}; for (const [k, x] of Object.entries(ciclo.f)) s.festF[k] = x * br; }
  s.paragon = paragon; s.burned = burned; s.prPar = pr; s.dark = t.ano >= 40000; s.bonusParagon();
  for (const p of perks) if (I['k:' + p] !== undefined) s.c[I['k:' + p]] = 1;
  s.karma = pres.karma || 0; s.extraRatio = extra;
  const op = opts(Object.assign({ dedup: true, release: .5, lead: LABOR.includes('lead'), room: LABOR.includes('room'), priests: LABOR.includes('faith'), hap0: !s.relGame && snap.recursos.elderBox && snap.recursos.elderBox.valor > 0 ? 10 : 0 }, o));
  s.keep = s.r[furs] > 0 || s.r[ivory] > 0;
  s.festival = t.festival > 0 ? 30 : 0;
  s.derive(op);
  s.mkExtra = Math.max(0, (v.maximo || 0) - s.mk0); s.mk0 += s.mkExtra; s.mk = Math.round(s.mk0 * s.mkR);
  if (op.calibrar !== false) calibrar(s, snap, op);
  s.festival = 0; s.derive(op);
  // op.socorro (barn rescue) is opt-in: tried on training saves, mixed results
  return { sim: s, opts: op, desconhecidos: unknown };
}
// real/model ratio per resource (storage, happiness, production), limited: outside the band it is a model error
function calibrar(s, snap, op) {
  const clip = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
  for (const n of RES) { const m = snap.recursos[n] && snap.recursos[n].maximo, i = R[n]; if (m > 0 && s.cap[i] < 1e18 && n !== 'science' && n !== 'culture') s.capF[i] = clip(m / s.cap[i], .8, 1.5); }
  if (snap.vila.felicidade > 0) s.hapOff = clip(snap.vila.felicidade * 100 - s.hap * 100, -20, 20);
  const jb = snap.vila.empregos || {}, n = k => jb[k] || 0;
  s.deriveSnap(op, jb);
  const smF = 1;
  const model = {
    wood: n('woodcutter') * s.mulW - s.smWood * smF, minerals: (s.h(B.mine) ? n('miner') * s.mulM : 0) - s.smMin * smF,
    science: s.h(B.library) ? n('scholar') * s.mulS : 0, manpower: n('hunter') * s.mulH + s.manBase - s.manCon, culture: s.bcul, faith: s.bfaith + n('priest') * .0015 * s.prK * s.faithMul,
  };
  if (s.relGame) { const Rt = new Float64Array(NR); Rt[minerals] = model.minerals; model.minerals = s.industriaTick(Rt, true)[minerals]; }
  s.calib = {};
  for (const k in model) {
    const real = snap.recursos[k] && snap.recursos[k].porTick;
    if (!(real > 0) || !(model[k] > 0)) continue;
    const x = real / model[k]; s.calib[k] = x;
    if (x >= .7 && x <= 1.4) s.f[k] = x;
  }
  s.smNow = 1; s.derive(op);
}

// cost = ticks left until the goal (V4 section 4)
function avaliar(snap, plano, meta, o) {
  o = o || {};
  const { sim, opts: op, desconhecidos } = criar(snap, o);
  const t0 = sim.t;
  if (o.anos) op.tmax = t0 + o.anos * 4000; else if (!o.tmax) op.tmax = t0 + 1000 * 4000;
  const plan = typeof plano === 'string' ? parsePlan(plano) : plano;
  const res = avancar(sim, snap ? adaptar(sim, plan) : plan, op, meta);
  return { atingiu: res.reached, ticks: res.reached ? sim.t - t0 : null, ano: sim.t / 4000, k: sim.k, sobra: res.left, passos: sim.steps, desconhecidos, sim };
}

const M = { religion, ttProgress, runScore, endOf, criar, avancar, avaliar, adaptar, parsePlan, Sim, RES, R, IT, I, J, Cr, energiaSegura };
if (typeof module !== 'undefined') module.exports = M; else g.KAModel = M;
})(this);
