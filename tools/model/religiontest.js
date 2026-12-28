// F3.1: religion of the model vs the game's own functions. READ ONLY: every game function runs on stand-ins
// (Object.create) holding their own Worship/epiphany/TT; the real game state is compared before and after.
//   node tools/model/religiontest.js            grid of made-up values (Worship, TT, obelisks, Atheism, upgrade levels)
//   node tools/model/religiontest.js SAVE       faith limit and solar bonus of one corpus save
const { start } = require('./node_game');
const M = require('./model'), { lerSnapshot } = require('./reader');
const save = process.argv[2], X = M.religion, LIMIT = .5;
const id = k => { if (M.I[k] === undefined) throw new Error('unknown item ' + k); return M.I[k]; };
const out = {};   // check -> {n, worst %, at}
const cmp = (name, model, real, at) => {
  const e = real === model ? 0 : Math.abs(model - real) / Math.max(1e-12, Math.abs(real)) * 100, o = out[name] = out[name] || { n: 0, worst: 0, at: '' };
  o.n++; if (!(e <= o.worst)) { o.worst = Number.isFinite(e) ? e : Infinity; o.at = at; }
};
const finish = extra => {
  const worst = Math.max(...Object.values(out).map(o => o.worst)), ok = worst <= LIMIT && !extra.changed;
  process.stdout.write(JSON.stringify(Object.assign({ ok, worst, checks: out }, extra)) + '\n', () => process.exit(ok ? 0 : 1));
};
const frozen = g => JSON.stringify([g.religion.faith, g.religion.faithRatio, g.religion.transcendenceTier, g.religion.tcratio, g.resPool.resources.map(r => [r.name, r.value, r.maxValue]),
  g.religion.religionUpgrades.map(u => [u.val, u.on]), g.religion.transcendenceUpgrades.map(u => [u.val, u.on, u.effects]), g.challenges.challenges.map(c => [c.on, c.researched, c.effects]), g.bld.buildingsData.map(b => [b.val, b.on, b.effects])]);

