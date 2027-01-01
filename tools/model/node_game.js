// A game on the Node core, set up as tools/core/corerun.js does it (optionally with a follower script).
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..');
async function start({ seed = 1, load = '', script = null, setup = null, settings = null } = {}) {
  console.log = console.info = console.warn = console.error = () => {};
  process.env.KG_FAST_CORE = '1';
  const { boot } = require('../core/l2'), cap = require('../core/l5cap');
  const { game, load: ld } = boot();
  Math.random = cap.rng(seed);
  ld(load || '-'); cap.settleLoad(game); cap.installDom(game); game.isEldermass = () => false; game.checkEldermass(); game.save = () => {};
  if (setup) setup(game);   // initial condition of a TEST game only (never a measurement)
  let ka = null;
  if (script) {
    global.KGA_MANUAL = true;
    localStorage.setItem('kgAuto.settings.v2', JSON.stringify(Object.assign({ enabled: true }, settings)));
    new Function(fs.readFileSync(script, 'utf8'))();
    if (load && fs.existsSync(load + '.ls')) localStorage.setItem('kgAuto.progress', fs.readFileSync(load + '.ls', 'utf8'));
    for (let i = 0; i < 100 && !global.kgAuto; i++) await new Promise(r => setTimeout(r, 50));
    ka = global.kgAuto;
    if (!ka) throw new Error('kgAuto not ready');
  }
  const integ = require('../core/integrate').createIntegrator(game);
  let ticks = 0;
  // run until the calendar reaches `year`; idle(i) true = the "player" does nothing in that cycle
  const runTo = (year, idle) => { while (game.calendar.year < year) { integ.run(20); ticks += 20; if (ka && !(idle && idle(ticks))) ka.cycle(); } };
  const saveText = file => { delete game.save; game.save(); fs.writeFileSync(file, global.LCstorage['com.nuclearunicorn.kittengame.savedata']); game.save = () => {}; const p = localStorage.getItem('kgAuto.progress'); if (p) fs.writeFileSync(file + '.ls', p); };
  const step = () => { integ.run(20); ticks += 20; ka.cycle(); };   // one script cycle
  return { game, ka, runTo, step, saveText };
}
module.exports = { start, ROOT };
