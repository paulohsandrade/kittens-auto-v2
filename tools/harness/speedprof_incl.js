// Inclusive time per function inside the engine (outside the script cycle). Usage: node speedprof_incl.js FILE.cpuprofile [N]
const p = JSON.parse(require('fs').readFileSync(process.argv[2], 'utf8')), nodes = new Map(p.nodes.map(n => [n.id, n])), par = new Map();
p.nodes.forEach(n => (n.children || []).forEach(c => par.set(c, n.id)));
const t = new Map(); p.samples.forEach((s, i) => t.set(s, (t.get(s) || 0) + Math.max(0, p.timeDeltas[i] || 0)));
const inc = new Map(), top = new Map(), sf = new Map(); let tot = 0, eng = 0; const add = (m, k, v) => m.set(k, (m.get(k) || 0) + v);
// direct child of integrate.js frames: exclusive buckets by the deepest integrate.js function on the stack
for (const [id, dt] of t) {
  const st = []; for (let i = id; i !== undefined; i = par.get(i)) { const c = nodes.get(i).callFrame; st.push({ fn: c.functionName || '(anon)', f: c.url.split(/[\\/]/).pop(), l: c.lineNumber + 1 }); }
  tot += dt; if (st.some(x => x.fn === 'cycle' && x.f !== 'integrate.js') || !st.some(x => x.f === 'integrate.js')) continue;
  eng += dt; add(sf, st[0].f || '(native)', dt);
  const seen = new Set(); for (const x of st) { const k = `${x.fn} ${x.f}:${x.l}`; if (!seen.has(k)) { seen.add(k); add(inc, k, dt); } }
  const names = st.filter(x => x.f === 'integrate.js').map(x => x.fn);
  const phase = names.includes('detectActions') ? 'detectActions' : names.includes('slow') ? 'slow ticks' : names.includes('light') ? 'light (refresh after actions)' : names.includes('compile') ? 'compile' : names.includes('fast') ? 'fast kernel' : names.includes('dayTick') ? 'dayTick' : names.includes('remember') ? 'remember' : names.includes('run') && names.includes('runFast') ? 'runFast other' : 'run() end (happiness, rare timers, xp)';
  add(top, phase, dt);
}
const show = (h, m, n) => { console.log(h); [...m].sort((a, b) => b[1] - a[1]).slice(0, n).forEach(([k, v]) => console.log(`${(100 * v / eng).toFixed(1).padStart(6)}% ${(v / 1e6).toFixed(2).padStart(7)} s  ${k}`)); };
console.log(`engine ${(eng / 1e6).toFixed(1)} of ${(tot / 1e6).toFixed(1)} s`);
show('PHASES (exclusive)', top, 12); show('SELF by file', sf, 9); show('INCLUSIVE', inc, +(process.argv[3] || 45));
