// Year-0 run of the JS model: node tools/model/cli.js PLAN [WINDOW] [YEARS,..]  (same lines as sim.h's snap_model)
const fs = require('fs'), M = require('./model');
const [, , file, win, years] = process.argv;
const plan = M.parsePlan(fs.readFileSync(file, 'utf8'));
const YS = (years || '').split(',').filter(Boolean).map(Number), out = [];
const { sim, opts } = M.criar(null, { window: +win || 13 });
opts.hook = s => { while (YS.length && s.t / 4000 >= YS[0]) { const y = YS.shift(); out.push(`S ${y} k ${Math.floor(s.k)}`, `S ${y} maxk ${s.mk}`, `S ${y} hap ${s.hap}`); for (const n of ['wood', 'minerals', 'coal', 'iron', 'titanium', 'gold', 'science', 'manpower', 'culture', 'faith', 'oil', 'catnip']) out.push(`S ${y} cap.${n} ${s.cap[M.R[n]]}`, `S ${y} res.${n} ${s.r[M.R[n]]}`); for (let i = 0; i < M.IT.length; i++) if (s.c[i]) out.push(`S ${y} c.${M.IT[i].key} ${s.c[i]}`); } };
const r = M.avancar(sim, plan, opts);
out.push(`END ${r.T < 1e8 ? r.T.toFixed(1) : -1} ${sim.k.toFixed(0)}`);
console.log(out.join('\n'));
