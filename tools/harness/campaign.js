// Campaign scoreboard (BACKLOG item 1): chains several games on the JS model, reset after reset.
// Model only (tools/model/): no browser, no game state is touched. Deterministic.
// Usage: node tools/harness/campaign.js [--resets 5] [--reset-kittens 130] [--perk-years 600] [--horizon 3000]
//        [--window 24] [--rule tt|script] [--plan FILE] [--perks a,b] [--no-tt-plan]
//        [--no-buy]   (no Metaphysics schedule and no paragon burn)
//        [--plans DIR] one buy order per game (BACKLOG 10c.C): DIR/gN.plan is the order of game N from 130 kittens
//        on (runplan.js), DIR/gN-whole.plan its whole order (runplan.js --from-start). Games after the last file
//        reuse it; a game without one follows --plan. With --plans the default targets are 130,170,220,320.
//        [--job-prices] EXPERIMENT (BACKLOG item 12), off by default: before each game the resource prices are measured
//        on it (prices.js offline, --price-years) and jobs move towards the dearest, at most --job-move of them.
//        [--until-perk KEY] stops after the game in which this perk was bought (finish line); fails if --resets ends first
//        [--moon-at K] the Moon route is pushed at K kittens, never above the game's target. Default: the target
//        (ticket 12: pushed earlier, the model's strict order stalls at K kittens).
//        [--moon-from N] the Moon route is pushed only from game N on. Default 2
//        [--no-moon] never pushes it; Moon items inside a --plans file are still bought
//        [--carry-out FILE] saves the bonuses carried out of the last game (runplan.js --carry)
// A game ends (reset) with --reset-kittens kittens AND every Metaphysics perk due by this game bought (end-only perks
// excepted), or --perk-years after reaching the kittens (marked "PERK<"). nota = M.runScore (years, TT gained counts).
// --horizon = ceiling in years for one game.
'use strict';
const fs = require('fs'), path = require('path');
const M = require('../model/model.js'), P = require('../model/planner.js'), X = require('../model/reset.js'), TB = require('../model/tables.js');
const PR = require('../model/prices.js');

// reset-kittens: target of each game, the last one repeats. DECISIONS 2026-12-30: 130,170,220,320, which needs one
// order per game (--plans); with the single order game 2 stalls at 137 kittens (BACKLOG 10c.1), so without it: 130.
const a = { resets: 5, 'reset-kittens': '', plans: '', 'carry-out': '', 'perk-years': 600, horizon: 3000, window: 24, rule: 'tt', perks: '', 'no-tt-plan': false, 'no-buy': false,
  'no-moon': false, 'moon-from': 2, 'moon-at': 9999, 'job-prices': false, 'price-years': 400, 'job-move': .2, 'until-perk': '',
  plan: path.join(__dirname, '../../docs/prototipo-plano-rapido/fase2/champion.plan') };
for (let i = 2; require.main === module && i < process.argv.length; i++) {
  const k = process.argv[i].replace(/^--/, '');
  if (!(k in a)) throw new Error('unknown argument ' + process.argv[i]);
  if (typeof a[k] === 'boolean') a[k] = true;
  else a[k] = typeof a[k] === 'number' ? Number(process.argv[++i]) : process.argv[++i];
}

if (!a['reset-kittens']) a['reset-kittens'] = a.plans ? '130,170,220,320' : '130';
const targets = String(a['reset-kittens']).split(',').map(Number);
if (!targets.every(k => k > 0)) throw new Error('bad --reset-kittens ' + a['reset-kittens']);

const base = M.parsePlan(fs.readFileSync(a.plan, 'utf8'));
const perks = a.perks.split(',').filter(Boolean).map(p => {
  const i = M.I['k:' + p];
  if (i === undefined) throw new Error('unknown perk ' + p);
  return [i, 1];
});
if (a['until-perk'] && M.I['k:' + a['until-perk']] === undefined) throw new Error('unknown perk ' + a['until-perk']);
// waitPlan: Apocrypha and Transcendence first, more faith and gold storage at the end (no TT without them)
const plan = [...perks, ...(a['no-tt-plan'] ? base : X.waitPlan(base))];

