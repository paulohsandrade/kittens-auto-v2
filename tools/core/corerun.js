// native-sim P7a: one full game on the plain-Node core with the real, unpatched kittens-auto.js.
// Same arguments and JSON output as `kg.py --json`; one process = one game.
// Usage: node tools/core/corerun.js [--ticks N] [--seed S] [--load SAVE] [--save-out F] [--settings JSON]
//        [--script FILE]  (another version of kittens-auto.js, for same_game.py)
//        [--eval JS] [--log N] [--cycle-every 20] [--no-script] [--engine fast|ref] [--fast-core]
//        [--stop-kittens N]  (end the game at the first cycle boundary with N or more kittens; 0 = off)
//        [--stop-when NAME[,NAME]]  (end the game once every named goal of STOP is reached; --ticks stays as the ceiling)
//        [--wake N]  (P8: run the script only on change, at least every N ticks; 0 = off)
//        [--snap-years 300,500 --snap JS]  (evaluate the read-only JS when each of those years starts)
//        [--reset-out F]  (goal reached: the game's own reset, the next game's save goes to F; load it in a new process)
//        [--scenario NAME]  (tools/harness/scenarios/NAME.js, several with commas, run after load and before the script, as in kg.py)
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..');
const KEY = 'com.nuclearunicorn.kittengame.savedata';
const write = process.stdout.write.bind(process.stdout);

// --stop-when: read-only goals of each phase; several names separated by commas = all of them
const STOP = {
  navigation: g => g.science.get('navigation').researched,
  titanium: g => g.resPool.get('titanium').value > 0 && g.workshop.get('goldOre').researched && g.stats.getStat('totalTrades').val >= 1,
  ironwood: g => g.workshop.get('ironwood').researched,
  concrete: g => g.workshop.get('concreteHuts').researched,
  k130: g => g.village.getKittens() >= 130,
  rocketry: g => g.science.get('rocketry').researched,
  outpost: g => g.space.getBuilding('moonOutpost').val > 0,
  metaphysics: g => g.science.get('metaphysics').researched,
  moonMission: g => g.space.getProgram('moonMission').val > 0,
};

function parse(argv) {
  const a = { ticks: 10000, seed: 1, load: '', 'save-out': '', settings: '{}', eval: '', log: 15, 'cycle-every': 20, 'no-script': false, engine: 'fast', scenario: '', wake: 0, 'stop-kittens': 0, 'stop-when': '', 'fast-core': false, 'snap-years': '', snap: '', script: '', 'reset-out': '', 'script-reset': false, 'stall-years': 0, 'stall-until': 0, 'save-years': '', 'save-years-out': '' };
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i].replace(/^--/, '');
    if (!argv[i].startsWith('--') || !(k in a)) throw new Error('unknown argument ' + argv[i]);
    if (typeof a[k] === 'boolean') a[k] = true;
    else a[k] = typeof a[k] === 'number' ? Number(argv[++i]) : argv[++i];
  }
  return a;
}

// runner progress bar: the same <pid>.json that progress.Writer writes for kg.py
function progress(seed, ticks) {
  const dir = process.env.KA_PROGRESS;
  if (!dir) return () => {};
  const file = path.join(dir, `${process.pid}-${seed}.json`), start = Date.now() / 1000;
  let last = 0;
  return (done, year, end) => {
    const now = Date.now() / 1000;
    if (!end && now - last < 3) return;
    last = now;
    try {
      fs.mkdirSync(dir, { recursive: true });
      if (end && !fs.existsSync(path.join(dir, 'plan.json'))) { fs.rmSync(file, { force: true }); return; }
      fs.writeFileSync(file + '.tmp', JSON.stringify({ seed, part: process.env.KA_PART || '', ticks, done, year, start, updated: now }));
      fs.renameSync(file + '.tmp', file);
    } catch (e) { /* the bar is cosmetic */ }
  };
}

// same fields as kg.py __kgSnapshot
function snapshot(game, ka) {
  const r = n => { const x = game.resPool.get(n); return x ? Math.round(x.value) : 0; };
  const bld = {}, jobs = {};
  for (const b of game.bld.buildingsData) if (b.val > 0) bld[b.name] = b.val;
  for (const j of game.village.jobs) if (j.value > 0) jobs[j.name] = j.value;
  return {
    year: game.calendar.year, season: game.calendar.season, day: Math.floor(game.calendar.day),
    kittens: game.village.getKittens(), maxKittens: game.village.maxKittens, deaths: game.deadKittens,
    catnip: r('catnip'), catnipMax: Math.round(game.resPool.get('catnip').maxValue),
    wood: r('wood'), minerals: r('minerals'), science: r('science'), iron: r('iron'),
    techs: game.science.techs.filter(t => t.researched).map(t => t.name),
    bld, jobs, happy: Math.round(game.village.happiness * 100) / 100,
    target: ka && ka.state.target ? ka.state.target.name : null,
  };
}

