const fs = require('fs'), M = require('./model');
const plan = M.parsePlan(fs.readFileSync('docs/prototipo-plano-rapido/fase2/champion.plan', 'utf8'));
for (const anos of [50, 100, 200, 0]) {
  const run = () => M.avaliar(null, plan, anos ? { nunca: true } : { gatinhos: 130 }, anos ? { anos } : {});
  for (let i = 0; i < 20; i++) run();
  const n = 100, t = process.hrtime.bigint(); let r; for (let i = 0; i < n; i++) r = run();
  console.log(`${anos ? anos + ' years' : 'to 130 kittens (year ' + r.ano.toFixed(1) + ')'}: ${(Number(process.hrtime.bigint() - t) / 1e6 / n).toFixed(1)} ms`);
}