// Metaphysics purchase order (DECISIONS 2026-12-30): game number, minimum kittens, or only at the end of the game.
// What is not affordable stays pending; at the end of a game every pending perk that fits is bought.
const SCHEDULE = [
  { run: 2, perk: 'engeneering' }, { run: 2, perk: 'diplomacy' }, { run: 2, perk: 'goldenRatio', k: 155 },
  { run: 3, perk: 'divineProportion', k: 200 },
  { run: 4, perk: 'chronomancy' }, { run: 4, perk: 'astromancy' },
  { run: 5, perk: 'vitruvianFeline', end: true },
  { run: 6, perk: 'renaissance', end: true },
];
// Route to the Metaphysics research (BACKLOG 10b.2): the game only sells perks after it is researched in that game.
// Pushed once, at --moon-at kittens (at the start it stalls the game at 77 kittens).
const MOON = M.parsePlan('b:oilWell 10;b:magneto 15;b:calciner 8;u:miningDrill;b:temple 10;b:mint 6;t:biology;b:temple 15;b:observatory 25;b:biolab 15;t:electronics;t:rocketry;t:nuclearFission;t:sattelites;b:oilWell 24;sm:orbitalLaunch;sm:moonMission;u:orbitalGeodesy;b:reactor 2;sp:moonOutpost;t:metaphysics');
const MP = M.I['t:metaphysics'];
// HOUSING_AT: a game with a bigger target can have the rest of its order replaced there (cfg.swap). HOUSING is no
// longer added by the campaign (10c.C); runplan.js still builds its starting orders from it.
const HOUSING = M.parsePlan('b:logHouse 100;b:mansion 100;b:hut 40;b:warehouse 60;b:barn 30;b:harbor 60'), HOUSING_AT = 130;
const BURN_AT = 4;   // end of this game: the paragon left over is burned (game.js doDiscardParagon, 1:1)
const item = p => { const i = M.I['k:' + p]; if (i === undefined) throw new Error('unknown perk ' + p); return i; };

// One game of the campaign, from the bonuses carried into it. cfg (runplan.js): target, horizon (years),
// stopAtTarget (end when the kittens are there), swap(sim, rest) -> the order from HOUSING_AT kittens on,
// whole(sim, list) -> the order of the whole game (no swap). Perk schedule, Moon route and burn apply to any order.
// a game from the carried bonuses. A fresh game has no space fields (only a loaded save sets them); without them the
// first mission crashes
function fresh(carried, extra) {
  const game = X.afterReset(carried, Object.assign({ window: a.window, dedup: true, release: .5 }, extra)), s = game.sim;
  s.spBase = new Int32Array(M.IT.length);
  s.spFx = M.IT.map(x => /^s[mp]:/.test(x.key) && TB.fx[x.key] || null);
  s.cicloLua = 1;
  return game;
}

// resources a job brings (the ones repricar in model.js compares)
const JOB_RES = ['wood', 'minerals', 'science', 'manpower', 'coal', 'faith'];
function jobPrices(carried, order) {
  return PR.offline(o => fresh(carried, o), order, { window: a.window, ticks: a['price-years'] * 4000, resources: JOB_RES.map(n => M.R[n]) }).value;
}

