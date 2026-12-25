// Time of the first plan on corpus saves (JSON line per save): node tools/model/plannertime.js FILE.json...
const fs = require('fs'), path = require('path');
const P = require('./planner');
const champ = fs.readFileSync(path.join(__dirname, '../../docs/prototipo-plano-rapido/fase2/champion.plan'), 'utf8');
const rows = [];
const run = f => {
  const snapshot = JSON.parse(fs.readFileSync(f, 'utf8')).snap;
  const measure = budget => {
    const j = P.job({ snapshot, library: [champ], currentPlan: champ, limitMs: 500 });
    const t = performance.now(); let r, max = 0; const slices = [];
    do { const a = performance.now(); r = j.step(budget); const d = performance.now() - a; slices.push(d); max = Math.max(max, d); } while (!r.done);
    return { ms: performance.now() - t, max, slices, ok: !!(r.msg && r.msg.plan !== undefined) };
  };
  const full = measure(30), page = measure(2);   // the budgets of the worker and of the page fallback (pageLink)
  return { ms: full.ms, block: full.max, pageBlock: page.max, pageSlices: page.slices, ok: full.ok };
};
run(process.argv[2]);   // warm up
for (const f of process.argv.slice(2)) rows.push(run(f));
console.log(JSON.stringify(rows));
