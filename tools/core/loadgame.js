// P0 part 2: load the real game core in plain Node (no browser, no jsdom) and time the real kittens-auto.js cycle().
// Usage: node tools/harness/p0node.js [SAVEFILE] [--cycles N]
const path = require('path'), fs = require('fs');
const KG = process.env.KG_SRC || path.resolve(__dirname, '../../../nuclear-unicorn/kittensgame');
const SAVE = null;
const log = () => {};
// Chainable no-op stub for DOM / jQuery / React
const noop = () => stub;
const fast = process.env.KG_FAST_CORE ? require('./fastcore') : null;   // perf 1a; must hook before game.js loads
if (fast) fast.hook();
const stub = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => '' : k === 'length' ? 0 : stub), apply: () => stub, construct: () => stub, set: () => true });
const store = {};
global.window = global; global.self = global;
global.LCstorage = {};
global.localStorage = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
global.document = stub; global.navigator = { userAgent: 'node', language: 'en' };
global.React = stub; global.ReactDOM = stub;
// jQuery stub, except $.extend: game price code copies arrays with it (science.getPrices etc.)
const extend = (...a) => {
  const deep = a[0] === true; if (typeof a[0] === 'boolean') a.shift();
  const out = a.shift();
  for (const src of a) for (const k in src) {
    const v = src[k];
    out[k] = deep && v && typeof v === 'object' ? extend(true, Array.isArray(v) ? [] : {}, v) : v;
  }
  return out;
};
global.$ = global.jQuery = new Proxy(function () {}, { get: (t, k) => (k === 'extend' ? extend : stub[k]), apply: () => stub, construct: () => stub });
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
if (fast) fast.patch(game);

// --- load save, load the real script, time cycles (tick x20 then cycle, like RUN_JS) ---

module.exports = { game, KG, LCstorage: global.LCstorage, loadSave(file) { global.LCstorage['com.nuclearunicorn.kittengame.savedata'] = fs.readFileSync(file, 'utf8').trim(); game.load(); } };
