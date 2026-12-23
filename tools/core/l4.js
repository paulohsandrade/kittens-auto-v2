// L4 calendar part (native-sim plan §2): events on, seeded Math.random, 300 seeds x 1 year. Reference = one
// game.tick() per tick; the integrator must give the same event dates (exact) and the same means of every
// final value and event count (within 2 SE and +-3%).
// Actions part: the same, plus seeded player actions (craft, trade, hunt, praise, explore, observe) every
// ACT_EVERY ticks on both sides, from their own random stream.
// Usage: node tools/core/l4.js [SEEDS] [calendar|actions]   (default both; fresh process per seed and side, parallel)
//        node tools/core/l4.js child ref|int SEED calendar|actions
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const { boot } = require('./l2');
const ROOT = path.resolve(__dirname, '../..');
const TICKS = 4000, ACT_EVERY = 25;
const STATES = [];
for (const s of [1, 2, 3]) for (const y of [0, 50, 100, 200, 300, 400, 500, 600]) STATES.push([s, y]);

function rng(seed) { // mulberry32
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Player actions between ticks. All dice are rolled every time, so both sides draw the same numbers.
function act(game, roll, note) {
  const res = n => game.resPool.get(n).value, dip = game.diplomacy;
  const crafts = game.workshop.crafts.filter(c => c.unlocked), races = dip.races.filter(r => r.unlocked);
  const pick = (list, r) => list[Math.floor(r * list.length)];
  const d = Array.from({ length: 12 }, roll);
  if (d[0] < 0.5 && crafts.length) {
    const c = pick(crafts, d[1]);
    const n = Math.floor(d[2] * Math.min(...c.prices.map(p => res(p.name) / p.val)));
    if (n >= 1 && game.workshop.craft(c.name, n)) note(`craft:${c.name}`, n);
  }
  if (d[3] < 0.5 && races.length) {
    const r = pick(races, d[4]), gold = dip.getGoldCost(), mp = dip.getManpowerCost();
    const n = Math.floor(d[5] * Math.min(res(r.buys[0].name) / (r.buys[0].val * dip.getTradeVolume()),
      gold > 0 ? res('gold') / gold : 1e9, mp > 0 ? res('manpower') / mp : 1e9, 50));
    if (n >= 1) { dip.tradeMultiple(r, n); note(`trade:${r.name}`, n); }
  }
  if (d[6] < 0.2 && res('manpower') >= 100) { game.village.huntAll(); note('hunt', 1); }
  if (d[7] < 0.1 && res('faith') > 1) { game.religion.praise(); note('praise', 1); }
  if (d[8] < 0.1 && dip.hasUnlockedRaces() && res('manpower') >= 1000) {
    game.resPool.addResEvent('manpower', -1000);
    const race = dip.unlockRandomRace();
    if (race) note(`explore:${race.name}`, 1); else game.resPool.addResEvent('manpower', 1000);
  }
  if (d[9] < 0.7 && game.calendar.observeRemainingTime > 0) { game.calendar.observeHandler(); note('observe', 1); }
}

function child(side, seed, part) {
  seed = +seed;
  const { game, load } = boot();
  const [s, y] = STATES[seed % STATES.length];
  const log = console.log; console.log = console.warn = () => {};
  load(y ? path.join(ROOT, 'tools/harness/saves/local', `long-s${s}`, `y${y}.txt`) : '-');
  const cal = game.calendar;
  if (seed % 2) cal.festivalDays = 150;
  if (seed % 5 === 0 && y >= 100) game.workshop.get('seti').researched = true;
  if (seed % 7 === 0) cal.day = 0;                              // other phases of the season
  if (seed % 3 === 0 && y >= 100) {                             // no save has ziggurat units: ivory meteors, rifts, alicorns
    for (const z of game.religion.zigguratUpgrades) { z.val = z.on = 5; z.unlocked = true; }
    game.updateCaches();
  }
  game.village.updateHappines(); game.village.updateResourceProduction(); game.updateCaches();
  // two streams: the calendar has its own, so per-tick draws elsewhere (map fauna, badges) cannot shift it
  const calRng = rng(seed * 2654435761), other = rng(seed + 12345); let calls = 0;
  const calRandom = () => { calls++; return calRng(); };
  Math.random = other;
  for (const fn of ['tick', 'onNewDay', 'observeTimeout']) {
    const orig = cal[fn];
    cal[fn] = function () {
      const prev = Math.random; Math.random = calRandom;
      try { return orig.apply(this, arguments); } finally { Math.random = prev; }
    };
  }

  const events = [], date = () => `${cal.year}.${cal.season}.${Math.floor(cal.day)}`;
  const add = game.resPool.addResEvent;
  game.resPool.addResEvent = function (name, amt) {
    if (amt) events.push([date(), name, amt]);
    return add.apply(this, arguments);
  };
  const newSeason = cal.onNewSeason;
  cal.onNewSeason = function () { newSeason.apply(this, arguments); events.push([date(), `weather:${this.weather}`, 0]); };
  const newDay = cal.onNewDay;
  cal.onNewDay = function () {
    const f = this.festivalDays, o = this.observeRemainingTime;
    newDay.apply(this, arguments);
    if (f && !this.festivalDays) events.push([date(), 'festivalEnd', 0]);
    if (this.observeRemainingTime > o) events.push([date(), 'astroEvent', 0]);
  };

  const integ = side === 'int' && require('./integrate').createIntegrator(game);
  const run = integ ? n => integ.run(n) : n => { for (let i = 0; i < n; i++) game.tick(); };
  if (part === 'actions') {
    const roll = rng(seed + 777), actRandom = rng(seed * 31 + 5);
    for (let t = 0; t < TICKS; t += ACT_EVERY) {
      run(ACT_EVERY);
      Math.random = actRandom;
      try { act(game, roll, (name, n) => events.push([date(), `act:${name}`, n])); } finally { Math.random = other; }
    }
  } else run(TICKS);

  const end = { kittens: game.village.getKittens(), deaths: game.deadKittens, year: cal.year, season: cal.season,
    day: cal.day, worship: game.religion.faith, races: game.diplomacy.races.filter(r => r.unlocked).length, festivalDays: cal.festivalDays, observe: cal.observeRemainingTime, crypto: cal.cryptoPrice, rngCalls: calls };
  for (const r of game.resPool.resources) end[r.name] = r.value;
  log(JSON.stringify({ events, end }));
}

const dates = o => o.events.map(e => `${e[0]} ${e[1]}`);
// per-seed values that go into the means: final values plus count and total of every event kind
function values(o) {
  const out = Object.assign({}, o.end);
  for (const [, name, amt] of o.events) { out[`n:${name}`] = (out[`n:${name}`] || 0) + 1; out[`sum:${name}`] = (out[`sum:${name}`] || 0) + amt; }
  return out;
}

async function main(n, part) {
  const spawn = args => new Promise((res, rej) => cp.execFile(process.execPath, [__filename, 'child', ...args], { maxBuffer: 1 << 28 },
    (e, out, err) => e ? rej(new Error((err || e.message).slice(-400))) : res(JSON.parse(out.trim().split('\n').pop()))));
  const got = Array.from({ length: n }, () => ({})), jobs = [];
  for (let i = 0; i < n; i++) jobs.push([i, 'ref'], [i, 'int']);
  let next = 0;
  await Promise.all(Array.from({ length: Math.max(1, os.cpus().length - 2) }, async () => {
    while (next < jobs.length) {
      const [i, side] = jobs[next++];
      try { got[i][side] = await spawn([side, String(i + 1), part]); } catch (e) { got[i].err = e.message; }
    }
  }));
  const bad = [], vals = { ref: [], int: [] }, counts = {};
  let sameDates = 0;
  got.forEach((g, i) => {
    const [s, y] = STATES[(i + 1) % STATES.length], id = `seed ${i + 1} (s${s}y${y})`;
    if (g.err) return bad.push(`${id} CRASH ${g.err.replace(/\s+/g, ' ')}`);
    const a = dates(g.int), b = dates(g.ref);
    let j = 0; while (j < b.length && a[j] === b[j]) j++;
    if (j === b.length && a.length === b.length) sameDates++;
    else bad.push(`${id} event ${j}: ${a[j]} vs ${b[j]} (rng ${g.int.end.rngCalls} vs ${g.ref.end.rngCalls})`);
    vals.ref.push(values(g.ref)); vals.int.push(values(g.int));
    for (const [, name] of g.ref.events) counts[name] = (counts[name] || 0) + 1;
  });
  const keys = new Set(); vals.ref.concat(vals.int).forEach(v => Object.keys(v).forEach(k => keys.add(k)));
  const off = []; const m = vals.ref.length;
  for (const k of keys) {
    const mean = list => list.reduce((t, v) => t + (v[k] || 0), 0) / m;
    const a = mean(vals.int), b = mean(vals.ref);
    const se = Math.sqrt(vals.ref.reduce((t, v) => t + ((v[k] || 0) - b) ** 2, 0) / Math.max(m - 1, 1) / m);
    const d = Math.abs(a - b);
    if (d > 1e-9 && !(d <= 2 * se && d <= 0.03 * Math.abs(b))) off.push([d / Math.max(Math.abs(b), 1e-9), `${k}: mean ${a} vs ${b} (se ${se.toPrecision(3)})`]);
  }
  off.sort((x, y) => y[0] - x[0]);
  const ok = !bad.length && !off.length;
  console.log(`L4 ${part} ${ok ? 'PASS' : 'FAIL'}: event dates exact ${sameDates}/${n}; means off ${off.length}/${keys.size}`);
  console.log('  reference events: ' + Object.entries(counts).map(([k, v]) => `${k} ${v}`).join(', '));
  bad.slice(0, 10).concat(off.slice(0, 10).map(o => o[1])).forEach(l => console.log('  ' + l.slice(0, 220)));
  return ok;
}

if (process.argv[2] === 'child') child(...process.argv.slice(3));
else (async () => {
  let ok = true;
  for (const part of process.argv[3] ? [process.argv[3]] : ['calendar', 'actions']) ok = await main(+process.argv[2] || 300, part) && ok;
  process.exit(ok ? 0 : 1);
})();
