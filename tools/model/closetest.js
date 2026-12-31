// Ticket 03: the closing of a game (Praise, Transcend, Adore, Transcend) on TEST games.
// node tools/model/closetest.js CASE  -> one JSON line. Each case is one game made from a corpus save with the religion
// upgrades bought (initial condition of the test game; nothing is changed while it is measured).
const fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process');
const { start, ROOT } = require('./node_game');

const SAVE = path.join(ROOT, 'tools/model/corpus/g08_y200.txt');
const KEY = 'com.nuclearunicorn.kittengame.savedata';
const PRICE = .0118;   // epiphany for the first Transcend
const ALL = { praise: true, adore: true, transcend: true };
const CASES = {
  full: {},
  first: { epi: .02 },
  poor: { worship: 3000, faith: 100 },
  noApo: { without: ['apocripha'] },
  noTrans: { without: ['transcendence'] },
  adoreOff: { epi: 3 * PRICE, toggles: { praise: true, adore: false, transcend: true } },
  transOff: { epi: 3 * PRICE, toggles: { praise: true, adore: true, transcend: false } },
  praiseOff: { epi: 3 * PRICE, toggles: { praise: false, adore: true, transcend: true } },
  observe: { observeOnly: true },
  dry: { dry: true },
  reset: { reset: true },
};

(async () => {
  const name = process.argv[2];
  if (name === 'load') {   // the next game of the reset case, in a new process
    const { game } = await start({ load: process.argv[3] });
    process.stdout.write(JSON.stringify({ tt: game.religion.transcendenceTier }) + '\n');
    process.exit(0);
  }
  const c = CASES[name];
  let confirm = null, deaths0 = 0, resets = 0;
  const setup = game => {
    const r = game.religion;
    for (const u of r.religionUpgrades) Object.assign(u, { val: 1, on: 1, unlocked: true });
    for (const u of r.religionUpgrades) if ((c.without || []).includes(u.name)) Object.assign(u, { val: 0, on: 0 });
    game.calculateAllEffects();
    if (!c.reset) for (const f of ['reset', 'resetAutomatic', '_resetInternal']) game[f] = () => { resets++; };
    r.faith = c.worship || 140000; r.faithRatio = c.epi || 0; r.transcendenceTier = 0;
    const faith = game.resPool.get('faith');
    faith.value = c.faith || faith.maxValue * .9;
    confirm = game.ui.confirm; deaths0 = game.deadKittens;
  };
  const g = await start({ load: SAVE, script: path.join(ROOT, 'kittens-auto.js'), setup, settings: { toggles: c.toggles || ALL, tap: 1, observeOnly: !!c.observeOnly } });
  const { game, ka } = g, rel = game.religion;
  const fingerprint = () => require('crypto').createHash('md5').update(JSON.stringify([game.resPool.resources.map(r => r.value),
    rel.religionUpgrades.map(u => u.val), rel.faith, rel.faithRatio, rel.transcendenceTier])).digest('hex');
  const f0 = fingerprint(), pred = ka.closeRun(false), same = fingerprint() === f0;
  const done = c.dry ? null : ka.closeRun(true);
  const near = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a));
  const out = {
    name, pred: pred.steps, steps: done ? done.steps : pred.steps, tt: done ? done.ttAfter : pred.tt,
    epiphany: done ? rel.faithRatio - (c.epi || 0) : 0, same,
    parity: !done || (done.steps.join() === pred.steps.join() && done.ttAfter === pred.tt && near(rel.faithRatio, pred.epiphany) && near(rel.faith, pred.worship)),
    backups: JSON.parse(localStorage.getItem('kgAuto.backup') || '[]').map(b => b.reason),
    confirmBack: game.ui.confirm === confirm, resets, deaths: game.deadKittens - deaths0,
    log: ka.logLines.slice(0, 8),
  };
  if (c.reset) {
    const file = path.join(os.tmpdir(), 'kg_close_' + process.pid + '.txt');
    delete game.save;
    game.challenges.onRunReset();
    for (const ch of game.challenges.challenges) ch.pending = false;
    game._resetInternal();
    fs.writeFileSync(file, global.LCstorage[KEY]);
    out.nextTT = JSON.parse(execFileSync(process.execPath, [__filename, 'load', file], { encoding: 'utf8' })).tt;
    fs.rmSync(file, { force: true });
  }
  process.stdout.write(JSON.stringify(out) + '\n');
  process.exit(0);
})().catch(e => { process.stderr.write(String(e && e.stack || e)); process.exit(1); });
