// V4 F4.2: only watches. At each new year records the geologists, what the city makes a year, the Moon list
// and the year each Moon tech was researched.
const W = globalThis.kgMoon = { years: [], done: 0, first: game.calendar.year, techs: {} };
const calendar = game.calendar, newYear = calendar.onNewYear;
calendar.onNewYear = function () {
  const out = newYear.apply(this, arguments);
  const rate = n => game.getResourcePerTick(n, true) * 4000, val = n => game.bld.get(n).val;
  if (!W.done && val('calciner') >= 11 && val('factory') >= 5
    && ['geodesy', 'miningDrill', 'oxidation'].every(n => game.workshop.get(n).researched)) W.done = calendar.year - W.first;
  for (const n of ['electronics']) if (!W.techs[n] && game.science.get(n).researched) W.techs[n] = calendar.year - W.first;
  W.years.push({ geo: game.village.getJob('geologist').value, coal: rate('coal'), iron: rate('iron'), done: !!W.done });
  return out;
};
