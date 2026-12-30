// Industry scenes (Bloco 2) for phototest.js: no saved game has these buildings, so a DISPOSABLE copy of a test
// save is edited in memory and compared game x model. Never used on the owner's save, never written back.
const { start } = require('./node_game');
const M = require('./model'), { lerSnapshot } = require('./reader');

const UPS = ['electrolyticSmelting', 'oxidation', 'rotaryKiln', 'fluidizedReactors', 'steelPlants', 'automatedPlants', 'nuclearPlants', 'pumpjack', 'biofuel', 'gmo',
  'factoryAutomation', 'pneumaticPress', 'printingPress', 'offsetPress', 'photolithography', 'nuclearSmelters', 'orbitalGeodesy', 'energyRifts', 'stasisChambers', 'lhc', 'uplink',
  'thoriumReactors', 'enrichedThorium', 'enrichedUranium', 'coldFusion', 'factoryLogistics', 'carbonSequestration', 'coalFurnace', 'combustionEngine', 'oilRefinery', 'photovoltaic', 'thinFilm', 'hydroPlantTurbines'];
const POL = ['lizardRelationsEcologists', 'griffinRelationsMetallurgists', 'griffinRelationsMachinists', 'spiderRelationsPaleontologists', 'dragonRelationsPhysicists', 'sharkRelationsBotanists', 'fullIndustrialization', 'communism', 'rationality', 'bigStickPolicy'];
// Bloco 3: upgrades of the Earth and the broadcast tower (amphitheatre stage 1)
const TERRA = ['nanosuits', 'cadSystems', 'satelliteRadio', 'reactorVessel', 'cargoShips', 'railgun', 'starlink', 'fuelInjectors', 'unicornSelection', 'logistics', 'augumentation', 'oilDistillation',
  'factoryOptimization', 'factoryRobotics', 'spaceEngineers', 'aiEngineers', 'chronoEngineers', 'neuralNetworks'];
// PR 2: the other policies of the Earth, engineers by craft
const POLT = ['tradition', 'monarchy', 'republic', 'liberalism', 'technocracy', 'theocracy', 'diplomacy', 'isolationism', 'zebraRelationsAppeasement', 'knowledgeSharing',
  'culturalExchange', 'cityOnAHill', 'lizardRelationsPriests', 'griffinRelationsScouts', 'nagaRelationsCultists', 'dragonRelationsAstrologers', 'dragonRelationsDynamicists',
  'epicurianism', 'extravagance', 'rationing', 'frugality', 'mysticism', 'stripMining', 'clearCutting', 'environmentalism', 'sustainability', 'conservation', 'openWoodlands',
  'fascism', 'spiderRelationsGeologists'];
const ENG = ['plate', 'beam', 'slab', 'steel', 'gear', 'manuscript'];
const TODOS = UPS.concat(TERRA);
// name: count, or [count, stage]
const CHEIO = { smelter: 30, quarry: 10, calciner: 10, steamworks: 8, magneto: 20, reactor: 30, accelerator: 5, oilWell: 20, biolab: 10, factory: 5, observatory: 10, pasture: [10, 1], aqueduct: [30, 1], library: [10, 1] };
const APERTO = Object.assign({}, CHEIO, { calciner: 30, factory: 20, reactor: 3, magneto: 8, steamworks: 4, pasture: [4, 1], aqueduct: [9, 1] });
const TORRE = { amphitheatre: [12, 1], harbor: 10, unicornPasture: 10, academy: 10 };
const ESPACO = { sattelite: 6 };
const INPUTS = ['catnip', 'wood', 'minerals', 'coal', 'iron', 'titanium', 'oil', 'uranium'];

