// F3.3a: checks of reset.js. One JSON line per run.
//   node tools/model/resettest.js formula          karma and paragon of a reset vs the game (READ ONLY, stand-ins)
//   node tools/model/resettest.js noise SAVE       years to TT 5 with 5 plan windows, never resetting / resetting once
//                                                  (Adore 'tt'; one window with the script's own Adore rule too)
//   node tools/model/resettest.js worship SAVE     model from the year-200 save to 300 vs the real year-300 save
//   node tools/model/resettest.js cases SAVE       advise() with windows 20/24/26, judged with 22/30: faith gathered
//                                                  against "always reset at 130" (C1) and years lost to the best
//                                                  of "one reset at 130" / "never reset" (C2)
const fs = require('fs'), path = require('path');
const M = require('./model'), X = require('./reset');
const [, , mode, save] = process.argv;
const out = o => process.stdout.write(JSON.stringify(o) + '\n', () => process.exit(o.ok === false ? 1 : 0));
const planOf = file => /const PLAN = '([^']*)'/.exec(fs.readFileSync(file, 'utf8'))[1];
const meta = file => JSON.parse(fs.readFileSync(file + '.json', 'utf8'));

async function formula() {
  const { start } = require('./node_game');
  const { game } = await start({ seed: 1 });
  const seen = () => JSON.stringify([game.karmaKittens, game.resPool.resources.map(r => [r.name, r.value]), game.challenges.challenges.map(c => [c.on, c.researched])]);
  const before = seen(), bad = [];
  let n = 0;
  const cmp = (name, model, real) => { n++; if (!(Math.abs(model - real) <= 1e-9 * Math.max(1, Math.abs(real)))) bad.push({ name, model, real }); };
  for (const anarchy of [false, true]) for (const kk of [0, 40, 1234.5]) for (let k = 0; k <= 800; k++) {
    // a game that exists only for the reset formulas
    const g = Object.create(game), ch = Object.create(game.challenges), pool = Object.create(game.resPool);
    ch.getChallenge = () => ({ researched: anarchy });
    pool.get = () => ({ value: k });
    Object.assign(g, { karmaKittens: kk, challenges: ch, resPool: pool, getEffect: () => 0 });
    const real = g.getResetPrestige();
    cmp('karma kittens ' + k, kk + (k > 35 ? X.karmaKittens(k, anarchy) : 0), real.karmaKittens);
    cmp('paragon ' + k, X.paragonGain(k), real.paragonPoints);
  }
  for (const kk of [0, 1, 40, 425, 5000, 1e6]) {
    cmp('karma of ' + kk, X.karmaOf(kk), game.getUnlimitedDR(kk, 5));
    cmp('karma kittens back ' + kk, X.karmaKittensOf(X.karmaOf(kk)), kk);
  }
  // the production and storage bonus of the new game = what criar gives a save with the same paragon
  for (const paragon of [0, 40, 150, 400]) {
    const snap = { tempo: { ano: 0, estacao: 0, dia: 0 }, recursos: {}, itens: {}, vila: { gatinhos: 0 }, prestigio: { paragon, karma: 7, perks: ['engeneering'] } };
    const a = X.afterReset({ prestigio: snap.prestigio }).sim, b = M.criar(snap, { calibrar: false }).sim;
    for (const f of ['P', 'S', 'karma', 'karmaRes', 'extraRatio']) cmp(f + ' at paragon ' + paragon, a[f], b[f]);
  }
  const changed = seen() !== before;
  // anachronomancy vs the game's own reset. It changes the game: last thing done, on this throwaway copy
  game._parseLSSaveData = () => null;   // node_game never saves: no old save to merge
  for (const has of [false, true]) {
    game.prestige.getPerk('anachronomancy').researched = has;
    game.resPool.get('timeCrystal').value = 7;
    Object.assign(game.science.get('chronophysics'), { unlocked: true, researched: true });
    const save = game._resetInternal(), tc = save.resources.find(r => r.name === 'timeCrystal'), tech = save.science.techs.find(x => x.name === 'chronophysics');
    const kept = X.carry({ k: 0, tt: 0, resetEpiphany: () => 0 }, { prestigio: { perks: has ? ['anachronomancy'] : [] }, recursos: { timeCrystal: { valor: 7 } }, itens: { 't:chronophysics': { val: 1 } } }).guardado;
    cmp('time crystals kept, perk ' + has, kept.cristais, (tc && tc.value) || 0);
    cmp('chronophysics kept, perk ' + has, +kept.cronofisica, +!!(tech && tech.researched));
  }
  out({ ok: !bad.length && !changed, n, bad: bad.length, first: bad.slice(0, 3), changed });
}

function noise() {
  const snap = meta(save).snap, plan = planOf(save.replace(/_y\d+\.txt$/, '.js')), rows = [];
  for (const window of X.WINDOWS) {
    const never = X.yearsToTT({ snap }, plan, 5, null, { window });
    const once = X.yearsToTT({ snap }, plan, 5, m => m.apocrypha !== undefined && m.k130 !== undefined, { window });
    rows.push({ window, never: never.years, once: once.years, frozen: [never.frozen, once.frozen], kNever: never.log[0].k, kOnce: once.log[once.log.length - 1].k });
  }
  const s = X.yearsToTT({ snap }, plan, 5, null, { rule: 'script' });
  out({ save: path.basename(save), paragon: snap.prestigio.paragon, rows, script: { years: s.years, tt: s.log[0].tt } });
}

function worship() {
  const snap = meta(save).snap, plan = planOf(save.replace(/_y\d+\.txt$/, '.js'));
  const then = meta(save.replace(/_y200\.txt$/, '_y300.txt')).snap;
  const a = M.avaliar(snap, plan, { nunca: true }, { anos: 100, window: 24 });
  out({ save: path.basename(save), model: a.sim.worship, real: then.religiao.worship, from: snap.religiao.worship, k: Math.floor(a.sim.k), realK: then.vila.gatinhos });
}

function cases() {
  const snap = meta(save).snap, plan = planOf(save.replace(/_y\d+\.txt$/, '.js'));
  const a = X.advise(snap, plan), at130 = m => m.k130 !== undefined;
  const rows = [22, 30].map(window => {
    const run = X.yearsToTT({ snap }, plan, 5, X.CHOICES[a.choice], { window });
    const row = { window, years: run.years, E: run.E };
    if (run.reached) {
      // the same number of years resetting every time the game has 130 kittens
      const base = X.yearsToTT({ snap }, plan, Infinity, at130, { window, horizon: run.years, resets: Infinity });
      Object.assign(row, { base: base.E, baseResets: base.log.length - 1 });
    }
    const ref = [at130, null].map(when => X.yearsToTT({ snap }, plan, 5, when, { window }).years).filter(y => y !== null);
    row.ref = ref.length ? Math.min(...ref) : null;
    return row;
  });
  out({ save: path.basename(save), k: snap.vila.gatinhos, advice: a.advice, choice: a.choice, D: a.D, R: a.R, rows });
}

(async () => { await ({ formula, noise, worship, cases })[mode](); })().catch(e => { process.stderr.write(e.stack + '\n'); process.exit(1); });
