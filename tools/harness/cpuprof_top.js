// Rank functions under script cycle() from a node --cpu-prof file. Usage: node cpuprof_top.js FILE.cpuprofile [N]
const p = JSON.parse(require('fs').readFileSync(process.argv[2], 'utf8')), N = +(process.argv[3] || 25);
const nodes = new Map(p.nodes.map(n => [n.id, n])), parent = new Map();
p.nodes.forEach(n => (n.children || []).forEach(c => parent.set(c, n.id)));
const self = new Map(); p.samples.forEach((s, i) => self.set(s, (self.get(s) || 0) + (p.timeDeltas[i] || 0)));
const isCycle = id => { const cf = nodes.get(id).callFrame; return cf.functionName === 'cycle' && cf.url.endsWith('kittens-auto.js'); };
const under = id => { for (let i = id; i !== undefined; i = parent.get(i)) if (isCycle(i)) return true; return false; };
const byFn = new Map(), byFile = new Map(); let tot = 0;
for (const [id, t] of self) { if (!under(id)) continue; const cf = nodes.get(id).callFrame;
  const f = cf.url.split(/[\\/]/).pop() || '(native)'; const k = `${cf.functionName || '(anon)'} ${f}:${cf.lineNumber + 1}`;
  byFn.set(k, (byFn.get(k) || 0) + t); byFile.set(f, (byFile.get(f) || 0) + t); tot += t; }
console.log(`time under cycle(): ${(tot / 1000).toFixed(0)} ms`);
console.log('by file:'); [...byFile].sort((a, b) => b[1] - a[1]).slice(0, 6).forEach(([k, v]) => console.log(`  ${(100 * v / tot).toFixed(1)}%  ${k}`));
console.log('top self time:'); [...byFn].sort((a, b) => b[1] - a[1]).slice(0, N).forEach(([k, v]) => console.log(`  ${(100 * v / tot).toFixed(1)}%  ${k}`));
