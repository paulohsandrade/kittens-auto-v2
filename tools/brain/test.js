// Brain tests (CONTRATOS.md). `node tools/brain/test.js world`: one child process per save.
const fs = require('fs'), path = require('path'), cp = require('child_process');
const { start, ROOT } = require('../model/node_game');
const out = s => process.stdout.write(s + '\n');
const DIR = path.join(__dirname, 'saves');

const saves = () => [...fs.readdirSync(DIR).filter(f => f.endsWith('.txt')), 'start-g00/s1.sav'];

// the script's own open(), taken from its source
function scriptOpen(game) {
  const src = fs.readFileSync(path.join(ROOT, 'kittens-auto.js'), 'utf8').replace(/\r/g, '');
  const a = src.indexOf('const open = x => {'), body = src.slice(a, src.indexOf('\n  };', a) + 5);
  const by = list => Object.fromEntries(list.map(m => [m.name, m]));
  return new Function('game', 'bld', 'T', 'P', 'U', 'RU', 'ws', body + 'return open;')(
    game, game.bld, by(game.science.techs), by(game.science.policies), by(game.workshop.upgrades),
    by(game.religion.religionUpgrades), game.workshop);
}

// what the game's button shows
function buttonPrices(game, a) {
  const ui = com.nuclearunicorn.game.ui;
  const model = (C, o) => new C(game).fetchModel(o).prices;
  switch (a.kind) {
    case 'b': {
      const meta = game.bld.getBuildingExt(a.n).meta;
      const C = meta.stages ? classes.ui.btn.StagingBldBtnController : classes.ui.btn.BuildingBtnModernController;
      return model(C, { key: a.n, name: meta.label || a.n, building: a.n });
    }
    case 't': return model(ui.TechButtonController, { id: a.n });
    case 'p': return model(classes.ui.PolicyBtnController, { id: a.n });
    case 'u': return model(ui.UpgradeButtonController, { id: a.n });
    case 'r': return model(ui.ReligionBtnController, { id: a.n });
    case 'k': return model(classes.ui.PrestigeBtnController, { id: a.n });
    case 'sm': return model(ui.SpaceProgramBtnController, { id: a.n });
    case 'sp': return model(classes.ui.space.PlanetBuildingBtnController, { id: a.n });
    case 'x': return game.workshop.getCraftPrice(game.workshop.getCraft(a.n));
    case 'zu': return model(ui.ZigguratBtnController, { id: a.n });
    case 'tu': return model(classes.ui.TranscendenceBtnController, { id: a.n });
    case 'em': {
      const race = game.diplomacy.get(a.n);
      return model(classes.diplomacy.ui.EmbassyButtonController, { race, prices: race.embassyPrices });
    }
    default: return null;
  }
}

const near = (a, b) => Math.abs(a - b) <= 0.01 * Math.abs(b) + 1e-9;

const samePrices = (a, real) => real.length === a.length &&
  real.every((p, i) => p.name === a[i].name && near(a[i].val, p.val));

