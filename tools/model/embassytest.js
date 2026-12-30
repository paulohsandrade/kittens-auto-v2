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

  process.stdout.write(JSON.stringify({ ok: true, planOn, race: n, price }) + '\n', () => process.exit(0));
})().catch(e => { process.stdout.write('FAIL ' + (e.message || e) + '\n', () => process.exit(1)); });
