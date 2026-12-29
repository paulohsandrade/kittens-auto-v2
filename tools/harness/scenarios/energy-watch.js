// V4 F4.1: last scenario of the energy runs. These traps only watch.
// watch: energy recounts in deficit, and switches (on changes while val does not, automation flips) per season
const pool = game.resPool, B = n => game.bld.get(n);
const W = globalThis.kgWatch = { deficit: 0, events: [], switches: 0, repeats: 0, start: [pool.energyCons, pool.energyProd, pool.energyWinterProd] };
let cons = pool.energyCons;
Object.defineProperty(pool, 'energyCons', { configurable: true, enumerable: true, get: () => cons,
  set: v => {
    cons = v;
    if (!(v > pool.energyProd + 1e-9)) return;
    W.deficit++;
    const c = game.calendar, ka = globalThis.kgAuto;
    if (W.events.length < 6) W.events.push(`y${c.year} s${c.season} d${Math.floor(c.day)} t${game.ticks} ${v.toFixed(1)}/${pool.energyProd.toFixed(1)} `
      + (ka ? ka.logLines.slice(0, 4).join(' | ') : ''));
  } });
const seen = {};
const hit = n => {
  const k = n + ':' + (game.calendar.year * 4 + game.calendar.season);
  W.switches++; if (seen[k]) W.repeats++; seen[k] = true;
};
for (const n of ['oilWell', 'calciner', 'accelerator', 'factory', 'biolab', 'moonOutpost']) {
  const m = n === 'moonOutpost' ? game.space.getBuilding(n) : B(n);
  let on = m.on, val = m.val, auto = m.isAutomationEnabled;
  Object.defineProperty(m, 'on', { configurable: true, enumerable: true, get: () => on,
    set: v => { if (v !== on && m.val === val) hit(n); on = v; val = m.val; } });
  Object.defineProperty(m, 'isAutomationEnabled', { configurable: true, enumerable: true, get: () => auto,
    set: v => { if (typeof auto === 'boolean' && typeof v === 'boolean' && v !== auto) hit(n); auto = v; } });
}