// tests of stages, zu/tu, grow, jobs and explorers. It edits the game freely: disposable test copy only
function stages(game, world, fail) {
  const data = require('./data'), bld = game.bld, religion = game.religion;
  const count = { estagio: 0, zu: 0, tu: 0, grow: 0, empregos: 0, ex: 0 };
  const staged = bld.buildingsData.filter(m => m.stages && (m.stage || 0) + 1 < m.stages.length);
  const tiers = { zu: religion.zigguratUpgrades, tu: religion.transcendenceUpgrades };

  // open, as the save is and with everything unlocked
  const openCheck = () => {
    const W = world.read(game);
    for (const m of staged) {
      const b = W.acts['b:' + m.name], real = b.open && !!m.stages[(m.stage || 0) + 1].stageUnlocked;
      if (W.acts['st:' + m.name].open !== real) fail.estagio.push(m.name + ' open');
    }
    for (const [kind, list] of Object.entries(tiers)) {
      for (const m of list) {
        const real = !!m.unlocked && (kind === 'zu' ? bld.get('ziggurat').on > 0 : !!game.science.get('cryptotheology').researched);
        if (W.acts[kind + ':' + m.name].open !== real) fail.zutu.push(m.name + ' open');
      }
    }
    return W;
  };
  openCheck();
  for (const m of staged) { m.unlockable = true; for (const s of m.stages) s.stageUnlocked = true; }
  for (const list of Object.values(tiers)) for (const m of list) m.unlocked = true;
  bld.getBuildingExt('ziggurat').set('on', 1);
  game.science.get('cryptotheology').researched = true;
  const W = openCheck();

  // effects of a staged building stay the game's even after its buttons cached the meta
  for (const m of staged) bld.getBuildingExt(m.name).getMeta();
  // the bumped getEffect makes the recalculated values differ from the cached ones
  const ge = game.getEffect, recalc = () => { for (const m of staged) if (m.calculateEffects) m.calculateEffects(m, game); };
  game.getEffect = function (n) { return ge.call(this, n) + 1; };
  recalc();
  const after = world.read(game).acts;
  for (const m of staged) {
    const stage = m.stages[m.stage || 0], now = stage.effects || m.effects || {};
    const got = after['b:' + m.name].effects;
    for (const k of Object.keys(now)) if (!near(got[k] || 0, now[k])) fail.estagio.push(`${m.name} efeito atual ${k} ${got[k]} != ${now[k]}`);
  }
  game.getEffect = ge;
  recalc();

  // prices, and the price with one more unit
  const grown = (a, now, more) => {
    count.grow++;
    const ok = now.length === a.prices.length &&
      a.prices.every(p => near(p.val * p.grow, (more.find(q => q.name === p.name) || {}).val));
    if (!ok) fail.grow.push(a.id);
  };
  for (const a of Object.values(W.acts)) {
    if (!['b', 'sp', 'em', 'zu', 'tu'].includes(a.kind)) continue;
    const real = () => a.kind === 'b' ? bld.getPrices(a.n) : buttonPrices(game, a);
    const ext = a.kind === 'b' ? bld.getBuildingExt(a.n) : null;
    const meta = a.kind === 'sp' ? game.space.getBuilding(a.n) : a.kind === 'zu' ? religion.getZU(a.n)
      : a.kind === 'tu' ? religion.getTU(a.n) : a.kind === 'em' ? game.diplomacy.get(a.n) : null;
    const field = a.kind === 'em' ? 'embassyLevel' : 'val';
    const now = real();
    if (a.kind === 'zu' || a.kind === 'tu') {
      count[a.kind]++;
      if (!samePrices(a.prices, now)) fail.zutu.push(a.id + ' preco');
    }
    if (ext) ext.set('val', a.have + 1); else meta[field] += 1;
    grown(a, now, real());
    if (ext) ext.set('val', a.have); else meta[field] -= 1;
  }

  // next stage, after the game's own upgrade
  const Staging = classes.ui.btn.StagingBldBtnController;
  for (const m of staged) {
    const a = W.acts['st:' + m.name];
    const button = new Staging(game);
    button.deltagrade(button.fetchModel({ key: m.name, name: m.name, building: m.name }), 1);
    count.estagio++;
    const now = buttonPrices(game, { kind: 'b', n: m.name });
    if (!samePrices(a.prices, now)) fail.estagio.push(`${m.name} preco ${JSON.stringify(a.prices)} != ${JSON.stringify(now)}`);
    const effects = bld.getBuildingExt(m.name).get('effects') || {};
    for (const [k, v] of Object.entries(a.swap.effects)) {
      if (!near(v, effects[k] || 0)) fail.estagio.push(`${m.name} efeito ${k} ${v} != ${effects[k]}`);
    }
    bld.getBuildingExt(m.name).set('val', 1);
    grown(a, now, buttonPrices(game, { kind: 'b', n: m.name }));
  }

  // every closed job that something unlocks shows up in some gives
  for (const j of game.village.jobs) j.unlocked = false;
  const closed = world.read(game);
  const sources = [game.science.techs, game.science.policies, game.workshop.upgrades, game.prestige.perks,
    religion.religionUpgrades, bld.buildingsData].flat();
  const jobs = new Set(sources.flatMap(m => (m.unlocks && m.unlocks.jobs) || []));
  const given = new Set(Object.values(closed.acts).flatMap(a => Object.values(a.gives)).filter(g => g.perWorker > 0).map(g => g.job));
  for (const name of jobs) {
    const modifiers = Object.entries(game.village.getJob(name).modifiers || {});
    // a job whose modifiers name no resource has nothing to give
    if (!modifiers.some(([r, v]) => v > 0 && game.resPool.get(r).name === r && closed.res[r])) continue;
    count.empregos++;
    if (!given.has(name)) fail.empregos.push(name);
  }

  // explorers with only hidden races left: a met condition opens, none closes
  const pool = name => game.resPool.get(name), known = data.explore.races;
  for (const r of game.diplomacy.races) r.unlocked = !r.hidden;
  for (const p of data.explore.prices) pool(p.name).maxValue = 1e12;
  const set = (c, on) => {
    if (c.res) pool(c.res).value = on ? c.min : 0;
    if (c.cap) pool(c.cap).maxValue = on ? c.capOver + 1 : 0;
    if (c.act) game.science.get(c.act.split(':')[1]).researched = on;
  };
  for (const c of Object.values(known)) set(c, false);
  if (world.read(game).acts['ex:um'].open) fail.ex.push('abriu sem condicao');
  for (const [name, c] of Object.entries(known)) {
    set(c, true);
    count.ex++;
    const ex = world.read(game).acts['ex:um'];
    if (!ex.open) fail.ex.push(name + ' nao abriu');
    if (!ex.opens.includes('tr:' + name)) fail.ex.push(name + ' fora de opens');
    set(c, false);
  }
  return count;
}

