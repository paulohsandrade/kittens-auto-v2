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
    default: return null;
  }
}

const near = (a, b) => Math.abs(a - b) <= 0.01 * Math.abs(b) + 1e-9;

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
  const fail = { producao: [], precos: [], abertos: [], leitura: [], tempo: [], livres: [], trocas: [], destrava: [] };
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
  const t = process.hrtime.bigint();
  for (let i = 0; i < 100; i++) world.read(game);
  const ms = Number(process.hrtime.bigint() - t) / 1e8;
  if (ms > 3) fail.tempo.push(ms.toFixed(2) + ' ms');

  // against the game's own trade code, many trades at once (disposable test copy)
  const N = 20000;
  for (const a of Object.values(W.acts)) {
    if (a.kind !== 'tr' || !a.open) continue;
    const got = game.diplomacy.tradeImpl(game.diplomacy.get(a.n), N) || {};
    for (const [name, mean] of Object.entries(a.makes)) {
      const real = (got[name] || 0) / N;
      if (mean < 0 || Math.abs(mean - real) > 0.05 * real + 1e-6) fail.trocas.push(`${a.n}/${name} ${mean.toFixed(3)} != ${real.toFixed(3)}`);
    }
  }
  const bad = Object.entries(fail).filter(([, v]) => v.length);
  out(`${bad.length ? 'FAIL' : 'ok  '} ${file}  ${ms.toFixed(2)} ms`);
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
