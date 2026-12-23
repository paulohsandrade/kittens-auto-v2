// Node: node tools/core/coregen.js [--check FILE]  -> writes tools/core/meta.json (or compares a dump from the live game against it).
const fs = require('fs'), path = require('path');
const { game } = require('./loadgame');
for (let i = 0; i < 10; i++) game.tick(); // same 10 ticks as the live job (effects are computed on tick)
const dump = eval(fs.readFileSync(path.join(__dirname, 'dump.js'), 'utf8'))(game);
const out = path.join(__dirname, 'meta.json');
const txt = JSON.stringify(dump, null, 0);
if (process.argv[2] === '--check') {
  const live = JSON.parse(fs.readFileSync(process.argv[3], 'utf8'));
  let n = 0, bad = 0; const diffs = [];
  (function cmp(a, b, p) {
    if (a && b && typeof a === 'object' && typeof b === 'object') { for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) cmp(a[k], b[k], p + '.' + k); return; }
    n++; if (a !== b && !(typeof a === 'number' && typeof b === 'number' && isNaN(a) && isNaN(b))) { bad++; if (diffs.length < 15) diffs.push(p + ': meta=' + JSON.stringify(a) + ' live=' + JSON.stringify(b)); }
  })(JSON.parse(fs.readFileSync(out, 'utf8')), live, '');
  console.log(`L0 ${bad === 0 ? 'PASS' : 'FAIL'}: ${n - bad}/${n} leaves identical`); diffs.forEach(d => console.log('  ' + d)); process.exit(bad ? 1 : 0);
}
fs.writeFileSync(out, txt);
console.log('meta.json written:', (txt.length / 1024).toFixed(0), 'KB;', Object.entries(dump).map(([k, v]) => k + ':' + (Array.isArray(v) ? v.length : Object.keys(v).length)).join(' '));