async function one(file) {
  const { game } = await start({ load: path.join(DIR, file) });
  const world = require('./world');
  // test copy only: fill the caches the running game would have
  game.village.updateResourceProduction();
  game.updateResources();
  const saveText = () => { delete game.save; game.save(); game.save = () => {}; return global.LCstorage['com.nuclearunicorn.kittengame.savedata']; };
  const strip = s => { try { const j = JSON.parse(s); if (j.server) delete j.server.saveTimestamp; if (j.time) delete j.time.timestamp; return JSON.stringify(j); } catch (e) { return s; } };

  const before = strip(saveText());
  const W = world.read(game);
  const after = strip(saveText());
  const fail = { producao: [], precos: [], abertos: [], leitura: [], tempo: [], livres: [], trocas: [], destrava: [], estagio: [], zutu: [], grow: [], empregos: [], ex: [], cobertura: [] };
  if (!W) return out(`FAIL ${file}: read devolveu null`);
  if (before !== after) fail.leitura.push('save mudou');

  for (const [name, r] of Object.entries(W.res)) {
    const real = game.getResourcePerTick(name, true);
    if (!real) continue;
    const job = game.village.jobs.find(j => j.name === r.job);
    const got = r.base + (job ? job.value * r.perWorker : 0);
    if (!near(got, real)) fail.producao.push(`${name} ${got} != ${real}`);
  }
  const manual = game.village.jobs.filter(j => require('./data').manualJobs.includes(j.name)).reduce((s, j) => s + j.value, 0);
  if (W.free + manual !== game.village.getDiligentKittens()) fail.livres.push(`${W.free} + ${manual} != ${game.village.getDiligentKittens()}`);
  if (!Object.values(W.acts).some(a => a.kind === 'k' && a.opens.length)) fail.destrava.push('nenhum perk com opens');
  const open = scriptOpen(game);
  for (const a of Object.values(W.acts)) {
    if (['b', 't', 'u', 'p', 'r'].includes(a.kind) && a.open !== !!open({ k: a.kind, n: a.n })) fail.abertos.push(a.id);
    const real = a.open ? buttonPrices(game, a) : null;
    if (!real) continue;
    const same = real.length === a.prices.length && real.every((p, i) => p.name === a.prices[i].name && near(a.prices[i].val, p.val));
    if (!same) fail.precos.push(`${a.id} ${JSON.stringify(a.prices)} != ${JSON.stringify(real.map(p => [p.name, p.val]))}`);
  }
  for (let i = 0; i < 100; i++) world.read(game); // warm-up: the first calls measure the compiler
  const t = process.hrtime.bigint();
  for (let i = 0; i < 100; i++) world.read(game);
  const ms = Number(process.hrtime.bigint() - t) / 1e8;
  if (ms > 3) fail.tempo.push(ms.toFixed(2) + ' ms');

  // against the game's own trade code, many trades at once (disposable test copy)
  const N = 20000;
  for (const a of Object.values(W.acts)) {
    if (a.kind !== 'tr' || !a.open) continue;
    const got = game.diplomacy.tradeImpl(game.diplomacy.get(a.n), N) || {};
    for (const [name, v] of Object.entries(got)) {
      if (v > 0 && !(name in a.makes)) fail.trocas.push(`${a.n}/${name} fora de makes`);
    }
    for (const [name, mean] of Object.entries(a.makes)) {
      const real = (got[name] || 0) / N;
      if (mean < 0 || Math.abs(mean - real) > 0.05 * real + 1e-6) fail.trocas.push(`${a.n}/${name} ${mean.toFixed(3)} != ${real.toFixed(3)}`);
    }
  }
  const count = stages(game, world, fail);
  for (const [name, n] of Object.entries(count)) if (!n) fail.cobertura.push(name + ' sem caso');
  const bad = Object.entries(fail).filter(([, v]) => v.length);
  out(`${bad.length ? 'FAIL' : 'ok  '} ${file}  ${ms.toFixed(2)} ms  ${Object.entries(count).map(c => c.join(' ')).join(', ')}`);
  for (const [k, v] of bad) out(`     ${k} (${v.length}): ${v.slice(0, 4).join(' | ')}`);
  return bad.length;
}

// ticket 06: world.after against a real purchase, on a disposable copy that is reloaded after every item
const KINDS = ['b', 'st', 't', 'u', 'r', 'zu', 'tu'];
const OPENS = ['b', 'st', 't', 'u', 'p', 'x', 'sm', 'sp'];
const KEY = 'com.nuclearunicorn.kittengame.savedata';

// the game's own cycle for caches
function refresh(game) {
  game.village.updateHappines();
  game.updateCaches();
  game.village.updateResourceProduction();
  game.resPool.updateMaxValueAll();
  game.updateCaches();
}

function buy(game, a) {
  const ui = com.nuclearunicorn.game.ui;
  const press = (C, o) => { const c = new C(game); return c.buyItem(c.fetchModel(o), {}).itemBought; };
  const building = n => {
    const meta = game.bld.getBuildingExt(n).meta;
    const C = meta.stages ? classes.ui.btn.StagingBldBtnController : classes.ui.btn.BuildingBtnModernController;
    return press(C, { key: n, name: meta.label || n, building: n });
  };
  const give = prices => { for (const p of prices) { const r = game.resPool.get(p.name); r.value = Math.max(r.value, p.val * 1.000001); } };
  if (a.kind === 'st') {
    const c = new classes.ui.btn.StagingBldBtnController(game);
    c.deltagrade(c.fetchModel({ key: a.n, name: a.n, building: a.n }), 1);
    refresh(game);
    give(a.prices);
    return building(a.n);
  }
  give(a.prices);
  if (a.kind === 'b') return building(a.n);
  const C = { t: ui.TechButtonController, u: ui.UpgradeButtonController, r: ui.ReligionBtnController,
    zu: ui.ZigguratBtnController, tu: classes.ui.TranscendenceBtnController }[a.kind];
  return press(C, { id: a.n });
}