// what the next game keeps, read before any reset
function carry(game) {
  const v = n => game.resPool.get(n).value;
  return {
    paragon: v('paragon'), burned: v('burnedParagon'), karma: v('karma'), tt: game.religion.transcendenceTier,
    epiphany: game.religion.faithRatio, worship: game.religion.faith, resets: game.stats.getStat('totalResets').val,
    perks: game.prestige.perks.filter(p => p.researched).map(p => p.name),
  };
}

// the game's own reset; the next game must be loaded by a new process (this one stays paused)
function resetGame(game, file, byScript) {
  delete game.save;            // the no-op of main(): _resetInternal saves first and reads that save back
  const before = { paragonBefore: game.resPool.get('paragon').value, paragonGain: game.getResetPrestige().paragonPoints };
  if (!byScript) {             // the script's game.reset() already did this
    game.challenges.onRunReset();
    for (const c of game.challenges.challenges) c.pending = false;
  }
  game._resetInternal();
  fs.writeFileSync(file, global.LCstorage[KEY]);
  return before;
}

async function main() {
  const a = parse(process.argv.slice(2));
  if (a['script-reset'] && !a['reset-out']) throw new Error('--script-reset needs --reset-out');
  if (a['reset-out'] && !a['script-reset'] && !a['stop-kittens'] && !a['stop-when']) throw new Error('--reset-out needs --stop-kittens or --stop-when');
  const t0 = Date.now();
  const errors = [];
  console.log = console.info = console.warn = () => {};
  console.error = (...x) => { const s = x.map(y => (y && y.stack) || String(y)).join(' '); if (s.includes('[KG Auto]')) errors.push(s.slice(0, 300)); };
  if (a['fast-core']) process.env.KG_FAST_CORE = '1';   // read by loadgame.js
  const { boot } = require('./l2'), cap = require('./l5cap');
  const { game, load } = boot();
  Math.random = cap.rng(a.seed);          // one stream for game and script, as in kg.py
  load(a.load || '-');
  cap.settleLoad(game);
  cap.installDom(game);
  // Dec 15-31 the game gives a free elderBox (+10 happiness). Never let the PC date change a result: off unless KA_ELDERMASS=1.
  game.isEldermass = () => process.env.KA_ELDERMASS === '1';
  game.checkEldermass();                  // the browser's UI does this
  game.save = () => {};
  for (const n of a.scenario.split(',').filter(Boolean)) new Function('game', fs.readFileSync(path.join(ROOT, 'tools', 'harness', 'scenarios', n + '.js'), 'utf8'))(game);
  const startDeaths = snapshot(game).deaths;

  let ka = null;
  if (!a['no-script']) {
    global.KGA_MANUAL = true;             // the script does not start its own timer
    localStorage.setItem('kgAuto.settings.v2', JSON.stringify(Object.assign({ enabled: true }, JSON.parse(a.settings))));
    new Function(fs.readFileSync(a.script || path.join(ROOT, 'kittens-auto.js'), 'utf8'))();
    // a browser keeps localStorage over a reload: the script's progress travels next to the save (F.ls)
    if (a.load && fs.existsSync(a.load + '.ls')) localStorage.setItem('kgAuto.progress', fs.readFileSync(a.load + '.ls', 'utf8'));
    for (let i = 0; i < 100 && !global.kgAuto; i++) await new Promise(r => setTimeout(r, 50));
    ka = global.kgAuto;
    if (!ka) throw new Error('kgAuto not ready');
  }

  const integ = a.engine === 'ref' ? null : require('./integrate').createIntegrator(game);
  const every = a['cycle-every'];
  let cycleMs = 0, cycles = 0, recalcMs = 0, depth = 0, inCycle = false;
  // the game's own recalculation (triggered by purchases) is timed apart from the script
  for (const name of ['updateCaches', 'calculateAllEffects', 'upgrade', 'unlock', 'render']) {
    const orig = game[name];
    game[name] = function () {
      if (!inCycle || depth) return orig.apply(this, arguments);
      depth++;
      const c = process.hrtime.bigint();
      try { return orig.apply(this, arguments); } finally { depth--; recalcMs += Number(process.hrtime.bigint() - c) / 1e6; }
    };
  }
  const waker = ka && a.wake > 0 ? require('./wake').createWaker(game, ka, a.wake) : null;
  const start = Date.now();
  const prog = progress(a.seed, a.ticks);
  const stopAt = a['stop-kittens'];
  const stops = a['stop-when'].split(',').filter(Boolean).map(n => { if (!STOP[n]) throw new Error('unknown --stop-when ' + n); return STOP[n]; });
  let stopped = false, goal = false;
  let done = 0;
  const snapAt = a['snap-years'].split(',').filter(Boolean).map(Number), snaps = [];
  const snapFn = a.snap ? new Function('game', 'return (' + a.snap + ')') : null;
  let asked = false;           // --script-reset: there is no page to reload, the script's request ends the run
  if (a['script-reset']) game.resetAutomatic = () => { asked = true; };
  // the game's own save (stubbed during the run) plus the script's progress next to it
  const writeSave = file => {
    const stub = game.save;
    delete game.save; game.save(); game.save = stub;
    fs.writeFileSync(file, global.LCstorage[KEY]);
    const p = localStorage.getItem('kgAuto.progress');
    if (p) fs.writeFileSync(file + '.ls', p); else fs.rmSync(file + '.ls', { force: true });
  };
  if (a['save-years'] && !a['save-years-out']) throw new Error('--save-years needs --save-years-out');
  const saveAt = a['save-years'].split(',').filter(Boolean).map(Number).sort((x, y) => x - y);
  // stall: N years without a new maximum of kittens, while the maximum is still below K
  let best = game.village.getKittens(), since = game.calendar.year, stall = null;
  for (let i = 0; i < a.ticks;) {
    const step = Math.min(every - (i % every), a.ticks - i);
    if (integ) integ.run(step); else for (let n = 0; n < step; n++) game.tick();
    i += step;
    done = i;
    if (ka && i % every === 0 && (!waker || waker.wake(i))) { const c = process.hrtime.bigint(); inCycle = true; ka.cycle(); inCycle = false; cycleMs += Number(process.hrtime.bigint() - c) / 1e6; cycles++; if (waker) waker.done(); }
    if (asked) { goal = true; break; }
    if (i % 2000 < every) prog(i, game.calendar.year);
    while (snapFn && snapAt.length && game.calendar.year >= snapAt[0]) { snapAt.shift(); snaps.push(snapFn(game)); }
    if (stopAt && game.village.getKittens() >= stopAt) { goal = true; break; }
    if (stops.length && i % every === 0 && stops.every(f => f(game))) { stopped = goal = true; break; }
    while (saveAt.length && game.calendar.year >= saveAt[0]) writeSave(`${a['save-years-out']}_y${saveAt.shift()}.txt`);
    if (a['stall-years']) {
      const k = game.village.getKittens(), year = game.calendar.year;
      if (k > best) { best = k; since = year; }
      else if (best < a['stall-until'] && year - since >= a['stall-years']) { stopped = 'stall'; stall = { year, kittens: k, best, since }; break; }
    }
  }
  prog(a.ticks, game.calendar.year, true);
  const ticksMs = Date.now() - start;

  const out = snapshot(game, ka);
  const evald = a.eval ? JSON.stringify(new Function('game', 'return (' + a.eval + ')')(game)) : null;
  const log = ka ? ka.logLines.slice(0, a.log) : [];
  if (a['save-out']) writeSave(a['save-out']);
  if (snapFn) snaps.push(snapFn(game));   // and once at the end
  // the script's closing, only when the reset below really happens
  if (a['reset-out'] && !a['script-reset'] && goal && ka && ka.closeRun) {
    const c = ka.closeRun(true);
    out.closing = { steps: c.steps, ttBefore: c.ttBefore, ttAfter: c.ttAfter };
  }
  out.carry = carry(game);
  // last: the reset changes the game in memory
  if (a['reset-out']) {
    const f = a['reset-out'];
    if (goal) {
      const p = localStorage.getItem('kgAuto.progress');
      out.reset = Object.assign({ done: true, why: null, by: a['script-reset'] ? 'script' : 'corerun' }, resetGame(game, f, a['script-reset']));
      if (p) fs.writeFileSync(f + '.ls', p); else fs.rmSync(f + '.ls', { force: true });
    } else {
      fs.rmSync(f, { force: true }); fs.rmSync(f + '.ls', { force: true });
      out.reset = { done: false, why: a['script-reset'] ? 'script did not ask' : 'meta não atingida',paragonBefore: out.carry.paragon, paragonGain: 0 };
    }
  }
  Object.assign(out, {
    snaps,
    scriptVersion: ka ? ka.VERSION : null, startDeaths, errors: errors.slice(0, 5), log, eval: evald,
    timing: { ticksMs, cycleMs: Math.round(cycleMs - recalcMs), recalcMs: Math.round(recalcMs),totalMs: Date.now() - t0, ticksPerS: Math.round(done * 1000 / Math.max(1, ticksMs)) },
    ticksRun: done, stopped, stall,
  });
  if (waker) Object.assign(out, { wake: { max: a.wake, cycles, why: waker.why, deadKittens: game.deadKittens } });
  write(JSON.stringify(out) + '\n', () => process.exit(0));
}

main().catch(e => { process.stderr.write(e.stack + '\n'); process.exit(1); });
