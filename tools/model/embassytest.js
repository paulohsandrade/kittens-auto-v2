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

  process.stdout.write(JSON.stringify({ ok: true, race: n, price }) + '\n', () => process.exit(0));
})().catch(e => { process.stdout.write('FAIL ' + (e.message || e) + '\n', () => process.exit(1)); });
