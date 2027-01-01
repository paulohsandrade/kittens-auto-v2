// Ticket 10: the planner takes the run's kitten goal. Usage: node tools/model/goaltest.js (all cases)
const fs = require('fs'), path = require('path');
const { start, ROOT } = require('./node_game');
const P = require('./planner');
const M = require('./model');
const { lerSnapshot } = require('./reader');

const SAVE = path.join(ROOT, 'tools/harness/saves/local/k130/s301.sav');
const CORPUS = ['g00_y25', 'g00_y50', 'g00_y100', 'g00_y200', 'g00_y300', 'g01_y100'];
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const out = s => process.stdout.write(s + '\n');
let fails = 0;
const check = (name, ok, info) => { if (!ok) fails++; out((ok ? 'ok   ' : 'FAIL ') + name + '  ' + info); };

(async () => {
  const champ = /const PLAN = '([^']*)'/.exec(read('kittens-auto.js'))[1];
  const g2 = read('docs/plans/camp/g2.plan');

  // same130: no goal and goal 130 give the same numbers
  let diff = [];
  for (const name of CORPUS) {
    const raw = () => JSON.parse(read('tools/model/corpus/' + name + '.txt.json')).snap;
    const a = P.score(P.adaptSnapshot(raw()), M.parsePlan(champ), 25, false);
    const b = P.score(P.adaptSnapshot(raw()), M.parsePlan(champ), 25, false, 130);
    if (a.cost !== b.cost || a.reached !== b.reached || a.k !== b.k) diff.push(name);
  }
  check('same130', !diff.length, diff.length ? diff.join(' ') : CORPUS.length + ' saves');

  const G = await start({ seed: 1, load: SAVE });
  G.game.tick();
  const raw = JSON.stringify(lerSnapshot(G.game));
  const snap = () => JSON.parse(raw);
  const score = (plan, goal) => P.score(P.adaptSnapshot(snap()), M.parsePlan(plan), 25, false, goal);

  const old = score(g2, 130);
  check('old', old.cost < P.YEAR, 'cost ' + old.cost);
  const full = score(g2, 170);
  check('to170', full.cost > 0, 'cost ' + Math.round(full.cost) + ' k ' + full.k);
  const noHouses = g2.split(/[;\n]/).filter(t => !/^b:(hut|logHouse|mansion)\b/.test(t.trim())).join('\n');
  const bare = score(noHouses, 170);
  check('order', noHouses.length < g2.length && full.cost < bare.cost, 'full ' + Math.round(full.cost) + ' no houses ' + Math.round(bare.cost));

  const job = P.job({ snapshot: snap(), library: [g2], currentPlan: '', limitMs: 10000, goal: 170 });
  let r, first = null, last = null;
  do { r = job.step(1000); if (r.msg) { first = first || r.msg; last = r.msg; } } while (!r.done);
  check('job170', !!last && !!last.plan && last.cost <= first.cost, last ? 'first ' + Math.round(first.cost) + ' final ' + Math.round(last.cost) : 'no answer');

  // reached: the script asks for nothing with the goal met, and asks again once the goal goes up
  global.KGA_SYNC_PLANNER = { limitMs: 500 };
  const S = await start({ seed: 1, load: SAVE, script: path.join(ROOT, 'kittens-auto.js') });
  const pl = S.ka.planner;
  for (let i = 0; i < 20; i++) S.step();
  const quiet = pl.stats.requests + pl.stats.evaluations;
  check('reached', quiet === 0 && pl.status === 'goal reached', 'k ' + S.game.village.getKittens() + ' goal ' + S.ka.goalNow() + ' asked ' + quiet + ' status ' + pl.status);
  S.ka.settings.resetAt = [1000, 1000, 1000, 1000];
  S.step();
  check('goal changed', pl.stats.requests >= 1, 'requests ' + pl.stats.requests);

  process.stdout.write(fails ? fails + ' FAIL\n' : 'PASS\n', () => process.exit(fails ? 1 : 0));
})().catch(e => { process.stderr.write(e.stack + '\n'); process.exit(1); });
