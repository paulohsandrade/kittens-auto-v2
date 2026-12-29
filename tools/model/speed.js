const fs = require('fs'), M = require('./model');
// node tools/model/speed.js [SAVE]: with a save the model runs relGame from that state (copy of a test save, read only)
const save = process.argv[2];
async function snapshot() {
  if (!save) return null;
  const { start } = require('./node_game'), { lerSnapshot } = require('./reader');
  const { game } = await start({ seed: 1, load: save });
  require('../core/l5cap').settleLoad(game);
  return lerSnapshot(game);
}
const plan = M.parsePlan(fs.readFileSync('docs/prototipo-plano-rapido/fase2/champion.plan', 'utf8'));
snapshot().then(snap => { for (const anos of [50, 100, 200, 0]) {
  const run = () => M.avaliar(snap, plan, anos ? { nunca: true } : { gatinhos: 130 }, anos ? { anos } : {});
  for (let i = 0; i < 20; i++) run();
  const n = 100, t = process.hrtime.bigint(); let r; for (let i = 0; i < n; i++) r = run();
  process.stdout.write(`${anos ? anos + ' years' : 'to 130 kittens (year ' + r.ano.toFixed(1) + ')'}: ${(Number(process.hrtime.bigint() - t) / 1e6 / n).toFixed(1)} ms` + '\n');
} process.stdout.write('', () => process.exit(0)); });
