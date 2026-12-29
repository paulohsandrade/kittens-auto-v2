// V4 F4.2a: only watches. At each new year records the geologists, what the city makes a year and the Moon list.
const W = globalThis.kgMoon = { years: [], done: 0, first: game.calendar.year };
const calendar = game.calendar, newYear = calendar.onNewYear;
calendar.onNewYear = function () {
  const out = newYear.apply(this, arguments);
  const rate = n => game.getResourcePerTick(n, true) * 4000, val = n => game.bld.get(n).val;
  if (!W.done && val('calciner') >= 11 && val('factory') >= 5
    && ['geodesy', 'miningDrill', 'oxidation'].every(n => game.workshop.get(n).researched)) W.done = calendar.year - W.first;
  W.years.push({ geo: game.village.getJob('geologist').value, coal: rate('coal'), iron: rate('iron'), done: !!W.done });
  return out;
};
