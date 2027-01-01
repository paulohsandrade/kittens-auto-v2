// Buy order of one game (BACKLOG 10c.A). Model only (tools/model/): no browser, no game state is touched.
// The order up to 130 kittens is the campaign's; from there on a search (annealing, one per thread) reorders,
// adds and removes items. Score (ticket 13): the campaign's note (years to the real end of the game, discounted by the
// TT of the reset); without the gates (kittens and perks), the ceiling plus a penalty per missing kitten and perk.
// The Moon route enters at the goal, as in the campaign; the search may also place it, whole, earlier in the order.
// Usage: node tools/harness/runplan.js [--game 2] [--goal 170] [--minutes 30] [--threads 10] [--seed 1]
//        [--years 1000] [--carry FILE.json] [--order FILE] [--out FILE]
//        [--from-start]: the whole order of the game is searched (BACKLOG 10c.B), --order then holds a whole order
//   carried bonuses: --carry, else games 1..game-1 played as campaign.js does; --order: order to start from.
'use strict';
const fs = require('fs'), path = require('path');
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const M = require('../model/model.js'), P = require('../model/planner.js'), C = require('./campaign.js');

const X = require('../model/reset.js');
const MOONSET = new Set(C.MOON.map(x => x[0]));
// positions of the route in an order, matched from the end (the same item may be bought elsewhere too)
function routeAt(p) {
  const at = [];
  for (let m = C.MOON.length - 1, i = p.length - 1; m >= 0 && i >= 0; m--) {
    let j = i;
    while (j >= 0 && p[j][0] !== C.MOON[m][0]) j--;
    if (j >= 0) { at.push(j); i = j - 1; }
  }
  return at.reverse();
}

const keyOf = i =>(typeof i === 'string' ? i : M.IT[i].key);
const text = order => order.map(([i, n]) => `${keyOf(i)} ${n}`).join('\n') + '\n';
const merge = order => {
  const out = [];
  for (const [i, n] of order) { const last = out[out.length - 1]; if (last && last[0] === i) last[1] += n; else out.push([i, n]); }
  return out;
};

// one game with `order` from 130 kittens on (null: the campaign's own HOUSING + what is left);
// with job.fromStart, `order` is the whole order of the game
function evaluate(job, order, capture) {
  let at130 = false;
  const whole = job.fromStart && order ? sim => P.withRequirements(sim, order) : undefined;
  const g = C.play(job.game, job.carried, { target: job.goal, horizon: job.years, whole,
    swap: (sim, rest) => {
      at130 = true;
      const use = order || [...C.HOUSING.map(x => x.slice()), ...rest];
      if (capture) capture(sim, rest);
      return P.withRequirements(sim, use);
    } });
  const s = g.s;
  X.closeRun(s);
  const years = (s.t - g.start) / 4000, reached = g.at !== null && !g.late.length;
  const score = reached ? M.runScore(years, s, g.begin)
    : job.years + 50 * (job.goal - Math.min(job.goal, s.k)) + 50 * g.late.length - .05 * s.mk;
  return { score, k: s.k, mk: s.mk, years, reached, at130, g };
}

// big counts in chunks taken in turns, so the search can interleave them
function chunks(order, size) {
  const left = order.map(x => x.slice()), out = [];
  while (left.some(x => x[1] > 0)) for (const x of left) if (x[1] > 0) { const n = Math.min(size, x[1]); out.push([x[0], n]); x[1] -= n; }
  return out;
}

// what the search may insert: every item still buyable (perks follow the campaign's own schedule) and trades
function poolOf(sim) {
  const out = [];
  M.IT.forEach((x, i) => {
    const kind = x.key.split(':')[0];
    if (kind === 'k' || sim.closed[i] === 1 || (x.ratio <= 1 && kind !== 'a' && sim.c[i] > 0)) return;
    if ((kind === 'z' || kind === 'c') && !sim.open(i)) return;
    out.push(i);
  });
  for (const i of MOONSET) if (!out.includes(i)) out.push(i);   // the route, even while still closed
  for (const race of sim.abertas || []) {
    if (sim.precoEmbaixada(race) !== null) out.push('em:' + race);
    if (sim.troca(race, 0) !== null) out.push('tr:' + race);
  }
  return out;
}

// whole order equal to the campaign's: what it bought before 130 (`plan` minus `rest`), then HOUSING, then `rest`
function wholeOrder(plan, rest, housing) {
  const bought = new Map();
  for (const [i, n] of plan) bought.set(i, (bought.get(i) || 0) + n);
  for (const [i, n] of rest) bought.set(i, (bought.get(i) || 0) - n);
  const before = [];
  for (const [i, n] of plan) { const m = Math.min(n, bought.get(i)); if (m > 0) { before.push([i, m]); bought.set(i, bought.get(i) - m); } }
  return [...before, ...housing, ...rest].map(x => x.slice());
}

