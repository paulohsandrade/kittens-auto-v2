// "Zero probes" test: planejar() must not change the game, the script's memory or consume Math.random.
// Usage: node tools/core/zeroprobe.js   (new game at several ages + tools/harness/saves/local/long-s1/*.txt)
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..');
console.log = console.info = console.warn = () => {};
const say = t => process.stdout.write(t + '\n');
const errors = [];
console.error = (...x) => errors.push(x.map(String).join(' '));

const { boot } = require('./l2'), cap = require('./l5cap');
const { game, load } = boot();
global.KGA_MANUAL = true;
new Function(fs.readFileSync(path.join(ROOT, 'kittens-auto.js'), 'utf8'))();
const ka = global.kgAuto;

// everything that could be touched: the save text plus derived values
function shot() {
  const own = game.save; delete game.save; game.save();
  const save = global.LCstorage['com.nuclearunicorn.kittengame.savedata'].replace(/"timestamp":\d+/, ''); // wall clock
  game.save = own;
  return JSON.stringify([save, cap.capture(game), cap.probe(game), game.gatherClicks, ka.mem, ka.state, ka.settings]);
}

let slowest = 0, checked = 0, failed = 0, actions = 0;
function check(label) {
  const before = shot();
  const random = Math.random; let calls = 0;
  Math.random = () => { calls++; return random(); };
  const plan = ka.planejar();
  const t0 = process.hrtime.bigint();
  ka.snapshot();
  slowest = Math.max(slowest, Number(process.hrtime.bigint() - t0) / 1e6);
  Math.random = random;
  checked++; actions += plan.actions.length;
  if (calls || shot() !== before) { failed++; say('FAIL ' + label + (calls ? ' (Math.random ' + calls + 'x)' : ' (state changed)')); }
}
const prepare = () => { cap.settleLoad(game); game.save = () => {}; };

Math.random = cap.rng(1);
load('-'); prepare();
let done = 0;
for (const age of [0, 200, 2000, 8000, 40000]) {
  for (; done < age; done++) { game.tick(); if (done % 20 === 19) ka.cycle(); }
  check('new game, tick ' + age);
}
const dir = path.join(ROOT, 'tools/harness/saves/local/long-s1');
const saves = fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => /^y.*\.txt$/.test(f)) : [];
for (const file of saves) { load(path.join(dir, file)); prepare(); check(file); }

say((failed || errors.length || !saves.length ? 'FAIL' : 'OK') + ' zeroprobe: ' + checked + ' states (' + saves.length + ' saves), '
  + actions + ' planned actions, ' + failed + ' changed, ' + errors.length + ' script errors, snapshot max ' + slowest.toFixed(1) + ' ms' + (errors[0] ? ': ' + errors[0].slice(0, 300) : ''));
process.exit(failed || errors.length || !saves.length ? 1 : 0);