function play(n, carried, cfg = {}) {
  const game = fresh(carried), s = game.sim;
  const begin = { tt: s.tt, epiphany: s.epiphany };
  const start = s.t, end = start + (cfg.horizon || a.horizon) * 4000, q = plan.map(([item, count]) => ({ item, n: count }));
  const o = Object.assign({}, game.opts, { tmax: end, hook: X.tapHook(a.rule) });
  if (cfg.jobPrices) Object.assign(o, { jobPrices: cfg.jobPrices, jobMove: a['job-move'] });
  let at = null;   // year of this game when it reached the kittens
  const owned = (carried.prestigio || {}).perks || [];
  const pending = a['no-buy'] ? [] : SCHEDULE.filter(e => e.run <= n && !owned.includes(e.perk));
  const queued = new Set();
  const can = (sim, i) => !sim.c[i] && sim.open(i) && sim.feasible(i);
  const due = sim => pending.filter(e => !e.end && !queued.has(e.perk) && sim.k >= (e.k || 0) && can(sim, item(e.perk)));
  const moon = n >= a['moon-from'] && !a['no-buy'] && !a['no-moon'] && !cfg.stopAtTarget;   // runplan.js: no route (ticket 13)
  const target = cfg.target || targets[Math.min(n, targets.length) - 1];
  const moonAt = Math.min(a['moon-at'], target);
  const missing = sim => pending.filter(e => !e.end && !sim.c[item(e.perk)]).map(e => e.perk);
  let pause = false, pushed = false, mpAt = null, housed = !!cfg.whole || !cfg.swap || target <= HOUSING_AT;
  if (cfg.whole) q.splice(0, q.length, ...cfg.whole(s, q.map(e => [e.item, e.n])).map(([item, n]) => ({ item, n })));
  const goal = sim => {
    if (due(sim).length) return (pause = true);
    if (!housed && sim.k >= HOUSING_AT) return (pause = true);
    if (moon && !pushed && sim.k >= moonAt) return (pause = true);
    if (mpAt === null && sim.c[MP]) mpAt = (sim.t - start) / 4000;
    if (sim.k < target) return false;
    const y = (sim.t - start) / 4000;
    if (at === null) at = y;
    if (cfg.stopAtTarget) return true;
    return !missing(sim).length || y - at >= a['perk-years'];
  };
  let reached = false;
  for (;;) {   // avancar stops after 60000 steps, so it is called again
    const t = s.t;
    pause = false;
    reached = M.avancar(s, { q, head: 0 }, o, goal).reached;
    if (pause) {   // a perk became due: it goes to the front of the plan and the model buys it
      if (!housed && s.k >= HOUSING_AT) {   // the rest of the order is replaced; perks already waiting stay in front
        housed = true;
        const rest = q.filter(e => e.n > 0), perk = e => typeof e.item === 'number' && M.IT[e.item].key[0] === 'k';
        const next = cfg.swap(s, rest.filter(e => !perk(e)).map(e => [e.item, e.n]));
        q.length = 0;
        q.push(...rest.filter(perk), ...next.map(([item, n]) => ({ item, n })));
        pushed = false;   // the replaced order may not carry the Moon route
      }
      if (moon && !pushed && s.k >= moonAt) {
        pushed = true;
        // even if the order has the Metaphysics research further back: there it comes too late
        if (!s.c[MP]) q.unshift(...MOON.map(([item, n]) => ({ item, n })));
      }
      const list = due(s);
      for (const e of list) queued.add(e.perk);
      q.unshift(...list.map(e => ({ item: item(e.perk), n: 1 })));
      reached = false;
      continue;
    }
    if (reached || s.t >= end || !(s.t > t)) break;
  }
  const late = missing(s);
  for (const e of pending.filter(e => e.end)) {   // end of the game: the end-only perks that fit
    const i = item(e.perk);
    if (can(s, i)) { s.c[i]++; s.comprouPerk(i); }
  }
  return { s, q, begin, start, end, at, mpAt, moon, target, reached, late };
}

// why a game stalled: housing, food, and what the order still wants
function diag(s, q) {
    const out = [], want = new Map();
    for (const e of q) if (typeof e.item === 'number') want.set(e.item, (want.get(e.item) || 0) + e.n);
    const info = i => `${M.IT[i].key} ${s.c[i]}/${want.get(i) || 0}${s.open(i) ? '' : ' fechado'}${s.feasible(i) ? '' : ' nao-cabe' + over(i)}`;
    const over = i => (s.PR[i] || []).map((r, j) => s.price(i, j) > s.cap[r] ? ` ${Object.keys(M.R).find(k => M.R[k] === r)} ${s.price(i, j).toExponential(2)}>${s.cap[r].toExponential(2)}` : '').join('');
    out.push(`DIAG k=${s.k.toFixed(1)} mk=${s.mk} catnip=${s.r[M.R.catnip].toFixed(0)}/${s.cap[M.R.catnip].toFixed(0)} comida-para-mais-2=${s.foodOK(Math.floor(s.mk) + 2)}`);
    out.push('DIAG casas: ' + ['b:hut', 'b:logHouse', 'b:mansion'].map(k => info(M.I[k])).join(' | '));
    out.push('DIAG pendentes: ' + [...want.keys()].filter(i => s.c[i] < want.get(i)).map(info).join(' | '));
    return out;
}

// --plans DIR: game number -> { file, whole, order }
function readPlans(dir) {
  const out = new Map();
  for (const file of fs.readdirSync(dir)) {
    const m = /^g(\d+)(-whole)?\.plan$/.exec(file);
    if (!m) continue;
    const n = +m[1], whole = !!m[2], order = M.parsePlan(fs.readFileSync(path.join(dir, file), 'utf8'));
    if (out.has(n)) throw new Error('two orders for game ' + n + ' in ' + dir);
    if (!order.length) throw new Error('empty order ' + file);
    if (!whole && targets[Math.min(n, targets.length) - 1] <= HOUSING_AT) throw new Error(file + ': the target is not above ' + HOUSING_AT + ', use g' + n + '-whole.plan');
    out.set(n, { file, whole, order });
  }
  if (!out.size) throw new Error('no gN.plan or gN-whole.plan in ' + dir);
  return out;
}

