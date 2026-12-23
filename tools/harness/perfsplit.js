// Split node --cpu-prof files of corerun.js: core vs script vs boot, by file, inclusive per script function.
// Usage: node tools/harness/perfsplit.js FILE.cpuprofile [..] [--top N]   (several files are added up)
const fs = require('fs'); let N = 30; const files = [];
for (let i = 2; i < process.argv.length; i++) { if (process.argv[i] === '--top') N = +process.argv[++i]; else files.push(process.argv[i]); }
const add = (m, k, v) => m.set(k, (m.get(k) || 0) + v);
const zone = new Map(), file = new Map(), self = new Map(), incl = new Map(), game = new Map(), coreSelf = new Map(), direct = new Map(); let tot = 0, cyc = 0;
for (const f of files) {
  const p = JSON.parse(fs.readFileSync(f, 'utf8')), nodes = new Map(p.nodes.map(n => [n.id, n])), parent = new Map();
  p.nodes.forEach(n => (n.children || []).forEach(c => parent.set(c, n.id)));
  const t = new Map(); p.samples.forEach((s, i) => t.set(s, (t.get(s) || 0) + Math.max(0, p.timeDeltas[i] || 0)));
  const nm = id => { const c = nodes.get(id).callFrame, u = c.url.split(/[\\/]/).pop(); return { fn: c.functionName || '(anon)', f: u || '(native)', l: c.lineNumber + 1 }; };
  // the script is loaded with new Function: its frames have no url. evalmachine/anonymous frames count as script.
  const isScript = x => x.f === 'kittens-auto.js' || (x.f === '(native)' && x.l > 1);
  for (const [id, dt] of t) {
    const st = []; for (let i = id; i !== undefined; i = parent.get(i)) st.push(nm(i));
    const me = st[0]; tot += dt;
    const inCycle = st.some(x => isScript(x) && x.fn === 'cycle'), inRun = st.some(x => x.f === 'integrate.js');
    const z = me.fn === '(garbage collector)' ? 'GC' : inCycle ? 'script cycle' : inRun ? 'core (integrator+game ticks)' : me.fn === '(idle)' ? 'idle' : 'boot/load/save/other';
    add(zone, z, dt);
    const label = x => `${x.fn} ${isScript(x) ? 'KA' : x.f}:${x.l}`;
    if (z.startsWith('core')) add(coreSelf, label(me), dt);
    if (!inCycle) continue;
    cyc += dt; add(file, isScript(me) ? 'KA script' : me.f, dt); add(self, label(me), dt);
    const seen = new Set();
    for (const x of st) { const k = label(x); if (seen.has(k)) continue; seen.add(k); add(isScript(x) ? incl : game, k, dt); }
    const k = st.findIndex(x => isScript(x)); if (k > 0) add(direct, `${st[k - 1].fn} <- ${label(st[k])}`, dt);
  }
}
const show = (title, m, base, n) => { console.log(title); [...m].sort((a, b) => b[1] - a[1]).slice(0, n).forEach(([k, v]) => console.log(`  ${(100 * v / base).toFixed(1).padStart(5)}%  ${(v / 1e6).toFixed(2).padStart(7)} s  ${k}`)); };
console.log(`profiled ${(tot / 1e6).toFixed(1)} s, under cycle() ${(cyc / 1e6).toFixed(1)} s`);
show('ZONES (% of all)', zone, tot, 9); show('CYCLE by file (self)', file, cyc, 9); show('CYCLE self', self, cyc, N);
show('CYCLE script functions, inclusive', incl, cyc, N + 20); show('CYCLE game functions, inclusive', game, cyc, N);
show('CYCLE game work by calling script function', direct, cyc, N); show('CORE self (% of all)', coreSelf, tot, N);
