// F3.3: what a reset gives and how long each choice takes to reach a TT target. Model only: no browser or game
// access. Same file in Node and in a Web Worker (after tables.js and model.js). Design: docs/plans/f3.3-reset.md.
(function (g) {
'use strict';
const node = typeof require === 'function';
const M = node ? require('./model.js') : g.KAModel, TB = node ? require('./tables.js') : g.KA_TABLES;
const { religion, I, R } = M;
const WINDOWS = [20, 22, 24, 26, 30], HORIZON = 3000;

const udr = (v, s) => (Math.sqrt(1 + v / s * 8) - 1) / 2;
function ldr(e, lim) { const a = Math.abs(e), m = .75 * lim; if (a <= m) return e; const d = a - m, q = .25 * lim; const r = m + (1 - q / (d + q)) * q; return e < 0 ? -r : r; }

// game.js _getKarmaKittens / getResetPrestige
function karmaKittens(kittens, anarchy) {
  const k = anarchy ? kittens * 2 : kittens;
  let out = 0;
  for (const [from, n] of [[35, 1], [60, 3], [100, 4], [150, 5], [300, 10], [750, 15]]) if (k > from) out += (k - from) * n;
  return out;
}
const paragonGain = kittens => kittens > 70 ? kittens - 70 : 0;
const karmaOf = kk => udr(kk, 5);                          // the karma resource
const karmaKittensOf = karma => 5 * karma * (karma + 1) / 2;   // and back: the snapshot only has the resource

// what survives a reset, from the finished game: `prev` = the snapshot's prestigio and religiao (both optional)
function carry(sim, prev) {
  const p = (prev && prev.prestigio) || {}, rel = (prev && prev.religiao) || {};
  const k = Math.round(sim.k), anarchy = !!(prev && prev.anarquia);
  const kk = karmaKittensOf(p.karma || 0) + (k > 35 ? karmaKittens(k, anarchy) : 0);
  return {
    prestigio: { paragon: (p.paragon || 0) + paragonGain(k), burnedParagon: p.burnedParagon || 0, karma: karmaOf(kk), perks: p.perks || [] },
    religiao: { epifania: sim.resetEpiphany(), TT: sim.tt, obeliscos: rel.obeliscos || 0, ateismo: rel.ateismo || 0 }, anarquia: anarchy,
  };
}

// a new game holding what was carried (no chronosphere or cryochamber: everything else starts from zero)
function afterReset(c, o) {
  const { sim: s, opts } = M.criar(null, o), p = c.prestigio || {}, rel = c.religiao || {};
  let pr = 1, extra = 0;
  for (const n of p.perks || []) { const e = (TB.perks[n] || {}).efeitos || {}; pr += e.paragonRatio || 0; extra += e.priceRatio || 0; }
  const paragon = p.paragon || 0, burned = p.burnedParagon || 0;
  s.P = ldr(paragon * .01 * pr, 2 * pr) + ldr(burned * .01 * pr, pr);
  s.S = paragon / 1000 * pr + burned / 2000 * pr;
  s.karma = s.karmaRes = p.karma || 0; s.extraRatio = extra;
  s.relGame = true; s.epiphany = rel.epifania || 0; s.tt = rel.TT || 0; s.obelisks = rel.obeliscos || 0; s.atheism = rel.ateismo || 0; s.apo = religion.apocrypha(s.epiphany);
  return { sim: s, opts };
}

// the plan of the script, with what waiting for TT needs: Apocrypha and Transcendence first, more faith and gold
// storage at the end. Only for this forecast: the script's PLAN is not changed
function waitPlan(plan) {
  const base = typeof plan === 'string' ? M.parsePlan(plan) : plan, more = [];
  for (let n = 0; n < 25; n++) more.push([I['b:temple'], 1], [I['b:mint'], 1], [I['b:harbor'], 1], [I['b:warehouse'], 1]);
  return [[I['r:apocripha'], 1], [I['r:transcendence'], 1], ...base, ...more];
}

// Transcend and Adore on the simulation. Transcend as the script does (transcendNow). Adore by `rule`:
// 'script' = the script's own (adoreNow: only if the solar bonus comes back within a year);
// 'tt' = whenever it pays the next TT (the owner clicks it: with 'script' the TT never moves in the forecast).
// At most 1 per year in both.
function tapHook(rule) {
  let last = null;
  return s => {
    const tr = s.c[I['r:transcendence']] > 0;
    if (tr) {
      const price = religion.transcendPrice(s.tt);
      if (s.epiphany > price && (s.k >= 130 || s.epiphany >= 1.5 * price)) s.transcend();
    }
    if (!(s.c[I['r:apocripha']] > 0 && s.c[I['r:solarRevolution']] > 0) || !(s.worship > 1)) return;
    const year = s.t / 4000;
    if (last && year - last.year < 1) return;
    const x = { worship: s.worship, tt: tr ? s.tt : 0, obelisks: s.obelisks, atheism: s.atheism };
    const gain = religion.adoreGain(x.worship, x.tt);
    if (rule === 'tt') {
      if (tr && s.epiphany + gain > religion.transcendPrice(s.tt) * (s.k >= 130 ? 1 : 1.5)) { last = { year, solar: 0 }; s.adore(); }
      return;
    }
    const apo = s.apo, apoNew = religion.apocrypha(s.epiphany + gain);
    const stock = s.r[R.faith], yearly = Math.max(0, s.rate[R.faith]) * 4000, worship = (stock + yearly) * (1 + apoNew);
    const before = Math.max(religion.solar(x), last ? last.solar : 0);
    if (!(religion.solar({ worship, tt: x.tt, obelisks: x.obelisks, atheism: x.atheism }) >= .9 * before)) return;
    if (!(.01 * x.worship + (apoNew - apo) * (stock + 5 * yearly) - (1 + apoNew) * yearly * .1 * before / (1 + before) > 0)) return;
    last = { year, solar: before };
    s.adore();
  };
}

// one game until `done`, at most until tick tmax. avancar stops after 60000 steps, so it is called again
function play(game, plan, tmax, done, rule) {
  const s = game.sim, q = plan.map(([item, n]) => ({ item, n })), hook = tapHook(rule);
  const o = Object.assign({}, game.opts, { tmax, hook });
  for (;;) {
    const t = s.t, res = M.avancar(s, { q, head: 0 }, o, done);
    if (res.reached) return true;
    if (s.t >= tmax || !(s.t > t)) return false;
  }
}

// years from now until TT >= target. from = {snap} (the game now) or {carried} (a game starting after a reset);
// resetWhen(marks, years) = reset there, once; the second game never resets.
function yearsToTT(from, plan, target, resetWhen, o) {
  o = Object.assign({ window: 24, horizon: HORIZON, rule: 'tt' }, o);
  const build = { window: o.window, dedup: true, release: .5 }, full = waitPlan(plan);
  let game = from.snap ? M.criar(from.snap, build) : afterReset(from.carried, build);
  const first = game.sim, t0 = first.t, marks = {}, log = [];
  let used = 0, resets = resetWhen ? 1 : 0;
  for (;;) {
    const s = game.sim, start = s.t, end = start + (o.horizon - used) * 4000;
    let wants = false;
    const done = sim => {
      const y = (sim.t - start) / 4000;
      if (marks.k130 === undefined && sim.k >= 130) marks.k130 = y;
      if (marks.apocrypha === undefined && sim.c[I['r:apocripha']] > 0) marks.apocrypha = y;
      if (marks.transcendence === undefined && sim.c[I['r:transcendence']] > 0) marks.transcendence = y;
      if (sim.tt >= target) return true;
      return resets > 0 && (wants = resetWhen(marks, y));
    };
    const reached = play(game, from.snap && s === first ? M.adaptar(s, full) : full, end, done, o.rule);
    used += (s.t - start) / 4000;
    log.push({ years: (s.t - start) / 4000, k: Math.floor(s.k), tt: s.tt });
    if (s.tt >= target) return { years: used, reached: true, frozen: false, log, t0 };
    if (!(reached && wants) || used >= o.horizon) return { years: null, reached: false, frozen: s.k < 130, log, t0 };
    resets--;
    game = afterReset(carry(s, from.snap || from.carried), build);
  }
}

const Reset = { WINDOWS, HORIZON, karmaKittens, paragonGain, karmaOf, karmaKittensOf, carry, afterReset, waitPlan, tapHook, yearsToTT };
if (typeof module !== 'undefined') module.exports = Reset; else g.KAReset = Reset;
})(this);