function mutator(seed) {
  let state = (seed * 7919) % 2147483646 + 1;
  const rnd = () => { state = (state * 48271) % 2147483647; return state / 2147483647; };
  const int = n => Math.floor(rnd() * n);
  const change = (p, pool) => {
    if (rnd() < .05) {   // the whole Moon route moves (or enters), in its order
      const found = routeAt(p), at = new Set(found.length === C.MOON.length ? found : []);
      const route = at.size ? p.filter((_, i) => at.has(i)) : C.MOON.map(x => x.slice());
      const rest = p.filter((_, i) => !at.has(i));
      rest.splice(int(rest.length + 1), 0, ...route);
      p.splice(0, p.length, ...rest);
      return;
    }
    const n = p.length, a = Math.floor(n * Math.pow(rnd(), 1.5)), how = rnd();   // the front matters more
    const near = () => Math.max(0, Math.min(p.length, a + Math.round((rnd() - .5) * 60)));
    if (how < .25) {   // move a block
      const block = p.splice(a, 2 + int(60));
      p.splice(rnd() < .5 ? int(p.length + 1) : near(), 0, ...block);
    } else if (how < .42) { const [t] = p.splice(a, 1); p.splice(near(), 0, t); }
    else if (how < .5) { const b = int(n); [p[a], p[b]] = [p[b], p[a]]; }
    else if (how < .62 && p[a][1] > 1) {   // part of a count moves alone
      const m = 1 + int(p[a][1] - 1); p[a][1] -= m; p.splice(rnd() < .7 ? int(a + 1) : int(n), 0, [p[a][0], m]);
    } else if (how < .82 || n < 2) {
      const i = pool[int(pool.length)], k = typeof i === 'string' ? (i.startsWith('tr:') ? 1 + int(20) : 1) : M.IT[i].ratio > 1 ? 1 + int(10) : 1;
      p.splice(a, 0, [i, k]);
    } else if (how < .9) p.splice(a, 1);
    else p[a][1] = Math.max(1, Math.round(p[a][1] * (rnd() < .5 ? .7 : 1.4)) + (rnd() < .5 ? 0 : 1));
  };
  // no candidate may put more space items ahead of the first Apocrypha / Transcendence: the real game stalls on
  // the expensive Moon items, never buys them and the worship is lost (TT 0), which the model does not see
  const key = i => (typeof i === 'string' ? i : M.IT[i].key);
  const ahead = (p, want) => {
    let n = 0;
    for (const [i] of p) { const k = key(i); if (k === want) return n; if (k.startsWith('sp:')) n++; }
    return Infinity;
  };
  const late = (p, order) => ['r:apocripha', 'r:transcendence'].some(k => ahead(p, k) > ahead(order, k));
  return { rnd, next: (order, pool) => {
    for (let tries = 0; tries < 20; tries++) {
      const p = order.map(x => x.slice());
      for (let k = rnd() < .6 ? 1 : 2 + int(3); k > 0 && p.length; k--) change(p, pool);
      const out = merge(p);
      if (!late(out, order)) return out;
    }
    return order.map(x => x.slice());
  } };
}

function worker() {
  const { job, id, start, pool } = workerData;
  const m = mutator(job.seed * 1000 + id), t0 = Date.now(), dur = job.minutes * 60000;
  let cur = start.order, curScore = start.score, best = curScore, evals = 0, told = 0;
  parentPort.on('message', msg => { if (msg.score < best - 1) { cur = msg.order; curScore = best = msg.score; } });
  const step = () => {
    const slice = Date.now() + 500;
    do {
      const left = (Date.now() - t0) / dur;
      if (left >= 1) { parentPort.postMessage({ done: true, evals: evals - told }); parentPort.close(); return; }
      const cand = m.next(cur, pool), r = evaluate(job, cand);
      evals++;
      const temp = 20 * Math.pow(.02, left);   // years; 20 down to .4
      if (r.score <= curScore || m.rnd() < Math.exp((curScore - r.score) / temp)) { cur = cand; curScore = r.score; }
      if (r.score < best - 1e-9) { best = r.score; parentPort.postMessage({ order: cand, score: r.score, k: r.k, mk: r.mk, evals: evals - told }); told = evals; }
    } while (Date.now() < slice);
    parentPort.postMessage({ evals: evals - told }); told = evals;
    setImmediate(step);
  };
  step();
}