// a game that exists only for the formulas: x = {worship, epiphany, tt, obelisks, atheism, ru: {name: level}, karma}
function standIn(game, x) {
  const g = Object.create(game), rel = Object.create(game.religion), ch = Object.create(game.challenges), pool = Object.create(game.resPool);
  Object.assign(rel, { game: g, faith: x.worship || 0, faithRatio: x.epiphany || 0, transcendenceTier: x.tt || 0, tcratio: 0 });
  rel.getRU = n => ({ name: n, on: (x.ru || {})[n] || 0, val: (x.ru || {})[n] || 0 });
  rel.getTU = n => Object.assign(Object.create(game.religion.getTU(n)), { on: 0, val: 0 });
  const res = { faith: { name: 'faith', value: x.fe || 0 }, karma: { name: 'karma', value: x.karma || 0 } };
  pool.get = n => res[n] || { name: n, value: 0 };
  ch.getChallenge = n => ({ name: n, researched: n === 'atheism' && x.atheism > 0, on: n === 'atheism' ? x.atheism || 0 : 0, active: false });
  ch.isActive = () => false;
  const effect = name => {
    if (name === 'solarRevolutionLimit') { const self = { effects: {} }; game.religion.getTU('blackObelisk').calculateEffects(self, g); return self.effects[name] * (x.obelisks || 0); }
    if (name === 'faithSolarRevolutionBoost') {
      const real = game.challenges.getChallenge('atheism'), self = { effects: {}, stackOptions: real.stackOptions, on: x.atheism || 0 };
      real.calculateEffects(self, g); return game.challenges.meta[0].provider.getEffect(self, name);
    }
    throw new Error('effect not expected: ' + name);
  };
  const undo = { addEvent() {} };
  Object.assign(g, { religion: rel, challenges: ch, resPool: pool, getEffect: effect, calculateAllEffects() {}, msg() {}, registerUndoChange: () => undo, getFeatureFlag: () => false,
    ui: { confirm: (a, b, yes) => yes() }, opts: { noConfirm: true }, time: { queue: { unlockQueueSource() {} } },
    science: { get: () => ({ researched: true }) } });
  return g;
}
function model(x) {
  const { sim: s, opts } = M.criar(null); s.relGame = true;
  Object.assign(s, { worship: x.worship || 0, epiphany: x.epiphany || 0, tt: x.tt || 0, obelisks: x.obelisks || 0, atheism: x.atheism || 0, karmaRes: x.karma || 0 });
  s.apo = X.apocrypha(s.epiphany);
  for (const n in x.ru || {}) s.c[id('r:' + n)] = x.ru[n];
  return { s, opts };
}
const WORSHIP = [.01, 1, 750, 1e4, 1e5, 1e6, 3e7, 1e9, 1e12, 1e16], TTS = [0, 1, 2, 5, 10, 18, 25, 40], EPI = [0, 1e-4, .01, .3, 4, 100, 1e5, 1e12];
function grid(game) {
  for (const worship of WORSHIP) for (const tt of TTS) for (const obelisks of [0, 1, 7, 30]) for (const atheism of [0, 1, 3, 50]) {
    const x = { worship, tt, obelisks, atheism, ru: { solarRevolution: 1 } }, { s } = model(x);
    cmp('solar bonus', X.solar(s), standIn(game, x).religion.getSolarRevolutionRatio(), JSON.stringify(x));
  }
  for (const epiphany of EPI) {
    const x = { epiphany, fe: 1000 }, g = standIn(game, x), { s } = model(x);
    cmp('apocrypha bonus', s.apo, g.religion.getApocryphaBonus(), 'epiphany ' + epiphany);
    g.religion.praise(); cmp('worship praised', 1000 * (1 + s.apo), g.religion.faith, 'epiphany ' + epiphany);
  }
  for (const worship of WORSHIP) for (const tt of TTS) for (const epiphany of EPI) for (const transcendence of [0, 1]) {
    const x = { worship, tt, epiphany, ru: { apocripha: 1, transcendence } }, at = JSON.stringify(x);
    let g = standIn(game, x), m = model(x).s;
    cmp('epiphany after a reset', m.resetEpiphany(), g.religion.faithRatio + g.religion.getApocryphaResetBonus(1), at);
    g.religion.resetFaith(1.01, true); m.adore();   // the Adore button (religion.js:3157)
    cmp('epiphany after Adore', m.epiphany, g.religion.faithRatio, at); cmp('worship after Adore', m.worship, g.religion.faith, at);
    g = standIn(game, x); m = model(x).s;
    if (transcendence) cmp('Transcend price', X.transcendPrice(tt), g.religion._getTranscendNextPrice(), at);
    g.religion.transcend(); m.transcend();
    cmp('TT after Transcend', m.tt, g.religion.transcendenceTier, at); cmp('epiphany after Transcend', m.epiphany, g.religion.faithRatio, at);
  }
  // temple and chapel: what 10 of each add in the model vs the game's own calculateEffects
  const meta = n => game.bld.buildingsData.find(b => b.name === n), LV = [0, 1, 2, 9];
  for (const sunAltar of LV) for (const goldenSpire of LV) for (const basilica of LV) for (const stainedGlass of LV) for (const templars of LV) for (const scholasticism of [0, 3]) for (const frescoes of [0, 2]) {
    const x = { karma: 12, ru: { sunAltar, goldenSpire, basilica, stainedGlass, templars, scholasticism, frescoes } }, g = standIn(game, x), at = JSON.stringify(x.ru);
    const T = {}, C = {}; meta('temple').calculateEffects(T, g); meta('chapel').calculateEffects(C, g);
    const read = n => { const { s, opts } = model(x); s.c[id('b:temple')] = n; s.c[id('b:chapel')] = n; s.derive(opts); return { faith: s.cap[M.R.faith], manpower: s.cap[M.R.manpower], science: s.cap[M.R.science], cult: s.cap[M.R.culture], bcul: s.bcul, hap: s.hap * 100 }; };
    const a = read(0), b = read(10), d = k => b[k] - a[k], real = k => 10 * ((T.effects[k] || 0) + (C.effects[k] || 0));
    cmp('faith limit', d('faith'), real('faithMax'), at); cmp('culture limit', d('cult'), real('cultureMax'), at); cmp('science limit', d('science'), real('scienceMax'), at);
    cmp('manpower limit', d('manpower'), real('manpowerMax'), at); cmp('culture per tick', d('bcul'), real('culturePerTickBase'), at); cmp('happiness', d('hap'), real('happiness'), at);
  }
}
(async () => {
  const { game } = await start({ seed: 1, load: save || '' }), before = frozen(game);
  if (!save) grid(game);
  else {
    const snap = lerSnapshot(game), { sim } = M.criar(snap, { calibrar: false });
    cmp('faith limit in the save', sim.cap[M.R.faith], snap.recursos.faith.maximo, save);
    cmp('solar bonus in the save', sim.h(id('r:solarRevolution')) ? X.solar(sim) : 0, game.religion.getSolarRevolutionRatio(), save);
  }
  finish({ save, solar: !!save && game.religion.getSolarRevolutionRatio() > 0, changed: frozen(game) !== before });
})().catch(e => { process.stderr.write(e.stack + '\n'); process.exit(1); });
