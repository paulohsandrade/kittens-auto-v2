// Campaign scoreboard (BACKLOG item 1): chains several games on the JS model, reset after reset.
// Model only (tools/model/): no browser, no game state is touched. Deterministic.
// Usage: node tools/harness/campaign.js [--resets 5] [--reset-kittens 130] [--extra 500] [--horizon 3000]
//        [--window 24] [--rule tt|script] [--plan FILE] [--perks a,b] [--no-tt-plan]
// A game ends (reset) with --reset-kittens kittens AND TT >= number of this reset (owner rule), or --extra years
// after reaching the kittens without that TT (marked "TT<"). --horizon = ceiling in years for one game.
'use strict';
const fs = require('fs'), path = require('path');
const M = require('../model/model.js'), X = require('../model/reset.js');

const a = { resets: 5, 'reset-kittens': 130, extra: 500, horizon: 3000, window: 24, rule: 'tt', perks: '', 'no-tt-plan': false,
  plan: path.join(__dirname, '../../docs/prototipo-plano-rapido/fase2/champion.plan') };
for (let i = 2; i < process.argv.length; i++) {
  const k = process.argv[i].replace(/^--/, '');
  if (!(k in a)) throw new Error('unknown argument ' + process.argv[i]);
  if (typeof a[k] === 'boolean') a[k] = true;
  else a[k] = typeof a[k] === 'number' ? Number(process.argv[++i]) : process.argv[++i];
}

const base = M.parsePlan(fs.readFileSync(a.plan, 'utf8'));
const perks = a.perks.split(',').filter(Boolean).map(p => {
  const i = M.I['k:' + p];
  if (i === undefined) throw new Error('unknown perk ' + p);
  return [i, 1];
});
// waitPlan: Apocrypha and Transcendence first, more faith and gold storage at the end (no TT without them)
const plan = [...perks, ...(a['no-tt-plan'] ? base : X.waitPlan(base))];

let carried = {}, total = 0, short = 0, done_ = 0, failed = false;
const f = (v, n) => String(v).padStart(n);
console.log('partida   anos   anos-acum  k130(ano)  gatinhos  paragon+  paragon  TT  meta-TT   epifania');
for (let n = 1; n <= a.resets; n++) {
  const game = X.afterReset(carried, { window: a.window, dedup: true, release: .5 }), s = game.sim;
  const start = s.t, end = start + a.horizon * 4000, q = plan.map(([item, count]) => ({ item, n: count }));
  const o = Object.assign({}, game.opts, { tmax: end, hook: X.tapHook(a.rule) });
  let at = null;   // year of this game when it reached the kittens
  const goal = sim => {
    if (sim.k < a['reset-kittens']) return false;
    const y = (sim.t - start) / 4000;
    if (at === null) at = y;
    return sim.tt >= n || y - at >= a.extra;
  };
  let reached = false;
  for (;;) {   // avancar stops after 60000 steps, so it is called again
    const t = s.t;
    reached = M.avancar(s, { q, head: 0 }, o, goal).reached;
    if (reached || s.t >= end || !(s.t > t)) break;
  }
  const years = (s.t - start) / 4000, next = X.carry(s, carried);
  total += years;
  // at the horizon a game that already has the kittens still resets, without the TT
  if (!reached && at === null) { failed = true; console.log(`${f(n, 7)} ${f(years.toFixed(1), 6)}  FALHOU: ${Math.floor(s.k)} gatinhos, meta ${a['reset-kittens']}`); break; }
  const paragon = next.prestigio.paragon, gain = paragon - (((carried.prestigio || {}).paragon) || 0), ok = s.tt >= n;
  if (!ok) short++;
  console.log([f(n, 7), f(years.toFixed(1), 6), f(total.toFixed(1), 11), f(at.toFixed(1), 10), f(Math.floor(s.k), 9), f(gain, 9), f(paragon, 8), f(s.tt, 3), f(ok ? 'ok' : 'TT<', 8), f(s.epiphany.toPrecision(3), 10)].join(' '));
  done_ = n; carried = next;
}
const p = carried.prestigio || {}, rel = carried.religiao || {};
console.log(`PLACAR partidas=${done_}/${a.resets} anos=${total.toFixed(1)} paragon=${p.paragon || 0} TT=${rel.TT || 0} sem-TT=${short}${failed ? ' FALHOU' : ''}`);
process.exitCode = failed ? 1 : 0;
