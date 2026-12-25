// +50 years, model vs game, for one corpus save: node tools/model/predict.js SAVE [YEARS]  -> one JSON line
const fs = require('fs');
const { start } = require('./node_game');
const M = require('./model');
const [, , file, yearsS] = process.argv;
const years = +(yearsS || 50), meta = JSON.parse(fs.readFileSync(file + '.json', 'utf8'));
const script = file.replace(/_y\d+\.txt$/, '.js');
(async () => {
  const G = await start({ seed: 5, load: file, script });
  const src = fs.readFileSync(script, 'utf8');
  const plan = /const PLAN = '([^']*)'/.exec(src)[1], window = +/const PLAN_WINDOW = (\d+)/.exec(src)[1];
  const snap = meta.snap, y0 = G.game.calendar.year;
  // the script takes over at the save, so nobody is idle from here on; --idle keeps the old measurement
  const idle = process.argv.includes('--idle') && meta.style === 'bad-idle' ? t => Math.floor(t / 40000) % 3 !== 0 : null;
  const t = Date.now(); G.runTo(y0 + years, idle);
  const gameK = G.game.village.getKittens();
  const out = { file, style: meta.style, k0: snap.vila.gatinhos, game: gameK, deaths: G.game.deadKittens, deaths0: meta.deaths, catnip0: snap.recursos.catnip.valor, gameS: (Date.now() - t) / 1000 };
  for (const [name, calibrar] of [['cal', true], ['raw', false]]) {
    const a = M.avaliar(snap, plan, { nunca: true }, { anos: years, window, calibrar });
    out[name] = a.k; out[name + 'Err'] = Math.abs(a.k - gameK) / Math.max(1, gameK) * 100;
  }
  out.desconhecidos = M.criar(snap).desconhecidos;
  process.stdout.write(JSON.stringify(out) + '\n', () => process.exit(0));
})().catch(e => { process.stderr.write(e.stack + '\n'); process.exit(1); });
