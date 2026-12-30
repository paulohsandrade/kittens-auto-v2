// Step 7.8: with a real-state save (disposable in-memory copy), which trade/embassy entries does the
// planner get, test and accept with fullPlan?   node tools/model/embassysnap.js [SAVE] [SECONDS]
const fs = require('fs');
const { start } = require('./node_game');
const M = require('./model'), { lerSnapshot } = require('./reader'), P = require('./planner');
const cap = require('../core/l5cap');

// loading the game silences console.log
const console_ = { log: s => process.stdout.write(s + '\n') };

(async () => {
  const save = process.argv[2] || 'tools/harness/saves/pc-s2-y300.txt', seconds = +process.argv[3] || 120;
  const library = [/const PLAN = '([^']*)'/.exec(fs.readFileSync('kittens-auto.js', 'utf8'))[1]];
  const { game } = await start({ seed: 1, load: save });
  cap.settleLoad(game); game.tick();
  const snap = lerSnapshot(game);
  const console = console_;
  console.log('races open: ' + Object.keys(snap.racas).filter(n => snap.racas[n].aberta).join(','));
  console.log('embassies(snap): ' + P.embassies(snap).join(' '));

  // count the evaluations whose plan holds each trade/embassy entry
  const tested = {}, seen = new WeakSet(), real = M.avancar;
  M.avancar = (sim, plan, ...rest) => {
    if (!seen.has(sim)) {
      seen.add(sim);
      for (const k of new Set(plan.map(x => x[0]).filter(x => typeof x === 'string' && /^(em|tr|am|ex):/.test(x))))
        tested[k] = (tested[k] || 0) + 1;
    }
    return real(sim, plan, ...rest);
  };

  for (const fullPlan of [true, false]) {
    for (const k in tested) delete tested[k];
    const j = P.job({ snapshot: snap, library, limitMs: seconds * 1000, offline: true, fullPlan });
    let last;
    for (;;) { const x = j.step(30); if (x.msg) last = x.msg; if (x.done) break; }
    const accepted = last.plan.split(';').filter(x => /^(em|tr|am|ex):/.test(x));
    console.log('fullPlan=' + fullPlan + ' cost=' + Math.round(last.cost) + ' reached=' + last.reached
      + ' tested=' + JSON.stringify(tested) + ' accepted=' + (accepted.join(' ') || 'none'));
  }
  process.exit(0);
})().catch(e => { console_.log('FAIL ' + e.stack); process.exit(1); });