const rates = (game, names) => Object.fromEntries(names.map(n => [n, game.getResourcePerTick(n, true)]));
const predicted = (game, r) => {
  const job = r.job && game.village.getJob(r.job);
  return r.base + (job ? job.value * r.perWorker : 0);
};
const opened = W => new Set([
  ...Object.values(W.acts).filter(a => OPENS.includes(a.kind) && a.open).map(a => a.id),
  ...Object.values(W.res).filter(r => r.job).map(r => 'job:' + r.job)]);

// an item with two signals stays closed with one and opens with both
function signals(game, world, reload, fail) {
  let n = 0;
  // space building: planet and building closed
  reload();
  for (const planet of game.space.planets) { planet.unlocked = false; for (const m of planet.buildings) m.unlocked = false; }
  let W = world.read(game);
  const two = Object.values(W.acts).find(a => a.kind === 'sp' && a.needs.length === 2 && a.needs.every(c => c && c.any)
    && !a.needs[0].any.some(x => a.needs[1].any.includes(x)));
  if (two) {
    n++;
    const [first, second] = two.needs.map(c => c.any[0]);
    const one = world.after(W, game, first);
    if (one.acts[two.id].open) fail.sinais.push(two.id + ' abriu com um sinal');
    if (!world.after(one, game, second).acts[two.id].open) fail.sinais.push(two.id + ' nao abriu com dois');
  }
  // policy with evaluateLocks: one signal from a building, the other condition from a policy
  reload();
  for (const p of game.science.policies) { p.researched = false; p.unlocked = false; p.blocked = false; }
  for (const name of ['factory']) { game.bld.get(name).val = 0; game.bld.get(name).on = 0; }
  W = world.read(game);
  const id = 'p:liberalism';
  if (W.acts[id] && W.acts['b:factory'].opens.includes(id)) {
    n++;
    if (world.after(W, game, 'b:factory').acts[id].open) fail.sinais.push(id + ' abriu so com o sinal');
    game.science.getPolicy('republic').researched = true;
    if (!world.after(world.read(game), game, 'b:factory').acts[id].open) fail.sinais.push(id + ' nao abriu com os dois');
  }
  return n;
}

// read only in the two paths where the game's own methods write: a chain that blocks a policy, a wrong leader
function writes(game, world, reload, fail, snapshot) {
  reload();
  const factory = game.bld.get('factory');
  factory.val = 0;
  factory.on = 0;
  refresh(game);
  // the policy the factory blocks must start open, or nothing is tested
  const policy = game.science.getPolicy('scientificCommunism');
  policy.researched = false;
  policy.blocked = false;
  let before = snapshot(), W = world.read(game);
  if (!W.acts['b:factory'] || !W.acts['u:factoryLogistics']) fail.leitura.push('fabrica sem ato');
  else {
    world.after(world.after(W, game, 'b:factory'), game, 'u:factoryLogistics');
    if (policy.blocked || snapshot() !== before) fail.leitura.push('save mudou na cadeia da fabrica');
  }
  reload();
  const kitten = game.village.sim.kittens.find(k => k.job && k.job !== 'priest');
  if (!kitten) return;
  game.science.getPolicy('theocracy').researched = true;
  kitten.isLeader = true;
  game.village.leader = kitten;
  W = world.read(game);
  before = snapshot();
  const id = Object.keys(W.acts).find(k => W.acts[k].open && W.acts[k].kind === 'b');
  if (id) world.after(W, game, id);
  if (game.village.leader !== kitten || !kitten.isLeader || snapshot() !== before) fail.leitura.push('lider mudou');
}

