// Preload for speedprof.py (node -r): measures only. At exit writes one line "SPEEDPROF {json}" to stderr with
// the CPU of the process (all threads) and the integrator counters. With SP_WAKE_PRICES=1 the --wake switch also
// gets the prices of the script's goal (the v2 script exposes only its name). Never changes script or engine files.
const Module = require('module'), t0 = performance.now(), load = Module._load;
let integ = null;
module.exports = {};
Module._load = function (name) {
  const m = load.apply(this, arguments);
  if (name === './integrate') return { createIntegrator: g => (integ = m.createIntegrator(g)) };
  if (name === './wake' && process.env.SP_WAKE_PRICES) {
    return { createWaker: (game, ka, max) => {
      const prices = n => {
        if (game.bld.buildingsData.some(b => b.name === n)) return game.bld.getPrices(n);
        const t = game.science.techs.find(x => x.name === n) || game.workshop.upgrades.find(x => x.name === n);
        return t ? t.prices : [];
      };
      const state = { get target() { const t = ka.state.target; return t && { name: t.name, prices: prices(t.name) }; } };
      return m.createWaker(game, { state }, max);
    } };
  }
  return m;
};
process.on('exit', () => {
  const c = process.cpuUsage(), s = integ && integ.stats;
  require('fs').writeSync(2, '\nSPEEDPROF ' + JSON.stringify({ cpu: (c.user + c.system) / 1e6, up: performance.now() / 1e3, pre: t0 / 1e3,
    rssMB: Math.round(process.resourceUsage().maxRSS / 1024),
    stats: s && { ticks: s.ticks, slow: s.slow, kernel: s.kt, light: s.light, refreshes: s.refreshes, why: s.why } }) + '\n');
});
