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

const [sub, file] = process.argv.slice(2);
if (sub !== 'world') { out('uso: node tools/brain/test.js world'); process.exit(2); }
if (!file) world();
else one(file).then(n => process.exit(n ? 1 : 0), e => { process.stderr.write(String(e.stack || e)); process.exit(2); });
