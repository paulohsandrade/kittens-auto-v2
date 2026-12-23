// L3 (native-sim plan §2): village. Reference = one game.tick() per tick, events off; the integrator must give the
// same kittens, deaths, jobs and leader (exact) and the same exp/skills/happiness (<=1e-6).
// Usage: node tools/core/l3.js    (cases in parallel, fresh process per case and side)
const path = require('path'), os = require('os'), cp = require('child_process');
const { boot } = require('./l2');
const ROOT = path.resolve(__dirname, '../..');
const SNAPS = [10, 500, 1000, 2000, 4000];
const save = (s, y) => y ? path.join(ROOT, 'tools/harness/saves/local', `long-s${s}`, `y${y}.txt`) : '-';

function refresh(game) { game.village.updateHappines(); game.village.updateResourceProduction(); game.updateCaches(); }
function huts(game, n) { const h = game.bld.get('hut'); h.val += n; h.on += n; h.unlocked = true; game.updateCaches(); game.village.maxKittens = Math.floor(game.getEffect('maxKittens')); }
function full(game, name) { const r = game.resPool.get(name); r.unlocked = true; r.value = r.maxValue || 1e6; }
function move(game, n) { // n kittens from the biggest job to the next job in the list
  const v = game.village, open = v.jobs.filter(j => j.unlocked && j.name !== 'engineer');
  const from = open.reduce((a, b) => b.value > a.value ? b : a), to = open[(open.indexOf(from) + 1) % open.length];
  const k = Math.min(n, from.value);
  if (k > 0) { v.sim.removeJob(from.name, k); v.assignJob(to, k); }
}
function lead(game, i) { const k = game.village.sim.kittens; game.village.makeLeader(k[i % k.length]); game.village.updateResourceProduction(); }

// name -> [seed, year, setup(game), { tick: action(game) }]
const CASES = {
  plain50: [1, 50], plain300: [2, 300], plain500: [3, 500],
  freshArrivals: [1, 0, g => { huts(g, 4); full(g, 'catnip'); refresh(g); }],
  arrivals: [1, 300, g => { huts(g, 6); refresh(g); }],
  festival: [1, 300, g => { huts(g, 6); g.calendar.festivalDays = 30; refresh(g); }],
  jobs: [1, 300, null, { 3: g => move(g, 5), 103: g => move(g, 12), 1207: g => move(g, 1), 2500: g => move(g, 20) }],
  jobsRegister: [2, 200, g => { g.workshop.get('register').researched = true; lead(g, 0); refresh(g); }, { 55: g => move(g, 8), 1500: g => move(g, 8) }],
  leader: [1, 300, g => { g.science.get('civil').researched = true; lead(g, 0); refresh(g); }, { 7: g => lead(g, 3), 1111: g => lead(g, 40) }],
  neural: [1, 400, g => { g.workshop.get('neuralNetworks').researched = true; refresh(g); }, { 900: g => move(g, 6) }],
  starve: [1, 300, g => { g.calendar.season = 3; g.calendar.weather = 'cold'; g.village.clearJobs(true); g.resPool.get('catnip').value = 100; refresh(g); }],
  starveLater: [2, 100, g => { g.village.clearJobs(true); g.resPool.get('catnip').value = 3000; refresh(g); }],
  overcrowd: [1, 300, g => { const h = g.bld.get('hut'); h.on = Math.max(0, h.on - 5); g.updateCaches(); g.village.maxKittens = Math.floor(g.getEffect('maxKittens')); refresh(g); }],
};

