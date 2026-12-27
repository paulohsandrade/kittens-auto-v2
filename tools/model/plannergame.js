// One arm on one corpus save, in the real engine: node tools/model/plannergame.js SAVE ARM YEARS LIMIT_MS [SCRIPT]
// ARM: base (follower, no replanning) | replan (the script's planner, synchronous) | offline (one long search first)
const fs = require('fs');
const { start } = require('./node_game');
const P = require('./planner');
const [, , file, arm, yearsS, limitS, script = 'kittens-auto.js'] = process.argv;
const years = +yearsS, limit = +limitS;
(async () => {
  if (arm === 'replan') global.KGA_SYNC_PLANNER = { limitMs: limit };
  const G = await start({ seed: 5, load: file, script, settings: arm === 'replan' ? { replan: true } : null });
  const meta = JSON.parse(fs.readFileSync(file + '.json', 'utf8'));
  const ka = G.ka, y0 = G.game.calendar.year;
  if (arm === 'offline') {
    ka.cycle();
    const src = fs.readFileSync('kittens-auto.js', 'utf8');
    const champ = /const PLAN = '([^']*)'/.exec(src)[1];
    const snap = ka.snapshot();
    const j = P.job({ snapshot: snap, library: [champ], currentPlan: ka.planText(), limitMs: limit, offline: true });
    let r, best = null;
    do { r = j.step(1000); if (r.msg) best = r.msg; } while (!r.done);
    if (best) ka.adopt(best.plan, snap);
  }
  let reached = null;
  for (let y = y0 + 1; y <= y0 + years && reached === null; y++) {
    G.runTo(y);
    if (G.game.village.getKittens() >= 130) reached = y - y0;
  }
  const out = { file, arm, style: meta.style, years: reached, k: G.game.village.getKittens(), deaths: G.game.deadKittens, requests: ka.planner.stats.requests, adopted: ka.planner.stats.adopted };
  process.stdout.write(JSON.stringify(out) + '\n', () => process.exit(0));
})().catch(e => { process.stderr.write(e.stack + '\n'); process.exit(1); });