const CENAS = {
  sobra: { predios: CHEIO, up: UPS, pol: POL },
  falta: { predios: APERTO, up: UPS, pol: POL },
  apagao: { predios: Object.assign({}, APERTO, { calciner: 80, reactor: 1, magneto: 2, steamworks: 1, pasture: [1, 1], aqueduct: [2, 1] }), up: UPS, pol: POL },
  simples: { predios: CHEIO, up: [], pol: [] },
  desafio: { predios: APERTO, up: UPS, pol: POL, desafio: false },
  desafioAtivo: { predios: APERTO, up: UPS, pol: POL, desafio: true },
  desligadas: { predios: CHEIO, up: UPS, pol: POL, desligar: ['oilWell', 'calciner', 'factory', 'reactor', 'steamworks'] },
  vazio: { predios: CHEIO, up: UPS, pol: POL, secos: ['oil', 'uranium', 'thorium', 'coal', 'titanium'] },
  // with and without the Bloco 3 items, same buildings; terraFalta: the tower without an energy surplus
  terra: { predios: Object.assign({}, CHEIO, TORRE), up: TODOS, pol: POL.concat(POLT), eng: ENG, poluicao: 2e8, espaco: ESPACO, estoque: { ship: 500, manuscript: 1e5 },
    perks: ['codexVox', 'codexLogos', 'codexAgrum', 'willenfluff', 'pawgan', 'chronomancy', 'astromancy', 'diplomacy'] },
  terraSem: { predios: Object.assign({}, CHEIO, TORRE), up: UPS, pol: POL, eng: ENG, espaco: ESPACO, estoque: { ship: 500 } },
  terraFalta: { predios: Object.assign({}, APERTO, TORRE), up: TODOS, pol: POL.concat(POLT), eng: ENG, poluicao: 1e11, espaco: ESPACO, estoque: { ship: 500 } },
  // unicorns, cycle (umbra: iron during a festival) and the Order of the Void
  terraCiclo: { predios: Object.assign({}, CHEIO, TORRE, { unicornPasture: 10 }), up: TODOS, pol: POL.concat(POLT), eng: ENG, espaco: ESPACO, estoque: { ship: 500, alicorn: 3 },
    zig: { unicornTomb: 3, ivoryTower: 3, ivoryCitadel: 3, skyPalace: 3, unicornUtopia: 2, sunspire: 2 }, ciclo: 1, festival: 400,
    perks: ['unicornmancy', 'alicornmancy', 'numerology', 'numeromancy', 'voidOrder', 'zebraDiplomacy'] },
  // Moon (step 5.2): outposts and bases, with spaceports, uranium to spare or running short
  lua: { predios: Object.assign({}, CHEIO, { reactor: 0, warehouse: [5, 1] }), up: UPS.concat('orbitalGeodesy', 'spaceManufacturing', 'mWReactor'), pol: POL, espaco: { moonOutpost: 5, moonBase: 3 }, estoque: { uranium: 200, unobtainium: 10 }, perks: ['numerology'], ciclo: 0 },
  luaFalta: { predios: Object.assign({}, CHEIO, { reactor: 0 }), up: UPS, pol: POL, espaco: { moonOutpost: 8, moonBase: 2 }, estoque: { uranium: .2, unobtainium: 10 } },
  // step 6.4: Ambassadors and Treaties bought, races with embassies and kittens working as ambassadors
  embaixadores: { predios: {}, up: [], pol: [], perks: ['diplomacy', 'ambassadors', 'treaties'], embaixadas: 12, amb: 5, estoque: { culture: 1e6, spice: 1e5 } },
  // step 6.5: elders visiting, with markers, both feeding policies and ambassadors (they open negative chances)
  anciaos: { predios: {},up: [], pol: [], perks: ['diplomacy', 'ambassadors'], embaixadas: 3, amb: 5, zig: { marker: 3 },
    anciaos: { energy: 6, duration: 1500 }, politicas: ['necrocracy', 'radicalXenophobia', 'feedingFrenzy'], estoque: { culture: 1e6, spice: 1e5, necrocorn: 40.5 } },
  // films: no kittens, so only the buildings move the stocks
  semCombustivel: { predios: CHEIO, up: UPS, pol: POL, semGatos: true, estoque: { oil: 30, uranium: 3, thorium: 20 } },
  // ten years of unobtainium; the quarries (orbital geodesy) feed the outposts
  lua10: { predios: Object.assign({}, CHEIO, { reactor: 0, quarry: 4000, accelerator: 0 }), up: UPS.concat('orbitalGeodesy'), pol: POL, semGatos: true, espaco: { moonOutpost: 4, moonBase: 30 }, estoque: { uranium: 200 }, ticks: 40000, so: ['uranium', 'unobtainium'] },
  semCombustivelSimples: { predios: CHEIO, up: ['pumpjack'], pol: [], semGatos: true, estoque: { oil: 20, uranium: 1, titanium: 2, minerals: 6e4 } },
  // step 7.1: convert to the second stage, then own 3 of each new building
  estagio2: { predios: Object.assign({}, CHEIO, { pasture: [10, 0], aqueduct: [8, 0], amphitheatre: [6, 0] }), up: UPS, pol: POL, semGatos: true,
    converter: { pasture: 'ecology', aqueduct: 'robotics', amphitheatre: 'electronics' }, so: ['catnip', 'wood', 'minerals', 'parchment'] },
  // step 7.2: data center, with the upgrades that tie it to biolabs and AI cores
  datacenter: { predios: Object.assign({}, CHEIO, { library: [10, 0], aiCore: 3 }), up: UPS.concat('uplink', 'cryocomputing', 'machineLearning'), pol: POL, semGatos: true,
    estoque: { compedium: 1e6, microchip: 7 }, converter: { library: 'electronics' }, so: ['catnip', 'wood', 'minerals'] },
};

