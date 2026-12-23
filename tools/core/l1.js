// L1 compare: node tools/core/l1.js LIVE.json  (LIVE = {states:[{id, save, live}]}, written by l1.py).
const fs = require('fs'), path = require('path');
const { game } = require('./loadgame');
const probe = eval(fs.readFileSync(path.join(__dirname, 'l1_probe.js'), 'utf8'));
const TOL = 1e-9;
const { states } = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
let total = 0, bad = 0, errs = 0, maxErr = 0;
const byField = {};
function cmp(a, b, p, st) {
  if (a && b && typeof a === 'object' && typeof b === 'object') { for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) cmp(a[k], b[k], p.concat(k), st); return; }
  total++;
  if (typeof b === 'string' && b.startsWith('ERR ')) errs++;
  if (a === b) return;
  if (typeof a === 'number' && typeof b === 'number') {
    const e = Math.abs(a - b) / Math.max(Math.abs(a), Math.abs(b), 1e-12);
    if (e <= TOL || Math.abs(a - b) < 1e-12) return;
    if (e > maxErr) maxErr = e;
  }
  bad++;
  const key = p[0] + '.' + p[p.length - 1];
  const f = byField[key] || (byField[key] = { n: 0, ex: `${st} ${p.join('.')}: node=${JSON.stringify(a)} live=${JSON.stringify(b)}`.slice(0, 200) });
  f.n++;
}
for (const s of states) {
  // Math.random is not used by these values; JSON round trip drops undefined exactly as on the live side.
  const node = JSON.parse(JSON.stringify(probe(game, s.save)));
  cmp(node, s.live, [], s.id);
}
console.log(`L1 ${bad === 0 ? 'PASS' : 'FAIL'}: ${total - bad}/${total} values within ${TOL} over ${states.length} states` +
  (bad ? `, max rel err ${maxErr.toExponential(1)}` : '') + `; probe errors (same both sides unless FAIL) ${errs}`);
Object.entries(byField).sort((a, b) => b[1].n - a[1].n).slice(0, 20).forEach(([k, v]) => console.log(`  ${k} x${v.n}  e.g. ${v.ex}`));
process.exit(bad ? 1 : 0);
