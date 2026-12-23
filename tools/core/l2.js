// L2 (native-sim plan §2): reference = one game.tick() per tick, no script, events off; the integrator
// (integrate.js) must match it: <=1e-6 at tick 10, <=1e-3 at ticks 1000/4000, fresh process per state and side.
// Usage: node tools/core/l2.js            (parent: 24 states + L2x cases, parallel)
//        node tools/core/l2.js ref        (reference self-test only: repeat and used-game identical)
//        node tools/core/l2.js speed      (integrator ticks/s after warm-up, 24 states x 10 years, one at a time)
//        node tools/core/l2.js child ref|int|speed SAVE|- [PREVSAVE|-] [CASE]
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const ROOT = path.resolve(__dirname, '../..');
const SNAPS = [10, 1000, 4000];

// L2x: paths the 24 states miss, applied to s1y300 after load (same on both sides).
const CASES = {
  room(game) { const h = game.bld.get('hut'); h.val += 3; h.on += 3; game.updateCaches(); },
  festival(game) { game.calendar.festivalDays = 50; game.village.updateHappines(); game.village.updateResourceProduction(); game.updateCaches(); },
  engineers(game) {
    for (const j of game.village.jobs) if (j.name !== 'engineer' && j.value >= 5) { game.village.sim.removeJob(j.name, 5); break; }
    for (let i = 0; i < 5; i++) game.village.assignJob(game.village.getJob('engineer'), 1);
    for (const name of ['beam', 'manuscript']) {
      const craft = game.workshop.getCraft(name);
      if (game.village.sim.assignCraftJob(craft)) craft.value++;
    }
    game.village.updateResourceProduction(); game.updateCaches();
  },
  lowinput(game) { game.resPool.get('wood').value = 1; game.resPool.get('coal').value = 0.5; game.resPool.get('oil').value = 0.01; },
  wintercatnip(game) { game.calendar.season = 3; game.calendar.weather = 'cold'; game.resPool.get('catnip').value = 100;
    game.village.updateResourceProduction(); game.updateCaches(); },
  calciner(game) { converters(game, ['calciner']); },
  mint(game) { converters(game, ['mint']); },
  magneto(game) { converters(game, ['magneto']); },
  reactor(game) { converters(game, ['reactor']); },
  allconv(game) { converters(game, ['calciner', 'mint', 'magneto', 'reactor']); },
  steel(game) { game.workshop.get('steelPlants').researched = true; converters(game, ['calciner']); },
};

function converters(game, names) {
  for (const name of names) { const b = game.bld.get(name); b.val = b.on = 5; b.unlocked = true; }
  for (const name of ['minerals', 'oil', 'coal', 'iron', 'gold', 'manpower', 'uranium', 'thorium']) {
    const r = game.resPool.get(name); r.unlocked = true; r.value = Math.max(r.value, r.maxValue ? r.maxValue / 2 : 10000);
  }
  game.calculateAllEffects(); game.village.updateResourceProduction(); game.updateCaches();
}

// plain-Node game with events off and a deterministic loader (shared with l3.js)
function boot() {
  const { game, LCstorage } = require('./loadgame');
  const KEY = 'com.nuclearunicorn.kittengame.savedata';
  Math.random = () => 0.999999;                               // events off
  game.time.calculateRedshift = () => {};                     // offline progress depends on the wall clock
  game.msg = () => ({});
  const load = file => {
    if (file && file !== '-') { LCstorage[KEY] = fs.readFileSync(file, 'utf8').trim(); if (game.load() === false) throw new Error('load failed: ' + file); }
    else { game.resetState(); game.calculateAllEffects(); }
    for (const b of game.bld.buildingsData) game.bld.getBuildingExt(b.name)._metaCache = null;
    game.workshop.fastforward(0);                             // recompute workshop caps left over from the previous save
    for (let i = 0; i < 2; i++) { game.village.updateHappines(); game.village.updateResourceProduction(); game.updateCaches(); }
    game.ticks = 0;
    game.timer.handlers = game.timer.handlers.filter(h => h.frequency < 300);   // network/heartbeat
    for (const h of game.timer.handlers) h.phase = 0;
    game.ticksBeforeSave = Infinity;
  };
  return { game, load };
}

