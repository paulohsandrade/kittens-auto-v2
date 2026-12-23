// Diagnostic only (native-sim P7b2): same random stream on both sides from here on, and one record per script cycle (every 20 ticks, first 8000).
let a = 1, calls = 0;
Math.random = () => {
  calls++;
  a = (a + 0x6D2B79F5) >>> 0;
  let t = a;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const trace = game.__trace = [];
const rec = n => {
  const res = {}, rate = {}, max = {}, bld = {}, jobs = {};
  for (const r of game.resPool.resources) {
    if (r.value) res[r.name] = Math.round(r.value * 1000) / 1000;
    const p = game.getResourcePerTick(r.name, true);
    if (p) rate[r.name] = Math.round(p * 100000) / 100000;
    if (r.unlocked && r.maxValue) max[r.name] = Math.round(r.maxValue);
  }
  for (const b of game.bld.buildingsData) if (b.val > 0) bld[b.name] = b.val;
  for (const j of game.village.jobs) if (j.value > 0) jobs[j.name] = j.value;
  const cal = game.calendar;
  trace.push({ y: cal.year, s: cal.season, n, day: Math.round(cal.day * 100) / 100, weather: String(cal.weather), calls,
    kittens: game.village.getKittens(), happy: Math.round(game.village.happiness * 1000) / 1000,
    target: window.kgAuto && window.kgAuto.state.target ? window.kgAuto.state.target.name : '',
    techs: game.science.techs.filter(t => t.researched).map(t => t.name), bld, jobs, res, rate, max });
};
let n = 0;
const tick = game.tick;
game.tick = function () {
  if (n === 0) rec(0);
  const out = tick.apply(this, arguments);
  if (++n % 20 === 0 && n <= 8000) rec(n);    // state just before the script cycle of tick n
  return out;
};
