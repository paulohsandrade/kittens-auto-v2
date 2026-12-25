// Small checks of the planner on a few corpus saves: node tools/model/plantest.js [N] [JOB_LIMIT_MS]
const fs = require('fs'), path = require('path');
const M = require('./model'), P = require('./planner');
const n = +(process.argv[2] || 3), limit = +(process.argv[3] || 12000);
const dir = path.join(__dirname, 'corpus');
const files = fs.readdirSync(dir).filter(f => /^g\d[7-9]_y\d+\.txt\.json$/.test(f));
const champ = fs.readFileSync(path.join(__dirname, '../../docs/prototipo-plano-rapido/fase2/champion.plan'), 'utf8');
for (let a = 0; a < Math.min(n, files.length); a++) {
  const f = files[Math.floor(a * files.length / n)];
  const snapshot = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')).snap;
  const j = P.job({ snapshot, library: [champ], currentPlan: champ, limitMs: limit });
  const got = []; let r, max = 0;
  do { const t = performance.now(); r = j.step(); max = Math.max(max, performance.now() - t); if (r.msg) got.push(r.msg); } while (!r.done);
  const s = P.job({ snapshot, library: [champ], currentPlan: champ, limitMs: 500 }); let sm, r2, smax = 0, calls = 0;
  do { const t = performance.now(); r2 = s.step(3); smax = Math.max(smax, performance.now() - t); calls++; if (r2.msg) sm = r2; } while (!r2.done);
  const y = c => (c / 4000).toFixed(1);
  console.log(`${f.slice(0, 8)} first ${got[0].ms}ms ${y(got[0].cost)}y -> final ${y(got[got.length - 1].cost)}y (current plan ${y(got[0].currentCost)}y, max step ${max.toFixed(0)}ms) | sliced ${y(sm.msg.cost)}y current ${y(sm.msg.currentCost)}y max ${smax.toFixed(0)}ms`);
}