function child(side, save, prev, kase) {
  const { game, load } = boot();
  let integ = null;
  const run = n => { if (integ) integ.run(n); else for (let i = 0; i < n; i++) game.tick(); };
  const snap = () => {
    const res = {}; for (const r of game.resPool.resources) res[r.name] = r.value;
    return { res, misc: { kittens: game.village.getKittens(), deaths: game.deadKittens, day: game.calendar.day,
      season: game.calendar.season, year: game.calendar.year, pollution: game.bld.cathPollution } };
  };
  const log = console.log; console.log = console.warn = () => {};
  if (prev && prev !== '-') { load(prev); run(1000); }
  load(save);
  if (kase) CASES[kase](game);
  if (side !== 'ref') integ = require('./integrate').createIntegrator(game);
  if (side === 'speed') {
    run(4000);                                                // warm-up
    const from = process.hrtime.bigint(), before = Object.assign({}, integ.stats);
    run(40000);
    const tps = 40000 / (Number(process.hrtime.bigint() - from) / 1e9);
    return log(JSON.stringify({ tps, why: integ.stats.why, slow: integ.stats.slow - before.slow, light: integ.stats.light - before.light, refreshes: integ.stats.refreshes - before.refreshes, realTicks: integ.stats.realTicks - before.realTicks }));
  }
  const snaps = {}; const t0 = process.hrtime.bigint();
  let done = 0;
  for (const s of SNAPS) { run(s - done); done = s; snaps[s] = snap(); }
  const tps = done / (Number(process.hrtime.bigint() - t0) / 1e9);
  log(JSON.stringify({ snaps, tps, stats: integ && integ.stats }));
}

function diff(a, b) {
  for (const t of SNAPS) for (const g of ['res', 'misc']) for (const k in a.snaps[t][g])
    if (!Object.is(a.snaps[t][g][k], b.snaps[t][g][k])) return `tick ${t} ${k}: ${a.snaps[t][g][k]} vs ${b.snaps[t][g][k]}`;
  return null;
}

// worst relative error per snapshot: { 10: [err, what], ... }
function errors(ref, int) {
  const out = {};
  for (const t of SNAPS) {
    let worst = [0, ''];
    for (const g of ['res', 'misc']) for (const k in ref.snaps[t][g]) {
      const a = int.snaps[t][g][k], b = ref.snaps[t][g][k];
      const e = Object.is(a, b) ? 0 : Math.abs(a - b) / Math.max(Math.abs(b), 1e-3);
      if (!(e <= worst[0])) worst = [e, `${k} ${a} vs ${b}`];
    }
    out[t] = worst;
  }
  return out;
}

