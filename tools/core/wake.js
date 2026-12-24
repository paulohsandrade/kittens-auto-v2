// native-sim P8 wake switch (sim only, `corerun.js --wake N`): on each cycle boundary the script runs only when
// something it watches changed, or N ticks passed since its last cycle.
function createWaker(game, ka, max) {
  const RES = game.resPool.resources, village = game.village, cal = game.calendar, why = {};
  let last = 0, base = null, before = 0;
  // purchases only: crafts, trades, hunts and job moves would wake the script every time
  const bought = () => {
    let s = 0;
    for (const b of game.bld.buildingsData) s += b.val;
    for (const list of [game.science.techs, game.workshop.upgrades, game.science.policies])
      for (const t of list) if (t.researched) s += 1000;
    for (const t of game.religion.religionUpgrades) s += t.val;
    return s;
  };
  const hard = () => village.sim.kittens.length + '|' + village.maxKittens + '|' + cal.season + '|' + cal.year + '|' +
    (cal.festivalDays > 0) + '|' + game.deadKittens;
  // the script exposes only the goal's name (a building, tech or workshop upgrade): read its price from the game
  const prices = n => {
    if (game.bld.buildingsData.some(b => b.name === n)) return game.bld.getPrices(n);
    const t = game.science.techs.find(x => x.name === n) || game.workshop.upgrades.find(x => x.name === n);
    return t ? t.prices : [];
  };
  const affordable = t => {
    const list = t ? prices(t.name) : [];
    return list.length > 0 && list.every(p => game.resPool.get(p.name).value >= p.val);
  };
  const full = (r, v) => v >= r.maxValue * 0.999;

  function reason(i) {
    if (!base) return 'first';
    if (i - last >= max) return 'max';
    if (base.follow) return 'follow';
    if (hard() !== base.hard) return 'hard';
    if (!base.free && village.getFreeKittens() > 0) return 'free';
    const catnip = game.resPool.get('catnip');
    if (catnip.value < base.v[RES.indexOf(catnip)] * 0.5) return 'catnip';
    if (!base.aff && affordable(ka.state.target)) return 'target';
    for (let k = 0; k < RES.length; k++) {
      const r = RES[k];
      if (r.maxValue > 0 && full(r, r.value) && !full(r, base.v[k] || 0)) return 'cap';
    }
    return null;
  }

  return {
    why,
    // true = run the script cycle now; follow it with done()
    wake(i) {
      const w = reason(i);
      if (!w) return false;
      why[w] = (why[w] || 0) + 1;
      last = i;
      before = bought();
      return true;
    },
    done() {
      base = {
        hard: hard(), v: RES.map(r => r.value), aff: affordable(ka.state.target),
        free: village.getFreeKittens() > 0, follow: bought() !== before,
      };
    },
  };
}
module.exports = { createWaker };