async function predictOne(file) {
  const { game } = await start({ load: path.join(DIR, file) });
  const world = require('./world'), cap = require('../core/l5cap');
  const saveText = () => { delete game.save; game.save(); game.save = () => {}; return global.LCstorage[KEY]; };
  const strip = s => { try { const j = JSON.parse(s); if (j.server) delete j.server.saveTimestamp; if (j.time) delete j.time.timestamp; return JSON.stringify(j); } catch (e) { return s; } };
  refresh(game);
  const original = saveText();
  const reload = () => {
    global.LCstorage[KEY] = original;

    game.load();
    cap.settleLoad(game);
    refresh(game);
  };
  reload();

  const fail = { leitura: [], sinais: [], erro: [] };
  const before = strip(saveText());
  const W0 = world.read(game);
  for (const a of Object.values(W0.acts)) {
    world.whatIf(game, { effects: a.effects }).rate(Object.keys(W0.res)[0]);
    if (a.open && KINDS.includes(a.kind)) world.after(W0, game, a.id);
  }
  if (strip(saveText()) !== before) fail.leitura.push('save mudou');

  const data = { prod: [], cap: [], abre: [], itens: 0, naoComprou: [] };
  const ids = Object.values(W0.acts).filter(a => a.open && KINDS.includes(a.kind)).map(a => a.id);
  for (const id of ids) {
    reload();
    try {
      const W = world.read(game), a = W.acts[id];
      if (!a || !a.open) continue;
      const names = Object.keys(W.res).filter(n => game.resPool.get(n).calculatePerTick);
      const p0 = rates(game, names), c0 = Object.fromEntries(Object.entries(W.res).map(([n, r]) => [n, r.cap]));
      const W2 = world.after(W, game, id);
      const pred = Object.fromEntries(names.map(n => [n, predicted(game, W2.res[n])]));
      const stock = game.resPool.resources.map(r => r.value);
      if (!buy(game, a)) { data.naoComprou.push(id); continue; }
      game.resPool.resources.forEach((r, i) => { r.value = stock[i]; });
      refresh(game);
      data.itens++;
      const real = world.read(game), p1 = rates(game, names);
      for (const n of names) {
        const moved = !near(p1[n], p0[n]) || Math.abs(pred[n] - p0[n]) > 0.01 * Math.abs(p0[n]) + 1e-9;
        if (moved) data.prod.push({ id, n, ok: Math.abs(pred[n] - p1[n]) <= 0.05 * Math.abs(p1[n]) + 1e-9, txt: `${pred[n].toPrecision(4)} != ${p1[n].toPrecision(4)}` });
      }
      for (const [n, r] of Object.entries(real.res)) {
        const got = W2.res[n].cap;
        if (r.cap === c0[n] && got === c0[n]) continue;
        data.cap.push({ id, n, ok: got === r.cap || near(got, r.cap), txt: `${got.toPrecision(5)} != ${r.cap.toPrecision(5)}` });
      }
      const was = opened(W), is = opened(real), said = opened(W2);
      for (const x of new Set([...is, ...said])) {
        if (x === id || was.has(x)) continue;
        if (is.has(x) !== said.has(x)) data.abre.push(`${id} -> ${x} ${is.has(x) ? 'faltou' : 'sobrou'}`);
      }
    } catch (e) { fail.erro.push(id + ' ' + String(e.stack || e).split('\n').slice(0, 3).join(' ')); }
  }
  data.sinais = signals(game, world, reload, fail);
  writes(game, world, reload, fail, () => strip(saveText()));
  process.stdout.write(JSON.stringify(Object.assign(data, { fail })) + '\n');
  return 0;
}

function predict() {
  const total = { prod: [], cap: [], abre: [], other: [] };
  let items = 0, cases = 0;
  const skipped = [];
  for (const f of saves()) {
    const r = cp.spawnSync(process.execPath, [__filename, 'predict', f], { encoding: 'utf8', timeout: 120000, maxBuffer: 1 << 26 });
    if (r.status !== 0) { total.other.push(`ERRO ${f}: ${(r.stderr || String(r.error)).slice(0, 800)}`); continue; }
    const d = JSON.parse(r.stdout.trim().split('\n').pop());
    items += d.itens;
    cases += d.sinais;
    for (const k of ['prod', 'cap']) total[k].push(...d[k].map(x => Object.assign(x, { f })));
    total.abre.push(...d.abre.map(x => f + ' ' + x));
    skipped.push(...d.naoComprou);
    for (const [k, v] of Object.entries(d.fail)) for (const x of v) total.other.push(`${f} ${k}: ${x}`);
    out(`     ${f}: ${d.itens} itens, prod ${d.prod.filter(x => x.ok).length}/${d.prod.length}, teto ${d.cap.filter(x => x.ok).length}/${d.cap.length}, abre erros ${d.abre.length}`);
  }
  const share = list => list.filter(x => x.ok).length / (list.length || 1);
  // one line per item with errors, with the worst example
  for (const k of ['prod', 'cap']) {
    const by = {};
    for (const x of total[k]) if (!x.ok) (by[x.id] = by[x.id] || []).push(x);
    for (const [id, list] of Object.entries(by).sort((a, b) => b[1].length - a[1].length)) {
      out(`  excecao ${k} ${id} (${list.length}): ${[...new Set(list.map(x => x.n))].join(',')}  ex. ${list[0].n} ${list[0].txt} [${list[0].f}]`);
    }
  }
  for (const x of total.abre.slice(0, 30)) out('  abre ' + x);
  for (const x of total.other.slice(0, 15)) out('  ' + x);
  if (skipped.length) out(`  nao comprados (${skipped.length}): ${[...new Set(skipped)].slice(0, 10).join(' ')}`);
  const ok = share(total.prod) >= 0.95 && share(total.cap) >= 0.95 && !total.abre.length && !total.other.length && cases > 0;
  out(`${ok ? 'PASS' : 'FAIL'} predict: ${saves().length} saves, ${items} itens, producao ${(100 * share(total.prod)).toFixed(1)}% de ${total.prod.length}, ` +
    `teto ${(100 * share(total.cap)).toFixed(1)}% de ${total.cap.length}, abre erros ${total.abre.length}, sinais ${cases} casos, outros ${total.other.length}`);
  process.exit(ok ? 0 : 1);
}

function world() {
  let failed = 0;
  for (const f of saves()) {
    const r = cp.spawnSync(process.execPath, [__filename, 'world', f], { encoding: 'utf8', timeout: 60000 });
    process.stdout.write(r.stdout || '');
    if (r.status !== 0) { failed++; if (r.status !== 1) out(`ERRO ${f}: ${(r.stderr || '').slice(0, 800)}`); }
  }
  out(failed ? `FAIL world: ${failed}/${saves().length} saves` : `PASS world: ${saves().length} saves`);
  process.exit(failed ? 1 : 0);
}