async function main(mode) {
  const refOnly = mode === 'ref';
  const states = [];
  for (const s of [1, 2, 3]) for (const y of [0, 50, 100, 200, 300, 400, 500, 600]) {
    const f = y ? path.join(ROOT, 'tools/harness/saves/local', `long-s${s}`, `y${y}.txt`) : '-';
    if (y && !fs.existsSync(f)) throw new Error('missing save ' + f);
    states.push({ id: `s${s}y${y}`, file: f, y });
  }
  const spawn = args => new Promise((res, rej) => cp.execFile(process.execPath, [__filename, 'child', ...args], { maxBuffer: 1 << 26 },
    (e, out, err) => e ? rej(new Error((err || e.message).slice(-400))) : res(JSON.parse(out.trim().split('\n').pop()))));
  if (mode === 'speed') {
    const out = [];
    for (const st of states) out.push(await spawn(['speed', st.file]));
    const v = out.map(o => o.tps).sort((a, b) => a - b), sum = k => out.reduce((n, o) => n + o[k], 0);
    console.log(`L2 SPEED: ticks/s median ${Math.round(v[v.length >> 1])}, slowest ${Math.round(v[0])}; ticks/refresh ${(40000 * out.length / sum('refreshes')).toFixed(1)}; realTicks ${sum('realTicks')}`);
    return;
  }
  const jobs = [];
  states.forEach((st, i) => {
    const other = states[(i + 11) % states.length].file;     // another year and seed
    if (refOnly) jobs.push([st, 'a', ['ref', st.file]], [st, 'b', ['ref', st.file]], [st, 'used', ['ref', st.file, other]]);
    else jobs.push([st, 'a', ['ref', st.file]], [st, 'int', ['int', st.file]]);
  });
  if (!refOnly) for (const kase in CASES) {
    const st = { id: `x-${kase}`, x: true }, f = states.find(s => s.id === 's1y300').file;
    states.push(st);
    jobs.push([st, 'a', ['ref', f, '-', kase]], [st, 'int', ['int', f, '-', kase]]);
  }
  let next = 0;
  await Promise.all(Array.from({ length: Math.max(1, os.cpus().length - 2) }, async () => {
    while (next < jobs.length) {
      const [st, key, args] = jobs[next++];
      try { st[key] = await spawn(args); } catch (e) { st.err = e.message; }
    }
  }));
  const bad = [];
  for (const st of states) if (st.err) bad.push(`${st.id} CRASH ${st.err.replace(/\s+/g, ' ')}`);
  const ok = states.filter(s => !s.err);
  const tps = ok.map(s => s.a.tps).sort((a, b) => a - b);
  if (refOnly) {
    let same = 0, used = 0;
    for (const st of ok) {
      const d1 = diff(st.a, st.b), d2 = diff(st.a, st.used);
      if (d1) bad.push(`${st.id} repeat: ${d1}`); else same++;
      if (d2) bad.push(`${st.id} used-game: ${d2}`); else used++;
    }
    console.log(`L2 REF ${bad.length ? 'FAIL' : 'PASS'}: repeat identical ${same}/${states.length}, used-game identical ${used}/${states.length};` +
      ` real ticks/s median ${Math.round(tps[tps.length >> 1])}, slowest ${Math.round(tps[0])}`);
  } else {
    const max = { 10: 0, 1000: 0, 4000: 0 }; let pass = 0, passX = 0, real = 0, refreshes = 0, ticks = 0;
    for (const st of ok) {
      const e = errors(st.a, st.int);
      const fail = SNAPS.filter(t => !(e[t][0] <= (t === 10 ? 1e-6 : 1e-3)));
      if (!st.x) { real += st.int.stats.realTicks; for (const t of SNAPS) max[t] = Math.max(max[t], e[t][0]); }
      refreshes += st.int.stats.refreshes; ticks += st.int.stats.ticks;
      if (!st.x && st.int.stats.realTicks) bad.push(`${st.id} realTicks ${st.int.stats.realTicks}`);
      if (fail.length) bad.push(`${st.id} tick ${fail[0]} err ${e[fail[0]][0].toExponential(1)}: ${e[fail[0]][1]}`);
      else if (st.x) passX++; else pass++;
    }
    const itps = ok.map(s => s.int.tps).sort((a, b) => a - b);
    const nx = states.filter(s => s.x).length;
    console.log(`L2 ${bad.length ? 'FAIL' : 'PASS'}: states ${pass}/${states.length - nx}, cases ${passX}/${nx}; max err` +
      SNAPS.map(t => ` t${t} ${max[t].toExponential(1)}`).join('') + `; realTicks ${real}; ticks/refresh ${(ticks / refreshes).toFixed(1)};` +
      ` ticks/s median ${Math.round(itps[itps.length >> 1])} (real ${Math.round(tps[tps.length >> 1])})`);
  }
  bad.slice(0, 15).forEach(l => console.log('  ' + l.slice(0, 200)));
  process.exit(bad.length ? 1 : 0);
}

module.exports = { boot };
if (require.main !== module) { /* required by l3.js */ } else if (process.argv[2] === 'child') child(...process.argv.slice(3)); else main(process.argv[2]);
