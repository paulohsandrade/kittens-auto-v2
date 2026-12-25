// Counts why the integrator takes slow ticks. In-memory instrumented copy of integrate.js, same results.
// Usage: node -r ./tools/harness/speedprof_why.js tools/core/corerun.js ... ; prints "WHY {json}" to stderr.
const Module = require('module'), fs = require('fs'), ext = Module._extensions['.js'], W = global.__W = {};
global.__w = k => { W[k] = (W[k] || 0) + 1; return 0; };
Module._extensions['.js'] = function (m, file) {
  if (!/core[\\/]integrate\.js$/.test(file)) return ext(m, file);
  let s = fs.readFileSync(file, 'utf8');
  const rep = (a, b) => { if (!s.includes(a)) throw new Error('why: missing ' + a); s = s.replace(a, () => b); };
  rep('if (v[i] < 2 * cons[i]) return 0;', 'if (v[i] < 2 * cons[i]) return __w("stock<2x consumption: " + act[i].name);');
  rep('if (v[i] === 0) { if (d !== 0) return 0; continue; }', 'if (v[i] === 0) { if (d !== 0) return __w("zero stock: " + act[i].name); continue; }');
  rep('if (safe <= 0) return 0;', 'if (safe <= 0) return __w("about to cross zero");');
  rep('if (fresh) { slow();', 'if (fresh) { __w("caches just refreshed"); slow();');
  rep('if (K.bad) { slow();', 'if (K.bad) { __w("not flat (bad)"); slow();');
  rep('const done = m > 0 ? fast(K, m) : 0;', 'const done = m > 0 ? fast(K, m) : __w("m<=0 " + (cal.observeRemainingTime === 1 ? "observe" : sim.kittens.length < sim.maxKittens && (1 - sim.nextKittenProgress) / K.kpt < 2 ? "birth" : dayLeft <= 1 ? "season" : K.catCon < 0 ? "catnip" : "other"));');
  m._compile(s, file);
};
process.on('exit', () => fs.writeSync(2, '\nWHY ' + JSON.stringify(Object.entries(W).sort((a, b) => b[1] - a[1])) + '\n'));