function child(side, kase) {
  const { game, load } = boot();
  const [s, y, setup, events = {}] = CASES[kase];
  const log = console.log; console.log = console.warn = () => {};
  load(save(s, y));
  if (setup) setup(game);
  const integ = side === 'int' ? require('./integrate').createIntegrator(game) : null;
  const run = n => { if (integ) integ.run(n); else for (let i = 0; i < n; i++) game.tick(); };
  const v = game.village;
  const snap = () => ({
    exact: {
      kittens: v.getKittens(), deaths: game.deadKittens, leader: v.sim.kittens.indexOf(v.leader),
      jobs: v.jobs.map(j => `${j.name}=${j.value}`).join(),
      who: v.sim.kittens.map(k => `${k.name} ${k.surname} ${k.job || '-'} ${k.trait && k.trait.name} ${k.rank || 0} ${!!k.isLeader}`).join(';'),
    },
    near: Object.assign({ happiness: v.happiness, progress: v.sim.nextKittenProgress },
      ...v.sim.kittens.map((k, i) => Object.assign({ [`k${i}.exp`]: k.exp || 0 },
        ...Object.keys(k.skills).map(n => ({ [`k${i}.${n}`]: k.skills[n] }))))),
  });
  const marks = [...new Set(SNAPS.concat(Object.keys(events).map(Number)))].sort((a, b) => a - b);
  const snaps = {}; let done = 0;
  for (const m of marks) {
    run(m - done); done = m;
    if (SNAPS.includes(m)) snaps[m] = snap();
    if (events[m]) events[m](game);
  }
  log(JSON.stringify({ snaps }));
}

function compare(ref, int) {
  let worst = 0;
  for (const t of SNAPS) {
    const a = int.snaps[t], b = ref.snaps[t];
    for (const k in b.exact) if (a.exact[k] !== b.exact[k]) {
      const x = String(a.exact[k]).split(/[;,]/), y = String(b.exact[k]).split(/[;,]/), i = y.findIndex((v, j) => v !== x[j]);
      return { worst, bad: `tick ${t} ${k}${y.length > 1 ? `[${i}]` : ''}: ${x[i]} vs ${y[i]}` };
    }
    for (const k of new Set([...Object.keys(a.near), ...Object.keys(b.near)])) {
      const e = Math.abs((a.near[k] || 0) - (b.near[k] || 0)) / Math.max(Math.abs(b.near[k] || 0), 1);
      if (!(e <= 1e-6)) return { worst, bad: `tick ${t} ${k}: ${a.near[k]} vs ${b.near[k]}` };
      worst = Math.max(worst, e);
    }
  }
  return { worst };
}

async function main() {
  const spawn = args => new Promise((res, rej) => cp.execFile(process.execPath, [__filename, 'child', ...args], { maxBuffer: 1 << 28 },
    (e, out, err) => e ? rej(new Error((err || e.message).slice(-400))) : res(JSON.parse(out.trim().split('\n').pop()))));
  const names = Object.keys(CASES), got = {}, jobs = names.flatMap(n => [[n, 'ref'], [n, 'int']]);
  let next = 0;
  await Promise.all(Array.from({ length: Math.max(1, os.cpus().length - 2) }, async () => {
    while (next < jobs.length) {
      const [n, side] = jobs[next++];
      got[n] = got[n] || {};
      try { got[n][side] = await spawn([side, n]); } catch (e) { got[n].err = e.message; }
    }
  }));
  const bad = []; let worst = 0, deaths = 0, born = 0;
  for (const n of names) {
    if (got[n].err) { bad.push(`${n} CRASH ${got[n].err.replace(/\s+/g, ' ')}`); continue; }
    const r = compare(got[n].ref, got[n].int), first = got[n].ref.snaps[10].exact, last = got[n].ref.snaps[4000].exact;
    worst = Math.max(worst, r.worst); deaths += last.deaths - first.deaths; born += Math.max(0, last.kittens - first.kittens);
    if (r.bad) bad.push(`${n} ${r.bad}`);
  }
  console.log(`L3 ${bad.length ? 'FAIL' : 'PASS'}: cases ${names.length - bad.length}/${names.length}; max err ${worst.toExponential(1)}; reference arrivals ${born}, deaths ${deaths}`);
  bad.forEach(l => console.log('  ' + l.slice(0, 220)));
  process.exit(bad.length ? 1 : 0);
}

if (process.argv[2] === 'child') child(...process.argv.slice(3)); else main();
