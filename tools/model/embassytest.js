// Own test of comprarEmbaixada and of the 'em:<race>' plan entry, on a disposable in-memory copy (cena `embaixadores`).
//   node tools/model/embassytest.js [SAVE]
const assert = require('assert');
const { start } = require('./node_game');
const M = require('./model'), { lerSnapshot } = require('./reader');
const cap = require('../core/l5cap'), CENAS = require('./cenas');
const C = M.R.culture, near = (a, b) => assert(Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(b)), a + ' != ' + b);

(async () => {
  const { game } = await start({ seed: 1, load: process.argv[2] || 'tools/harness/saves/pc-s2-y300.txt' });
  cap.settleLoad(game); CENAS.montar(game, 'embaixadores', cap); CENAS.assentar(game); game.tick();
  const snap = lerSnapshot(game), make = o => M.criar(snap, Object.assign({ calibrar: false }, o));
  const { sim: s, opts } = make();
  const n = s.abertas.filter(x => s.precoEmbaixada(x) !== null).sort((a, b) => s.precoEmbaixada(a) - s.precoEmbaixada(b))[0];
  const level = x => x.racas[n].embaixada, start0 = level(s), price = s.precoEmbaixada(n);
  assert(price > 0 && price <= s.cap[C], 'no affordable embassy in the scene');

  s.r[C] = price - 1;
  assert.strictEqual(s.comprarEmbaixada(n, opts), false); near(s.r[C], price - 1); assert.strictEqual(level(s), start0);
  s.r[C] = price + 1;
  assert.strictEqual(s.comprarEmbaixada(n, opts), true); near(s.r[C], 1); assert.strictEqual(level(s), start0 + 1);
  near(s.precoEmbaixada(n), price * 1.15);
  assert.strictEqual(snap.racas[n].embaixada, start0, 'snapshot changed');

  // the plan waits for the culture, then buys once
  const p = make().sim; p.r[C] = price * .99; const log = [];
  M.avancar(p, [['em:' + n, 1]], Object.assign({}, opts, { tmax: p.t + 40000, log }), { nunca: true });
  assert.strictEqual(level(p), start0 + 1, 'plan did not buy the embassy');
  assert(log.length === 1 && log[0][1] === 'em:' + n && log[0][0] > s.t0, 'did not wait');

  // without relGame the entry is ignored
  const q = make({ relGame: false }).sim; q.r[C] = 1e9;
  assert.strictEqual(q.comprarEmbaixada(n, opts), false);
  M.avancar(q, [['em:' + n, 1]], Object.assign({}, opts, { tmax: q.t + 400 }), { nunca: true });
  near(q.precoEmbaixada(n) === null ? 1 : 0, 1);

  // planner: parse / adapt / text keep the entry; it is inserted only when embassies are given
  const P = require('./planner'), em = 'em:' + n, plan = 'b:field*2;' + em;
  assert.deepStrictEqual(M.parsePlan(plan), [[M.I['b:field'], 2], [em, 1]]);
  assert.strictEqual(P.text(M.parsePlan(plan)), plan);
  assert(P.adapt(snap, M.parsePlan(plan), true).some(x => x[0] === em), 'adapt lost the embassy');
  const ems = P.embassies(snap), base = M.parsePlan('b:field*2;b:hut*3');
  assert(ems.includes(em));
  let got = 0, off = 0;
  for (let i = 0; i < 200; i++) {
    if (P.mutate(base, 60, base, ems).some(x => typeof x[0] === 'string')) got++;
    if (P.mutate(base, 60, base, null).some(x => typeof x[0] === 'string')) off++;
  }
  assert(got > 0 && !off, 'mutate: ' + got + ' / ' + off);
  assert(isFinite(P.score(snap, M.parsePlan(plan), 25, true).cost));
  const run = fullPlan => { const j = P.job({ snapshot: snap, library: ['b:field*5;b:hut*3'], limitMs: 3000, offline: true, fullPlan }); let last; for (;;) { const x = j.step(30); if (x.msg) last = x.msg; if (x.done) return last; } };
  assert(!run(false).plan.includes('em:'), 'embassy with fullPlan off');
  const planOn = run(true).plan;

  // trades: 'tr:<race>' pays cost and receives the average gain; without relGame it is ignored
  const tn = s.abertas.find(x => s.troca(x, 0) !== null);
  assert(tn && ems.includes('tr:' + tn), 'no race to trade with in the scene');
  const u = make().sim, deal = u.troca(tn, 0);
  for (const k in deal.custo) u.r[M.R[k]] = Math.min(u.cap[M.R[k]], deal.custo[k] * 2);
  const before = Object.assign({}, ...Object.keys(deal.custo).map(k => ({ [k]: u.r[M.R[k]] })));
  u.stk[0].set(u.r);   // as avancar does before going through the plan
  assert.strictEqual(u.trocar(tn, 0, new Float64Array(u.r.length)), 'bought');
  for (const k in deal.custo) if (!deal.ganho[k]) near(u.r[M.R[k]], before[k] - deal.custo[k]);
  const trade = 'tr:' + tn + '*3';
  assert.strictEqual(P.text(M.parsePlan(trade)), trade);
  const v = make({ relGame: false }).sim;
  assert.strictEqual(v.trocar(tn, 0, new Float64Array(v.r.length)), 'never');

  // ambassadors: 'am:um' moves one kitten to the job, up to the limit; without relGame it is ignored
  assert(ems.includes('am:um'), 'no ambassador in the scene');
  assert.strictEqual(P.text(M.parsePlan('am:um*2')), 'am:um*2');
  const count = x => { const w = x.crews.ambassador; return w ? w.n + w.chief : 0; };
  const w = make().sim, had = count(w), max = w.limiteEmbaixadores();
  assert(max > 0, 'no ambassador slot in the scene');
  w.crews = Object.assign({}, w.crews, { ambassador: { n: 0, sk: 0, chief: 0, chiefSk: 0 } }); w.emb = [];
  for (let i = 0; i < max; i++) assert.strictEqual(w.nomearEmbaixador(opts), true);
  assert.strictEqual(w.nomearEmbaixador(opts), false, 'over the limit');
  assert(w.embU > 0 && count(w) === max && count(make().sim) === had, 'snapshot changed');
  const y = make({ relGame: false }).sim, before_ = count(y);
  M.avancar(y, [['am:um', 1]], Object.assign({}, opts, { tmax: y.t + 400 }), { nunca: true });
  assert.strictEqual(count(y), before_);

  // explorers: 'ex:um' opens a race only when which one is certain, for 1000 catpower; never without relGame
  assert.strictEqual(P.text(M.parsePlan('ex:um')), 'ex:um');
  const e = make().sim, cp = M.R.manpower, known = ['lizards', 'sharks', 'griffins'];
  e.cap[cp] = Math.max(e.cap[cp], 2000); e.r[cp] = 1500;
  const go = () => { e.stk[0].set(e.r); return e.explorar(new Float64Array(e.r.length)); };
  e.abertas = [];
  assert.strictEqual(go(), 'never', 'explorers before the first race');
  e.abertas = ['lizards']; e.r[M.R.culture] = 0; e.r[M.R.ship] = 0;  e.racas = Object.assign({}, e.racas); delete e.racas.dragons;
  assert.strictEqual(go(), 'never', 'draw between sharks and griffins');
  assert(e.r[cp] === 1500 && e.abertas.length === 1);
  e.r[M.R.ship] = 1;
  assert(e.racas.zebras, 'no zebras in the scene');
  assert.strictEqual(go(), 'bought');
  assert(e.abertas.includes('zebras')); near(e.r[cp], 500);
  const f = make({ relGame: false }).sim;
  assert.strictEqual(f.explorar(new Float64Array(f.r.length)), 'never');

  // follower's own rule, without any plan entry: zebras unknown, currency, 1000 catpower and a ship -> explorers
  const z = make().sim;
  z.abertas = ['lizards']; z.t = Math.max(z.t, 80000); z.cap[cp] = Math.max(z.cap[cp], 2000); z.r[cp] = 1500;
  z.r[M.R.ship] = 1; z.r[M.R.culture] = 0;
  assert(z.h(M.I['t:currency']), 'no currency in the scene');
  M.avancar(z, M.parsePlan('b:library*5'), Object.assign({}, opts, { tmax: z.t + 40 }), { nunca: true });
  assert(z.abertas.includes('zebras'), 'follower did not send the explorers');

  // it pays off somewhere: some building is reached sooner with trades in front of it than without
  const time = (plan, goal) => { const x = make().sim; return M.avancar(x, M.parsePlan(plan), Object.assign({}, opts, { tmax: x.t + 40000 }), goal).T; };
  let best = null;
  for (const key in M.I) {
    if (key[0] !== 'b') continue;
    const goal = { item: key, n: s.c[M.I[key]] + 1 }, alone = time(key, goal);
    for (const x of s.abertas.filter(y => s.troca(y, 0) !== null)) for (const k of [1, 5, 20]) {
      const gain = alone - time('tr:' + x + '*' + k + ';' + key, goal);
      if (gain > 0 && (!best || gain > best.gain)) best = { item: key, race: x, trades: k, gain };
    }
  }
  assert(best, 'no case where trading is faster');

  // and with ambassadors: from none at work, some goal that trades is reached sooner with them in front
  const bare = (plan, goal) => {
    const x = make().sim; x.crews = Object.assign({}, x.crews, { ambassador: { n: 0, sk: 0, chief: 0, chiefSk: 0 } }); x.emb = [];
    return M.avancar(x, M.parsePlan(plan), Object.assign({}, opts, { tmax: x.t + 40000 }), goal).T;
  };
  let amb = null;
  for (const key in M.I) {
    if (key[0] !== 'b') continue;
    const goal = { item: key, n: s.c[M.I[key]] + 1 };
    for (const x of s.abertas.filter(y => s.troca(y, 0) !== null)) for (const k of [5, 20]) {
      const tail = 'tr:' + x + '*' + k + ';' + key, gain = bare(tail, goal) - bare('am:um*' + max + ';' + tail, goal);
      if (gain > 0 && (!amb || gain > amb.gain)) amb = { item: key, race: x, trades: k, gain };
    }
  }
  // the bonus is small and a kitten leaves production, so a win is not guaranteed in this scene: the planner only
  // keeps the entry when the cost drops. What must hold: with stock to pay them, a trade yields more
  const rich = k => {
    const x = make().sim; x.crews = Object.assign({}, x.crews, { ambassador: { n: 0, sk: 0, chief: 0, chiefSk: 0 } }); x.emb = []; x.derive(opts);
    for (let i = 0; i < k; i++) x.nomearEmbaixador(opts);
    x.r[C] = 1e12; x.r[M.R.spice] = 1e12; return x.troca(tn, 0).ganho;
  };
  const g0 = rich(0), g1 = rich(max);
  const more = Object.keys(g0).filter(k => g1[k] > g0[k] + 1e-9);
  assert(more.length && Object.keys(g0).every(k => g1[k] >= g0[k] - 1e-9), 'ambassadors do not raise the trade');
  const effect = Object.fromEntries(more.map(k => [k, +(100 * (g1[k] / g0[k] - 1)).toFixed(3)]));

  process.stdout.write(JSON.stringify({ ok: true, planOn, race: n, price, best, amb, max, effect }) + '\n', () => process.exit(0));
})().catch(e => { process.stdout.write('FAIL ' + (e.message || e) + '\n', () => process.exit(1)); });