// ---- food (ticket 07): survival against the script's own functions, on disposable test copies
function scriptSurvival() {
  const src = fs.readFileSync(path.join(ROOT, 'kittens-auto.js'), 'utf8').replace(/\r/g, '');
  global.KGA_MANUAL = true;
  new Function(src.replace(/\}\)\(\);\s*$/, 'globalThis.__t = { bind, food, farmers, reserve, houseUnsafe, energySafe };\n})();'))();
  const t = global.__t;
  t.bind();
  return t;
}

async function foodOne(file) {
  const { game } = await start({ load: path.join(DIR, file) });
  const world = require('./world'), survival = require('./survival');
  // test copy only: fill the caches the running game would have
  game.village.updateResourceProduction();
  game.updateResources();
  const t = scriptSurvival();
  const saveText = () => { delete game.save; game.save(); game.save = () => {}; return global.LCstorage['com.nuclearunicorn.kittengame.savedata']; };
  const strip = s => { try { const j = JSON.parse(s); if (j.server) delete j.server.saveTimestamp; if (j.time) delete j.time.timestamp; return JSON.stringify(j); } catch (e) { return s; } };
  const fail = { fazendeiros: [], reserva: [], casas: [], energia: [], faminto: [], leitura: [] };
  const village = game.village, catnip = game.resPool.get('catnip'), k = village.getKittens(), late = k >= 130;
  const count = { casas: 0, energia: 0 }, notes = [];

  const before = strip(saveText());
  let W = world.read(game);
  const verdicts = Object.keys(W.acts).map(id => [id, survival.check(game, W, id)]);
  const got = { farmers: survival.minFarmers(game, W), reserve: survival.reserve(game, W) };
  if (before !== strip(saveText())) fail.leitura.push('save mudou');

  // the same numbers and verdicts as the script
  const numbers = label => {
    const F = t.food(), mk = village.maxKittens, kk = village.getKittens();
    const want = kk ? t.farmers(F, kk, F.cons * Math.max(1, Math.min(mk, kk + 2) / kk)) : 0;
    const res = mk ? Math.min(catnip.maxValue * .95, t.reserve(F, mk)) : 0;
    const f = survival.minFarmers(game, W), r = survival.reserve(game, W);
    if (f !== want) fail.fazendeiros.push(`${label} ${f} != ${want}`);
    if (Math.abs(r - res) > 0.001 * Math.abs(res) + 1e-9) fail.reserva.push(`${label} ${r} != ${res}`);
  };
  const houses = () => Object.values(W.acts).filter(a => a.effects.maxKittens > 0);
  const houseCheck = label => {
    const F = t.food();
    for (const a of houses()) {
      count.casas++;
      const real = t.houseUnsafe(F, { n: a.n }, village.getKittens(), village.maxKittens);
      const mine = survival.check(game, W, a.id).why.includes('food');
      if (mine !== !!real) fail.casas.push(`${label} ${a.id} (+${a.effects.maxKittens}) ${mine} != ${!!real}`);
    }
  };
  const energyCheck = label => {
    const diff = [];
    for (const a of Object.values(W.acts)) {
      if (!['b', 'sp', 'u'].includes(a.kind) || a.done) continue;
      const v = survival.check(game, W, a.id);
      if (v.why.includes('food')) continue;
      count.energia++;
      const real = t.energySafe({ k: a.kind, n: a.n });
      if (v.ok !== real) diff.push(`${a.id} cerebro ${v.ok ? 'libera' : 'veta'}`);
    }
    if (!diff.length) return;
    if (late) fail.energia.push(`${label} ${diff.join(', ')}`);
    else notes.push(`${label} (${diff.length}): ${diff.join(', ')}`);
  };
  numbers('save'); houseCheck('save'); energyCheck('save');

  // disposable copy: no winter power, and the consumers built with their automation still to be researched
  const pool = game.resPool, power = { cons: pool.energyCons, winter: pool.energyWinterProd };
  const autos = ['pumpjack', 'biofuel', 'carbonSequestration'].map(n => game.workshop.get(n));
  const was = autos.map(u => u.researched);
  const built = ['oilWell', 'biolab', 'factory'].map(n => game.bld.get(n)), had = built.map(m => [m.val, m.on]);
  for (const u of autos) u.researched = false;
  for (const m of built) { m.val = m.val || 5; m.on = m.val; }
  pool.energyCons = 0; pool.energyWinterProd = 0;
  W = world.read(game);
  energyCheck('sem energia');
  autos.forEach((u, i) => { u.researched = was[i]; });
  built.forEach((m, i) => { [m.val, m.on] = had[i]; });
  pool.energyCons = power.cons; pool.energyWinterProd = power.winter;

  // disposable copy: nothing of the game's caches or flags may change, with satellites built
  const sat = game.space.getBuilding('sattelite'), sat0 = [sat.val, sat.on];
  sat.val = sat.on = 3;
  const state = () => JSON.stringify([game.globalEffectsCached, game.bld.meta.concat(game.space.meta).map(g => g.meta.map(m => [m.effects, m.totalEffectsCached])),
    game.science.policies.map(p => p.blocked), game.time.queue.queueSources]);
  W = world.read(game);
  const s1 = state();
  for (const id of Object.keys(W.acts)) survival.check(game, W, id);
  if (s1 !== state()) fail.leitura.push('cache ou bloqueio do jogo mudou');
  [sat.val, sat.on] = sat0;

  // disposable copy: the black liquid bonus, which the saves do not have
  const ge = game.getEffect, sorrow = game.resPool.get('sorrow'), s0 = sorrow.value;
  sorrow.value = 20;
  game.getEffect = function (n) { return n === 'blsProductionBonus' ? 0.01 : ge.call(this, n); };
  W = world.read(game);
  numbers('bls'); houseCheck('bls');
  sorrow.value = s0; game.getEffect = ge;

  // disposable copy: starving in autumn
  game.calendar.season = 2; game.calendar.day = 100; catnip.value = 0;   // autumn ending with nothing stored: no time left to rebuild
  W = world.read(game);
  numbers('faminto'); houseCheck('faminto');
  const fed = houses().filter(a => survival.check(game, W, a.id).ok);
  if (fed.length) fail.faminto.push('casas liberadas ' + fed.map(a => a.id).join(', '));
  if (!(survival.minFarmers(game, W) > 0)) fail.faminto.push('minFarmers 0');

  for (const [name, n] of Object.entries(count)) if (!n) fail[name].push('sem caso');
  const bad = Object.entries(fail).filter(([, v]) => v.length);
  const vetoed = verdicts.filter(v => !v[1].ok).length;
  out(`${bad.length ? 'FAIL' : 'ok  '} ${file}  ${k} gatinhos, fazendeiros ${got.farmers}, reserva ${got.reserve.toFixed(0)}, vetos ${vetoed}, casas ${count.casas}, energia ${count.energia}`);
  for (const [key, v] of bad) out(`     ${key} (${v.length}): ${v.slice(0, 4).join(' | ')}`);
  for (const n of notes) out(`     dif energia (menos de 130) ${n}`);
  return bad.length;
}

