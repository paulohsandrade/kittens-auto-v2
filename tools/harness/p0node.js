// P0 part 2: load the real game core in plain Node (no browser, no jsdom) and time the real kittens-auto.js cycle().
// Usage: node tools/harness/p0node.js [SAVEFILE] [--cycles N]
const path = require('path'), fs = require('fs');
const KG = path.resolve(__dirname, '../../../nuclear-unicorn/kittensgame');
const SAVE = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : null;
const CYC = +(process.argv[process.argv.indexOf('--cycles') + 1] || 500);
const log = console.log;
// Chainable no-op stub for DOM / jQuery / React
const noop = () => stub;
const stub = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => '' : k === 'length' ? 0 : stub), apply: () => stub, construct: () => stub, set: () => true });
const store = {};
global.window = global; global.self = global;
global.LCstorage = {};
global.localStorage = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
global.document = stub; global.navigator = { userAgent: 'node', language: 'en' };
global.React = stub; global.ReactDOM = stub;
global.$ = stub; global.jQuery = stub;
global.newrelic = stub;
global.location = { href: 'http://localhost/', search: '', hash: '', host: 'localhost', hostname: 'localhost', protocol: 'http:' };
const createNamespace = require(path.join(KG, 'test/declare.js'));
const ns = { com: {}, classes: {}, mixin: {} };
const dojo = createNamespace(ns);
global.com = ns.com; global.classes = ns.classes; global.mixin = ns.mixin;
global.dojo = { version: { minor: 6 }, declare: dojo.declare, destroy() {}, empty() {}, byId() {}, forEach(a, p) { for (const i in a) p(a[i]); },
  clone(m) { return m instanceof Array ? m.map(e => global.dojo.clone(e)) : Object.assign({}, m); }, hitch(c, m) { return m.bind(c, arguments); },
  connect() {}, publish() {}, subscribe() {}, mixin(o, m) { return Object.assign(o, m); } };
global.dojo = new Proxy(global.dojo, { get: (t, k) => (k in t ? t[k] : stub) });
global.LZString = require(path.join(KG, 'lib/lz-string.js'));
try { require(path.join(KG, 'lib/system.js')); } catch (e) { log('system.js skipped:', e.message); }
const req = f => { try { require(path.join(KG, f)); } catch (e) { log('LOAD FAIL', f, '-', e.message.split('\n')[0]); throw e; } };
req('config'); req('i18n');
global.$I = (key) => '$' + key + '$';
req('core');
['resources', 'calendar', 'buildings', 'village', 'science', 'workshop', 'diplomacy', 'religion', 'achievements', 'settings', 'space', 'prestige', 'time', 'stats', 'challenges', 'void', 'math', 'preview'].forEach(f => req('js/' + f));
req('game');
log('game core loaded; GamePage =', typeof com.nuclearunicorn.game.ui.GamePage);
const game = global.gamePage = global.game = new com.nuclearunicorn.game.ui.GamePage();
try { req('js/ui'); } catch (e) { log('ui.js failed, using stub'); }
game.setUI(classes.ui && classes.ui.UISystem ? new classes.ui.UISystem('gameContainerId') : stub);
game.resetState();
log('resetState OK, year', game.calendar.year);

// --- load save, load the real script, time cycles (tick x20 then cycle, like RUN_JS) ---
const SAVE_KEY = 'com.nuclearunicorn.kittengame.savedata';
(async () => {
  if (SAVE) { LCstorage[SAVE_KEY] = fs.readFileSync(SAVE, 'utf8').trim(); game.load(); }
  log('loaded save, year', game.calendar.year, 'kittens', game.village.sim.getKittens());
  game.save = () => {}; game.msg = () => {}; game.heartbeat = () => {};
  global.KGA_MANUAL = true;
  store['kgAuto.settings.v2'] = JSON.stringify({ enabled: true });
  require(path.resolve(__dirname, '../../kittens-auto.js'));
  await new Promise(r => setTimeout(r, 700));
  if (!global.kgAuto) { log('kgAuto not ready'); process.exit(1); }
  const out = console.log; if (!process.env.P0_VERBOSE) { console.log = () => {}; console.info = () => {}; console.warn = () => {}; }
  const ka = global.kgAuto, now = () => Number(process.hrtime.bigint()) / 1000; // us
  for (let i = 0; i < 40; i++) { for (let k = 0; k < 20; k++) game.tick(); ka.cycle(); } // warm-up (JIT)
  let tickUs = 0, cycUs = 0; const t0 = now();
  for (let i = 0; i < CYC; i++) {
    const a = now(); for (let k = 0; k < 20; k++) game.tick(); const b = now(); ka.cycle(); const c = now();
    tickUs += b - a; cycUs += c - b;
  }
  out(`NODE year=${game.calendar.year} cycles=${CYC} script_us_per_cycle=${(cycUs / CYC).toFixed(0)} game_us_per_20ticks=${(tickUs / CYC).toFixed(0)} (=${(tickUs / CYC / 20).toFixed(0)} us/tick) total_ms=${((now() - t0) / 1000).toFixed(0)}`);
  process.exit(0);
})();