function main() {
const plans = a.plans ? readPlans(a.plans) : new Map(), lastPlan = Math.max(0, ...plans.keys());
let carried = {}, total = 0, short = 0, done_ = 0, score = 0, failed = false, finished = false;
const f = (v, n) => String(v).padStart(n);
console.log('partida fim(ano) anos-acum meta(ano) gatinhos  paragon+  paragon  TT    perks     nota   epifania  perks comprados / paragon queimado');
for (let n = 1; n <= a.resets; n++) {
  const own = plans.get(Math.min(n, lastPlan)), use = own && (sim => P.withRequirements(sim, own.order));
  if (a.plans) console.log(`        ordem da partida ${n}: ${own ? own.file : 'padrao (--plan)'}`);
  const cfg = !own ? {} : own.whole ? { whole: use } : { swap: use };
  if (a['job-prices']) {   // measured with the default jobs, on the order the game starts with
    cfg.jobPrices = jobPrices(carried, own && own.whole ? own.order : plan);
    console.log(`        precos da partida ${n} (anos por +10%): ${JOB_RES.map(k => k + '=' + (cfg.jobPrices[M.R[k]] / 4000).toFixed(2)).join(' ')}`);
  }
  const { s, q, begin, start, at, mpAt, moon, target, reached, late } = play(n, carried, cfg);
  X.closeRun(s);
  const years = (s.t - start) / 4000, next = X.carry(s, carried);
  total += years;
  // at the horizon a game that already has the kittens still resets
  if (!reached && at === null) diag(s, q).forEach(l => console.log(l));
  if (!reached && at === null) { failed = true;console.log(`${f(n, 7)} ${f(years.toFixed(1), 6)}  FALHOU: ${Math.floor(s.k)} gatinhos, meta ${target}`); break; }
  const gain = next.prestigio.paragon - (((carried.prestigio || {}).paragon) || 0) + (s.gasto || 0), note = M.runScore(years, s, begin);
  if (late.length) short++;
  score += note;
  let burn = 0;
  if (!a['no-buy'] && n === BURN_AT && SCHEDULE.every(e => e.end || e.run > n || next.prestigio.perks.includes(e.perk))) {   // burned before the reset: this game's paragon gain is kept
    burn = (((carried.prestigio || {}).paragon) || 0) - (s.gasto || 0);
    next.prestigio.burnedParagon += burn;
    next.prestigio.paragon -= burn;
  }
  const bought = (s.comprados || []).join(',') || '-';
  const paragon = next.prestigio.paragon;
  if (moon) console.log(`        Metaphysics no ano ${mpAt === null ? '-' : mpAt.toFixed(1)} da partida ${n}; energia ${(+s.eCons || 0).toFixed(0)}/${(+s.eProd || 0).toFixed(0)} unobtainium ${(+s.r[M.R.unobtainium] || 0).toFixed(1)}`);
  console.log([f(n, 7), f(years.toFixed(1), 6), f(total.toFixed(1), 11), f(at.toFixed(1), 10), f(Math.floor(s.k), 9), f(gain, 9), f(paragon, 8), f(s.tt, 3), f(late.length ? 'PERK<' : 'ok', 8), f(note.toFixed(1), 8), f(s.epiphany.toPrecision(3), 10), ' ' + bought + (burn ? ` / queima=${burn}` : '')].join(' '));
  done_ = n; carried = next;
  if (a['until-perk'] && next.prestigio.perks.includes(a['until-perk'])) { finished = true; break; }
}
if (a['carry-out']) fs.writeFileSync(a['carry-out'], JSON.stringify(carried));
const p = carried.prestigio || {}, rel = carried.religiao || {};
if (a['until-perk']) console.log(`CHEGADA ${a['until-perk']}: ${finished ? 'sim' : 'NAO'} resets=${done_} TT=${rel.TT || 0}`);
if (a['until-perk'] && !finished) failed = true;
console.log(`PLACAR partidas=${done_}/${a.resets} anos=${total.toFixed(1)} paragon=${p.paragon || 0} TT=${rel.TT || 0} nota=${score.toFixed(1)} perk-tarde=${short} perks=${(p.perks || []).join(',') || '-'} queimado=${p.burnedParagon || 0}${failed ? ' FALHOU' : ''}`);
process.exitCode = failed ? 1 : 0;
}

module.exports = { play, diag, HOUSING, HOUSING_AT, plan, args: a, targets, readPlans };
if (require.main === module) main();