function food() {
  let failed = 0;
  for (const f of saves()) {
    const r = cp.spawnSync(process.execPath, [__filename, 'food', f], { encoding: 'utf8', timeout: 60000 });
    process.stdout.write(r.stdout || '');
    if (r.status !== 0) { failed++; if (r.status !== 1) out(`ERRO ${f}: ${(r.stderr || '').slice(0, 800)}`); }
  }
  out(failed ? `FAIL food: ${failed}/${saves().length} saves` : `PASS food: ${saves().length} saves`);
  process.exit(failed ? 1 : 0);
}

// time (ticket 08): invented worlds, answers worked out by hand
function time() {
  const brain = require('./brain');
  const res = (base, o) => Object.assign({ stock: 0, cap: Infinity, base, perWorker: 0, job: null }, o);
  const act = (id, o) => [id, Object.assign({ id, kind: id.split(':')[0], n: id.split(':')[1], have: 0, done: false,
    open: true, repeat: false, prices: [], effects: {}, makes: null, gives: {}, needs: [] }, o)];
  const price = (name, val, grow) => ({ name, val, grow: grow || 1 });
  const world = (r, acts, free) => ({ free: free || 0, res: r, acts: Object.fromEntries(acts || []) });
  let failed = 0;
  const check = (name, got, want) => {
    const ok = got === want || Math.abs(got - want) <= 1e-6 * Math.max(1, Math.abs(want));
    if (!ok) { failed++; out(`FAIL time ${name}: ${got}, esperado ${want}`); }
  };
  const ticks = y => y * 4000;

  check('um recurso', ticks(brain.timeTo(world({ aa: res(0.5) }), { aa: 2000 }).years), 4000);
  // 400/(0.01 t) + 800/(0.02 t) = 80000/t workers; 10 kittens: t = 8000
  const two = world({ aa: res(0, { job: 'j', perWorker: 0.01 }), bb: res(0, { job: 'k', perWorker: 0.02 }) }, [], 10);
  const t2 = brain.timeTo(two, { aa: 400, bb: 800 });
  check('dois recursos', ticks(t2.years), 8000);
  check('dois recursos alloc', t2.alloc.j, 5);
  const craft = (id, made) => act(id, { repeat: true, prices: [price('aa', 60)], makes: { [made]: 1 } });
  const shared = world({ aa: res(1, { stock: 100 }), cc: res(0), dd: res(0) }, [craft('x:cc', 'cc'), craft('x:dd', 'dd')]);
  check('insumo uma vez', brain.timeTo(shared, { cc: 1, dd: 1 }).missing.aa, 20);
  const ring = world({ aa: res(0), bb: res(0) }, [
    act('x:aa', { repeat: true, prices: [price('bb', 1)], makes: { aa: 1 } }),
    act('x:bb', { repeat: true, prices: [price('aa', 1)], makes: { bb: 1 } }),
    act('b:ring', { prices: [price('aa', 5)] })]);
  check('circulo', brain.timeTo(ring, { aa: 5 }).years, Infinity);
  check('circulo reach', brain.reach(ring, { act: 'b:ring' }).years, Infinity);

  const low = world({ aa: res(1, { cap: 100 }) }, [act('b:big', { prices: [price('aa', 250)] }),
    act('b:barn', { repeat: true, prices: [price('aa', 50)], effects: { aaMax: 100 } })]);
  const l = brain.reach(low, { act: 'b:big' });
  check('teto baixo', ticks(l.years), 350);
  check('teto baixo path', l.path.join(' ') === 'b:barn b:barn b:big' ? 1 : 0, 1);

  const both = world({ aa: res(1) }, [
    act('t:z', { open: false, prices: [price('aa', 100)], needs: [{ any: ['t:a'] }, { any: ['t:b'] }] }),
    act('t:a', { prices: [price('aa', 300)] }), act('t:b', { prices: [price('aa', 200)] })]);
  check('dois needs', ticks(brain.reach(both, { act: 't:z' }).years), 600);

  const gift = world({ aa: res(1), bb: res(0) }, [act('t:g', { prices: [price('aa', 100)], gives: { bb: { job: 'j', perWorker: 0.01 } } }),
    act('b:want', { prices: [price('bb', 50)] })], 10);
  const gv = brain.reach(gift, { act: 'b:want' });
  check('emprego fechado', ticks(gv.years), 600);
  check('emprego fechado path', gv.path.join(' ') === 't:g b:want' ? 1 : 0, 1);

  // units: max(100, 100 / 0.5) = 200, then max(200, 200) = 200, then max(400, 200) = 400
  const grow = world({ aa: res(1), bb: res(0.5) }, [
    act('b:h', { repeat: true, prices: [price('aa', 100, 2), price('bb', 100)], effects: { kk: 1 } })]);
  check('grow por preco', ticks(brain.reach(grow, { effect: 'kk', value: 3 }).years), 800);

  out(failed ? `FAIL time: ${failed} casos` : 'PASS time');
  process.exit(failed ? 1 : 0);
}

