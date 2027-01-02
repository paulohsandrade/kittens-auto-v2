// Why the model stalls: the champion plan on g48 saves, old rules x the game's rules (relGame). Read only.
'use strict';
const fs = require('fs');
const path = require('path');
const M = require('./model.js');
const root = path.join(__dirname, '..', '..');
const champ = M.parsePlan(fs.readFileSync(path.join(root, 'docs/prototipo-plano-rapido/fase2/champion.plan'), 'utf8'));
const ai = process.argv.indexOf('--saves');
const saves = ai > 0 ? process.argv.slice(ai + 1) : ['g48_y25', 'g48_y200'];
const YEARS = [25, 50, 100, 200, 400, 600];
for (const f of saves.map(n => n + '.txt.json')) {
  const raw = JSON.parse(fs.readFileSync(path.join(__dirname, 'corpus', f), 'utf8'));
  const snap = raw.snap || raw;
  for (const rel of [false, true]) {
    // kittens by year: a fresh run per horizon, to see when it stops growing
    const curve = YEARS.map(y => {
      const c = M.criar(snap, Object.assign({ window: 25 }, rel ? {} : { relGame: false }));
      c.opts.tmax = c.sim.t + y * 4000;
      M.avancar(c.sim, { q: M.adaptar(c.sim, champ).map(g => ({ item: g[0], n: g[1] })), head: 0 }, c.opts, { gatinhos: 130 });
      return y + ':' + c.sim.k + '/' + c.sim.mk;
    });
    console.log(f, 'relGame=' + rel, 'years:k/mk', curve.join(' '));
    const { sim, opts } = M.criar(snap, Object.assign({ window: 25 }, rel ? {} : { relGame: false }));
    const t0 = sim.t;
    opts.tmax = t0 + 600 * 4000;
    const q = M.adaptar(sim, champ).map(g => ({ item: g[0], n: g[1] }));
    const res = M.avancar(sim, { q, head: 0 }, opts, { gatinhos: 130 });
    const name = i => (typeof i === 'string' ? i : M.IT[i].key);
    console.log(f, 'relGame=' + rel, 'reached=' + res.reached, 'years=' + ((sim.t - t0) / 4000).toFixed(0), 'k=' + sim.k, 'mk=' + sim.mk, 'left=' + res.left);
    const stuck = q.filter(x => x.n > 0).slice(0, 14).map(x => {
      if (typeof x.item === 'string') return x.item;
      const i = x.item;
      return name(i) + (!sim.open(i) ? '(locked)' : !sim.feasible(i) ? '(unfeasible)' : '') + ' x' + x.n + ' c=' + sim.c[i];
    });
    console.log('  stuck: ' + stuck.join(', '));
    console.log('  res: ' + M.RES.map((n, i) => (sim.r[i] ? n + '=' + Math.round(sim.r[i]) + (sim.max && sim.max[i] ? '/' + Math.round(sim.max[i]) : '') : '')).filter(Boolean).join(' '));
  }
}
