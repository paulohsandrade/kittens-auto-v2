// Preload for speedprof.py (node -r): measures only. At exit writes one line "SPEEDPROF {json}" to stderr with
// the CPU of the process (all threads) and the integrator counters.
// Never changes script or engine files.
const Module = require('module'), t0 = performance.now(), load = Module._load;
let integ = null;
module.exports = {};
Module._load = function (name) {
  const m = load.apply(this, arguments);
  if (name === './integrate') return { createIntegrator: g => (integ = m.createIntegrator(g)) };
  return m;
};
process.on('exit', () => {
  const c = process.cpuUsage(), s = integ && integ.stats;
  require('fs').writeSync(2, '\nSPEEDPROF ' + JSON.stringify({ cpu: (c.user + c.system) / 1e6, up: performance.now() / 1e3, pre: t0 / 1e3,
    rssMB: Math.round(process.resourceUsage().maxRSS / 1024),
    stats: s && { ticks: s.ticks, slow: s.slow, kernel: s.kt, light: s.light, refreshes: s.refreshes, why: s.why } }) + '\n');
});