// reach (ticket 08): every .txt save must get to its run's kittens
const GOALS = { g00: 130, r1: 130, r2: 170, r3: 220 };

async function reachOne(file) {
  const { game } = await start({ load: path.join(DIR, file) });
  const world = require('./world'), brain = require('./brain');
  game.village.updateResourceProduction();
  game.updateResources();
  const W = world.lift(game, world.read(game)), goal = { effect: 'maxKittens', value: GOALS[file.split('_')[0]] };
  let r = brain.reach(W, goal);
  const t0 = process.hrtime.bigint();
  for (let i = 0; i < 5; i++) r = brain.reach(W, goal);
  const ms = Number(process.hrtime.bigint() - t0) / 5e6;
  const fails = [];
  if (!(r.years < Infinity) || !r.path.length) fails.push('sem caminho');
  if (file.startsWith('g00_y100')) {
    const res = 'titanium';
    const asks = r.path.findIndex(id => W.acts[id].prices.some(p => p.name === res));
    const brings = r.path.findIndex(id => {
      const a = W.acts[id];
      return (a.makes && a.makes[res] > 0) || id === 'x:ship' || Object.keys(a.effects).some(k => k.startsWith(res + 'PerTick'));
    });
    if (asks >= 0 && W.res[res].stock < W.acts[r.path[asks]].prices.find(p => p.name === res).val &&
      !(brings >= 0 && brings < asks)) fails.push(`titanio: pede ${r.path[asks]} (${asks}), fonte ${brings}`);
    out(`  ${file} path: ${[...new Set(r.path)].join(' ').slice(0, 600)}`);
  }
  out(`${fails.length ? 'FAIL' : 'ok'} ${file}: ${r.years.toFixed(1)} anos, ${r.path.length} passos, limite ${r.limit}, ${ms.toFixed(1)} ms${fails.length ? ' - ' + fails.join('; ') : ''}`);
  out(`MS ${ms}`);
  return fails.length;
}

function reach() {
  const files = saves().filter(f => f.endsWith('.txt'));
  let failed = 0;
  const times = [];
  for (const f of files) {
    const r = cp.spawnSync(process.execPath, [__filename, 'reach', f], { encoding: 'utf8', timeout: 60000 });
    for (const line of (r.stdout || '').split('\n').filter(Boolean)) {
      if (line.startsWith('MS ')) times.push(+line.slice(3)); else out(line);
    }
    if (r.status !== 0) { failed++; if (r.status !== 1) out(`ERRO ${f}: ${(r.stderr || r.error || '').toString().slice(0, 800)}`); }
  }
  const mean = times.reduce((s, x) => s + x, 0) / (times.length || 1);
  if (mean > 10) failed++;
  out(failed ? `FAIL reach: ${failed} falhas, media ${mean.toFixed(1)} ms` : `PASS reach: ${files.length} saves, media ${mean.toFixed(1)} ms`);
  process.exit(failed ? 1 : 0);
}

const [sub, file] = process.argv.slice(2);
const SUBS = { world: [world, one], predict: [predict, predictOne], food: [food, foodOne], time: [time], reach: [reach, reachOne] };
if (!SUBS[sub]) { out('uso: node tools/brain/test.js world|predict|food|time|reach'); process.exit(2); }
if (!file) SUBS[sub][0]();
else SUBS[sub][1](file).then(n => process.exit(n ? 1 : 0), e => { process.stderr.write(String(e.stack || e)); process.exit(2); });
