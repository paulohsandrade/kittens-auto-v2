// Diagnostic only (native-sim P7b2): same random stream on both sides from here on, and one record per season.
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
const cal = game.calendar, orig = cal.onNewSeason;
cal.onNewSeason = function () {
  const out = orig.apply(this, arguments);
  const res = {}, bld = {}, jobs = {};
  for (const r of game.resPool.resources) if (r.value) res[r.name] = Math.round(r.value * 100) / 100;
  for (const b of game.bld.buildingsData) if (b.val > 0) bld[b.name] = b.val;
  for (const j of game.village.jobs) if (j.value > 0) jobs[j.name] = j.value;
  trace.push({
    y: cal.year, s: cal.season, weather: String(cal.weather), calls,
    kittens: game.village.getKittens(), observed: game.stats.getStat('eventsObserved').val,
    techs: game.science.techs.filter(t => t.researched).map(t => t.name),
    upgrades: game.workshop.upgrades.filter(t => t.researched).map(t => t.name),
    bld, jobs, res,
  });
  return out;
};
