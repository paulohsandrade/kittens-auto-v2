// BACKLOG 10c.E, model side of planrun.py: what game N of the campaign starts with, its buy order in the script's
// format and how long the model takes to reach its kittens. Model only; no game is touched. Prints one JSON line.
// Usage: node tools/harness/planrun.js --game 2 --plans docs/plans/camp [--carry FILE.json] [--target K]
// --target: game N stops at K kittens instead (e.g. 200 in game 3, before its first perk is due in the campaign).
// Games 1..N-1 are played as campaign.js does (targets 130,170,220,320, one order per game), unless --carry.
// Game N runs with no Metaphysics purchases and no Moon route: the script does not do them by itself.
'use strict';
const fs = require('fs');
const C = require('./campaign.js'), M = require('../model/model.js'), P = require('../model/planner.js'), X = require('../model/reset.js');

const a = { game: 2, plans: '', carry: '', target: 0, trace: '' };   // --trace FILE: the model's purchases, by year
for (let i = 2; i < process.argv.length; i += 2) {
  const k = process.argv[i].replace(/^--/, '');
  if (!(k in a)) throw new Error('unknown argument ' + process.argv[i]);
  a[k] = typeof a[k] === 'number' ? Number(process.argv[i + 1]) : process.argv[i + 1];
}
C.targets.splice(0, C.targets.length, 130, 170, 220, 320);
const target = n => C.targets[Math.min(n, C.targets.length) - 1];
const plans = a.plans ? C.readPlans(a.plans) : new Map(), last = Math.max(0, ...plans.keys());
const planOf = n => plans.get(Math.min(n, last));

// what was bought before the order was replaced (`plan` minus `rest`), in the plan's order
function before(plan, rest) {
  const bought = new Map();
  for (const [i, n] of plan) bought.set(i, (bought.get(i) || 0) + n);
  for (const [i, n] of rest) bought.set(i, (bought.get(i) || 0) - n);
  const out = [];
  for (const [i, n] of plan) { const m = Math.min(n, bought.get(i)); if (m > 0) { out.push([i, m]); bought.set(i, bought.get(i) - m); } }
  return out;
}

// -> campaign play() result, plus `order`: the whole buy order the game followed
function run(n, carried, extra) {
  const own = planOf(n), cfg = Object.assign({ target: target(n) }, extra);
  let order = C.plan;
  if (own && own.whole) cfg.whole = s => (order = P.withRequirements(s, own.order));
  else if (own) cfg.swap = (s, rest) => {
    const next = P.withRequirements(s, own.order);
    order = [...before(C.plan, rest), ...next];
    return next;
  };
  return Object.assign(C.play(n, carried, cfg), { order });
}

let carried = {};
if (a.carry) carried = JSON.parse(fs.readFileSync(a.carry, 'utf8'));
else for (let n = 1; n < a.game; n++) {
  const r = run(n, carried);
  if (r.at === null) throw new Error(`game ${n} does not reach ${r.target} kittens in the model`);
  carried = X.carry(r.s, carried);
}
C.args['no-buy'] = true;
const bought = [];
if (a.trace) {   // the planner writes [time, item] into opts.log
  const go = M.avancar;
  M.avancar = (s, q, o, goal) => { o.log = bought; return go(s, q, o, goal); };
}
const r = run(a.game, carried, Object.assign({ stopAtTarget: true }, a.target ? { target: a.target } : {}));
if (a.trace) fs.writeFileSync(a.trace, JSON.stringify(bought.map(([t, i]) => [(t - r.start) / 4000, typeof i === 'string' ? i : M.IT[i].key])));
const name = i => typeof i === 'string' ? i : M.IT[i].key;
console.log(JSON.stringify({ game: a.game, carried, target: r.target, years: r.at, kittens: Math.floor(r.s.k), tt: r.s.tt,
  file: (planOf(a.game) || {}).file || null, plan: r.order.map(([i, n]) => n === 1 ? name(i) : name(i) + '*' + n).join(';') }));