function montar(game, nome, cap) {
  const C = CENAS[nome];
  if (!C) throw new Error('unknown scene ' + nome);
  for (const [n, v] of Object.entries(C.predios)) {
    const b = game.bld.get(n).meta || game.bld.getBuildingExt(n).meta, [val, stage] = [].concat(v);
    if (stage !== undefined) b.stage = stage;
    b.val = val; b.on = val; b.unlocked = true;
  }
  for (const [n, v] of Object.entries(C.espaco || {})) { const b = game.space.getBuilding(n); b.val = v; b.on = v; b.unlocked = true; }
  for (const u of game.workshop.upgrades) u.researched = C.up.includes(u.name) || (u.researched && !TODOS.includes(u.name));
  for (const p of game.science.policies) if (POL.concat(POLT).includes(p.name)) p.researched = C.pol.includes(p.name);
  for (const p of C.perks ? game.prestige.perks : []) if (C.perks.includes(p.name)) { p.unlocked = true; p.researched = true; }
  // playing the winter challenge itself is not modelled
  if (C.desafio !== undefined) for (const [n, on] of C.desafio ? [['energy', 3]] : [['energy', 3], ['winterIsComing', 2]]) { const d = game.challenges.getChallenge(n); d.researched = true; d.on = on; d.active = C.desafio; }
  if (C.semGatos) { for (const n of ['hut', 'logHouse', 'mansion']) { const b = game.bld.getBuildingExt(n).meta; b.val = 0; b.on = 0; } game.village.sim.kittens.length = 0; game.resPool.get('kittens').value = 0; game.calendar.festivalDays = 0; }
  game.workshop.getCraft('blueprint').unlocked = true;
  (C.eng || []).forEach((craft, i) => {
    const k = game.village.sim.kittens[i], c = game.workshop.getCraft(craft);
    const antes = k.job && game.village.getJob(k.job);
    if (antes) antes.value--;
    game.village.getJob('engineer').value++; game.village.getJob('engineer').unlocked = true;
    k.job = 'engineer'; k.engineerSpeciality = craft; c.unlocked = true; c.value = 1;
  });
  if (C.embaixadas) for (const r of game.diplomacy.races) if (r.embassyPrices) { r.unlocked = true; r.embassyLevel = C.embaixadas; }
  for (let i = 0; i < (C.amb || 0); i++) {
    const k = game.village.sim.kittens[i], antes = k.job && game.village.getJob(k.job), job = game.village.getJob('ambassador');
    if (antes) antes.value--;
    job.value++; job.unlocked = true;
    k.job = 'ambassador'; k.skills.ambassador = 3000 * i; k.rank = i % 3;
  }
  if (C.anciaos) Object.assign(game.diplomacy.get('leviathans'), { unlocked: true }, C.anciaos);
  for (const n of C.politicas || []) game.science.getPolicy(n).researched = true;
  if (C.poluicao) game.bld.cathPollution = C.poluicao;
  for (const [n, v] of Object.entries(C.zig || {})) { const z = game.religion.getZU(n); z.val = v; z.on = v; z.unlocked = true; }
  if (C.ciclo !== undefined) game.calendar.cycle = C.ciclo;
  if (C.festival) game.calendar.festivalDays = C.festival;
  for (const [n, t] of Object.entries(C.converter || {})) { game.science.get(t).researched = true; game.bld.getBuildingExt(n).meta.stages[1].stageUnlocked = true; }
  cap.settleLoad(game);
  for (const n of C.desligar || []) { const b = game.bld.getBuildingExt(n).meta; b.isAutomationEnabled = false; }
  for (const n of INPUTS) { const r = game.resPool.get(n); r.value = r.maxValue * .5; r.unlocked = true; }
  game.resPool.get('thorium').value = 1000;
  for (const [n, v] of Object.entries(C.estoque || {})) game.resPool.get(n).value = v;
  for (const n of C.secos || []) game.resPool.get(n).value = 0;
  cap.settleLoad(game);
}