function main() {
  const a = { game: 2, goal: 170, minutes: 30, threads: 10, seed: 1, years: 1000, carry: '', order: '', out: '', 'from-start': false };
  for (let i = 2; i < process.argv.length; i++) {
    const k = process.argv[i].replace(/^--/, '');
    if (!(k in a)) throw new Error('bad argument ' + process.argv[i]);
    if (typeof a[k] === 'boolean') { a[k] = true; continue; }
    if (process.argv[i + 1] === undefined) throw new Error('bad argument ' + process.argv[i]);
    a[k] = typeof a[k] === 'number' ? Number(process.argv[++i]) : process.argv[++i];
  }
  let carried = {};
  if (a.carry) carried = JSON.parse(fs.readFileSync(a.carry, 'utf8'));
  else for (let n = 1; n < a.game; n++) carried = require('../model/reset.js').carry(C.play(n, carried).s, carried);
  const job = { game: a.game, goal: a.goal, years: a.years, minutes: a.minutes, seed: a.seed, carried };

  // starting order: the campaign's (HOUSING first), the same in chunks, or the file given
  let pool = null, rest = null;
  const plan = C.plan;
  const t0 = Date.now();
  let first = evaluate(job, null, (sim, r) => { rest = r; pool = poolOf(sim); });
  if (!first.at130) throw new Error(`game ${a.game} never reached ${C.HOUSING_AT} kittens (${first.k.toFixed(1)}): nothing to search`);
  let starts = [merge([...C.HOUSING.map(x => x.slice()), ...rest])];
  starts.push(merge([...chunks(C.HOUSING, 5), ...rest.map(x => x.slice())]));
  if (a['from-start']) {
    starts = [merge(wholeOrder(plan, rest, C.HOUSING)), merge(wholeOrder(plan, rest, chunks(C.HOUSING, 5))),
      merge([...plan, ...C.HOUSING].map(x => x.slice()))];
    job.fromStart = true;
    pool = [...new Set([...pool, ...plan.map(x => x[0]).filter(i => typeof i === 'string' || !M.IT[i].key.startsWith('k:'))])];
  }
  if (a.order) starts.push(M.parsePlan(fs.readFileSync(a.order, 'utf8')));
  let best = null;
  for (const order of starts) {
    const r = evaluate(job, order);
    console.log(`inicio: ${r.reached ? 'nota ' + r.score.toFixed(1) : 'nao chegou'}k=${r.k.toFixed(1)} mk=${r.mk}`);
    if (!best || r.score < best.score) best = { order, score: r.score, k: r.k, mk: r.mk };
  }
  const startBest = best;
  console.log(`avaliacao ~${((Date.now() - t0) / (starts.length + 1) / 1000).toFixed(2)} s; busca ${a.minutes} min, ${a.threads} threads, ${pool.length} itens`);

  const out = a.out || path.join(__dirname, 'out', `runplan-g${a.game}-k${a.goal}-s${a.seed}${a['from-start'] ? '-fs' : ''}.plan`);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const save = () => fs.writeFileSync(out, text(best.order));
  save();
  let evals = 0, alive = a.threads, sent = best.score;
  const report = () => console.log(`${((Date.now() - t0) / 60000).toFixed(1)} min: ${best.score <= a.years ? 'nota ' + best.score.toFixed(1) : 'nao chegou'} k=${best.k.toFixed(1)} mk=${best.mk} avaliacoes=${evals}`);
  const workers = [...Array(a.threads)].map((_, id) => new Worker(__filename, { workerData: { job, id, start: startBest, pool } }));
  const timer = setInterval(() => {
    report();
    if (best.score < sent - 1) { sent = best.score; workers.forEach(w => w.postMessage({ order: best.order, score: best.score })); }
  }, Math.min(60000, a.minutes * 15000));
  const finish = () => {
    clearInterval(timer);
    save();
    const r = evaluate(job, best.order);
    if (!r.reached) C.diag(r.g.s, r.g.q).forEach(l => console.log(l));
    const g = r.g, perks = g.s.comprados || [];
    console.log(`RUNPLAN${a['from-start'] ? ' from-start' : ''} partida=${a.game} meta=${a.goal} ${r.reached ? 'anos=' + r.years.toFixed(1) : 'NAO-CHEGOU'} perks=${perks.join(',') || 'nenhuma'} metaphysics=${g.mpAt === null ? 'nao' : g.mpAt.toFixed(1)} tt=${g.s.tt} nota=${r.reached ? r.score.toFixed(1) : '-'} gatinhos=${Math.floor(r.k)} casas=${r.mk} inicio=${startBest.score <= a.years ? startBest.score.toFixed(1) : Math.floor(startBest.k) + 'gatinhos'} avaliacoes=${evals} ordem=${path.relative(process.cwd(), out)}`);
  };
  for (const w of workers) {
    w.on('message', msg => {
      evals += msg.evals || 0;
      if (msg.order && msg.score < best.score) { best = msg; save(); }
      if (msg.done && !--alive) finish();
    });
    w.on('error', e => { console.error(e); process.exit(1); });
  }
}

if (isMainThread) main(); else worker();
