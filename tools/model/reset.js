// F3.3: what a reset gives and how long each choice takes to reach a TT target. Model only: no browser or game
// access. Same file in Node and in a Web Worker (after tables.js and model.js). Design: docs/plans/f3.3-reset.md.
(function (g) {
'use strict';
const node = typeof require === 'function';
const M = node ? require('./model.js') : g.KAModel, TB = node ? require('./tables.js') : g.KA_TABLES;
const { religion, I, R, Cr } = M;
const WINDOWS = [20, 22, 24, 26, 30], HORIZON = 3000, CHOOSE = [20, 24, 26], MARGIN = 50;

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

// Cryptotheology is kept by a reset: {name: levels}
function cripto(sim, rel) {
  const out = Object.assign({}, rel.cripto);
  if (sim.c) for (const [n, i] of Object.entries(Cr)) if (sim.c[i] > 0) out[n] = sim.c[i];
  return out;
}
// Holy Genocide after the reset (reader.js hgBonus, hgHousing): every level bought is active then
function hg(sim, rel) {
  const n = sim.c ? sim.c[Cr.holyGenocide] : 0;   // resettest.js passes a bare sim, without counts
  if (!(n > 0)) return { hg: rel.hgReset || rel.hg || 1, mkR: rel.mkRReset || rel.mkR || 1 };
  const mkR = 1 + ldr(-.01 * n, 1);
  return { hg: (1 + .02 * n) / mkR, mkR };
}

// what survives a reset, from the finished game: `prev` = the snapshot's prestigio and religiao (both optional)
function carry(sim, prev) {
  const p = (prev && prev.prestigio) || {}, rel = (prev && prev.religiao) || {};
  const k = Math.round(sim.k), anarchy = !!(prev && prev.anarquia);
  const kk = Math.max(karmaKittensOf(p.karma || 0), sim.karmaK || 0) + (k > 35 ? karmaKittens(k, anarchy) : 0);
  // game.js _resetInternal: anachronomancy keeps the time crystals and the chronophysics research
  const held = (prev && prev.guardado) || { cristais: (((prev && prev.recursos) || {}).timeCrystal || {}).valor || 0, cronofisica: !!(((prev && prev.itens) || {})['t:chronophysics'] || {}).val };
  // perks bought in this game stay; the paragon they cost is gone (prestige.js)
  const perks = [...(p.perks || []), ...(sim.comprados || [])];
  return {
    guardado: perks.includes('anachronomancy') ? held : { cristais: 0, cronofisica: false },
    prestigio:{ paragon: (p.paragon || 0) - (sim.gasto || 0) + paragonGain(k), burnedParagon: p.burnedParagon || 0, karma: karmaOf(kk), perks },
    religiao: Object.assign({ epifania: sim.resetEpiphany(), TT: sim.tt, obeliscos: Math.max(rel.obeliscos || 0, sim.obelisks), ateismo: rel.ateismo || 0, ceuNegro: rel.ceuNegro || 0 }, hg(sim, rel), { cripto: cripto(sim, rel) }), anarquia: anarchy,
  };
}

// the closing of a finished game, before carry(): carry stays the pure reset (resettest.py)
function closeRun(sim) {
  const has = n => sim.c[I['r:' + n]] > 0, tr = has('transcendence');
  const out = religion.closing({ worship: sim.worship, faith: sim.r[R.faith], epiphany: sim.epiphany, tt: sim.tt, praise: true, adore: has('apocripha'), transcend: tr, transcendence: tr });
  for (const step of out.steps) {
    if (step === 'praise') { sim.worship += sim.r[R.faith] * (1 + religion.apocrypha(sim.epiphany)); sim.r[R.faith] = 0; }
    else sim[step]();
  }
  return out;
}

// a new game holding what was carried (no chronosphere or cryochamber: everything else starts from zero)
function afterReset(c, o) {
  const { sim: s, opts } = M.criar(null, o), p = c.prestigio || {}, rel = c.religiao || {};
  let pr = 1, extra = 0;
  for (const n of p.perks || []) { const e = (TB.perks[n] || {}).efeitos || {}; pr += e.paragonRatio || 0; extra += e.priceRatio || 0; }
  const paragon = p.paragon || 0, burned = p.burnedParagon || 0;
  s.paragon = paragon; s.burned = burned; s.prPar = pr; s.dark = false; s.bonusParagon();
  for (const n of p.perks || []) {
    if (I['k:' + n] !== undefined) s.c[I['k:' + n]] = 1;
    s.stand += ((TB.perks[n] || {}).efeitos || {}).standingRatio || 0;
    s.ceu *= n === 'chronomancy' ? 1.1 : n === 'astromancy' ? 2 : 1;
  }
  s.karma = s.karmaRes = p.karma || 0; s.extraRatio = extra;
  s.guardado = c.guardado || { cristais: 0, cronofisica: false };   // carried only: the model has neither item
  s.relGame = true; s.epiphany = rel.epifania || 0; s.tt = rel.TT || 0; s.obelisks = rel.obeliscos || 0; s.atheism = rel.ateismo || 0; s.apo = religion.apocrypha(s.epiphany); s.hg = rel.hg || 1; s.mkR = rel.mkR || 1; s.ceuNegro = rel.ceuNegro || 0;
  for (const [n, v] of Object.entries(rel.cripto || {})) s.c[Cr[n]] = v;
  s.codex = (p.perks || []).includes('codexLeviathanianus');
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

// faith gathered in all: what the TT cost plus the epiphany left
const faithTotal = (tt, epiphany) => { const v = Math.exp(tt) / 10; return .05 * v * (v + 1) + epiphany; };

// years from now until TT >= target. from = {snap} (the game now) or {carried} (a game starting after a reset);
// resetWhen(marks, years) = reset there, at most o.resets times (marks and years are of the current game).
function yearsToTT(from, plan, target, resetWhen, o) {
  o = Object.assign({ window: 24, horizon: HORIZON, rule: 'tt', resets: 1 }, o);
  const build = { window: o.window, dedup: true, release: .5 }, full = waitPlan(plan);
  let game = from.snap ? M.criar(from.snap, build) : afterReset(from.carried, build);
  const first = game.sim, t0 = first.t, log = [];
  let used = 0, resets = resetWhen ? o.resets : 0, marks = {}, prev = from.snap || from.carried;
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
    const E = faithTotal(s.tt, s.epiphany);
    if (s.tt >= target) return { years: used, reached: true, frozen: false, E, log, t0 };
    if (!(reached && wants) || used >= o.horizon) return { years: null, reached: false, frozen: s.k < 130, E, log, t0 };
    resets--; marks = {};
    prev = carry(s, prev);
    game = afterReset(prev, build);
  }
}

// when to reset, once: now, at a purchase, after some years, or never
const CHOICES = {
  now: () => true,
  apocrypha: m => m.apocrypha !== undefined,
  transcendence: m => m.transcendence !== undefined,
  '+50': (m, y) => y >= 50, '+100': (m, y) => y >= 100, '+200': (m, y) => y >= 200, '+300': (m, y) => y >= 300,
  never: null,
};
const median = v => { const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

// "reset now or wait": years to the target of every choice with 3 plan windows; `now` against the best of the others.
// advice: 'reset' | 'wait' | 'same' (difference within the noise) | 'none' (the model does not get there);
// choice = the CHOICES name to follow ('same' waits: a reset has no return)
function decide(runs) {
  const mid = {};
  for (const name in CHOICES) {
    // no answer in 2 or more windows (frozen, or the target never comes) = the choice does not count
    if (runs[name].filter(x => x === null).length < 2) mid[name] = median(runs[name].map(x => x === null ? Infinity : x));
  }
  let wait = null;
  for (const name in mid) if (name !== 'now' && (wait === null || mid[name] < mid[wait])) wait = name;
  const d = wait === null ? [] : runs.now.map((x, i) => x === null || runs[wait][i] === null ? null : x - runs[wait][i]).filter(x => x !== null);
  if (mid.now === undefined || d.length < 2) return { advice: 'none', choice: wait || 'never', runs };
  const D = median(d), R = Math.max(...d) - Math.min(...d);
  const advice = Math.abs(D) > Math.max(MARGIN, R) ? (D < 0 ? 'reset' : 'wait') : 'same';
  return { advice, choice: advice === 'reset' ? 'now' : wait, D, R, years: mid[advice === 'reset' ? 'now' : wait], runs };
}

// the same advice one simulation at a time (the script's worker): step() until it returns a result
function adviceJob(snap, plan, o) {
  o = Object.assign({ target: 5, windows: CHOOSE }, o);
  const todo = [], runs = {};
  for (const name in CHOICES) { runs[name] = []; for (const window of o.windows) todo.push([name, window]); }
  let at = 0;
  return {
    step() {
      const [name, window] = todo[at++];
      runs[name].push(yearsToTT({ snap }, plan, o.target, CHOICES[name], { window }).years);
      return { done: at, total: todo.length, result: at < todo.length ? null : decide(runs) };
    },
  };
}
function advise(snap, plan, o) {
  const job = adviceJob(snap, plan, o);
  for (;;) { const r = job.step(); if (r.result) return r.result; }
}

const Reset = { WINDOWS, HORIZON, CHOOSE, MARGIN, CHOICES, karmaKittens, paragonGain, karmaOf, karmaKittensOf, carry, closeRun, afterReset, waitPlan, tapHook, faithTotal, yearsToTT, adviceJob, advise };
if (typeof module !== 'undefined') module.exports = Reset; else g.KAReset = Reset;
})(this);