// the game applies the energy penalty when it refreshes its cache, after the converters ran: settle both
function assentar(game) { for (let i = 0; i < 3; i++) { game.tick(); game.updateCaches(); } }

const FILME = ['catnip', 'wood', 'minerals', 'coal', 'iron', 'titanium', 'oil', 'uranium', 'thorium', 'steel', 'manuscript', 'beam', 'slab', 'plate', 'unobtainium'];

// same N ticks in the game and in the model, from the same state
async function filme(save, nome, ticks = (CENAS[nome] || {}).ticks || 1900) {   // not on a season boundary: energy is read one tick apart there
  const cap = require('../core/l5cap');
  const { game } = await start({ seed: 1, load: save });
  cap.settleLoad(game); montar(game, nome, cap);
  assentar(game);
  const snap = lerSnapshot(game), { sim: s, opts } = M.criar(snap, { calibrar: false }), t0 = s.t;
  const errors = {};
  const cmp = (check, model, real, folga) => { const d = Math.abs(model - real); errors[check] = [d < 1e-6 ? 0 : d / Math.max(Math.abs(real), folga) * 100, +model.toPrecision(6), +real.toPrecision(6)]; };
  // the same conversion on both sides, through the game's own button controller
  const conv = Object.keys((CENAS[nome] || {}).converter || {});
  if (conv.length) {
    const classes = global.classes || global.window.classes, ctl = new classes.ui.btn.StagingBldBtnController(game);
    for (const n of conv) {
      const i = M.I['b:' + n], meta = game.bld.getBuildingExt(n).meta;
      ctl.deltagrade(ctl.fetchModel({ building: n }), 1);
      cmp('conv:' + n, s.converter(i, opts) ? 1 : 0, 1, 1);
      cmp('stage:' + n, s.stage[i], meta.stage, 1); cmp('val:' + n, s.c[i], meta.val, 1);
      ctl.getPrices(ctl.fetchModel({ building: n })).forEach((p, j) => cmp('price:' + n + ':' + p.name, s.price(i, j), p.val, 1e-3));
    }
    for (const n of (CENAS[nome] || {}).so) cmp('refund:' + n, s.r[M.R[n]], game.resPool.get(n).value, 10);
    for (const n of conv) { const meta = game.bld.getBuildingExt(n).meta; meta.val = 3; meta.on = 3; s.c[M.I['b:' + n]] = 3; }
    cap.settleLoad(game); s.derive(opts);
    for (const n of conv) { const i = M.I['b:' + n]; ctl.getPrices(ctl.fetchModel({ building: n })).forEach((p, j) => cmp('price3:' + n + ':' + p.name, s.price(i, j), p.val, 1e-3)); }
  }
  M.avancar(s, [], Object.assign({}, opts, { tmax: t0 + ticks, filme: true }), { nunca: true });
  for (let i = t0; i < s.t; i++) game.tick();
  // after the ticks: the broadcast tower's storage only changes when the game runs its action
  if (conv.length) cmp('cap:culture', s.cap[M.R.culture], game.resPool.get('culture').maxValue, 1);
  for (const n of (CENAS[nome] || {}).so || FILME) cmp('res:' + n, n === 'thorium' ? s.thorium : s.r[M.R[n]], game.resPool.get(n).value, 10);
  for (const n of ['magneto', 'reactor']) cmp('on:' + n, s.c[M.I['b:' + n]] - s.off[M.I['b:' + n]], game.bld.getBuildingExt(n).meta.on, 1);
  cmp('energy:prod', s.eProd, game.resPool.energyProd, 1); cmp('energy:cons', s.eCons, game.resPool.energyCons, 1);
  return { errors, ticks: s.t - t0 };
}

module.exports = { CENAS, TODOS, montar, assentar, filme };
