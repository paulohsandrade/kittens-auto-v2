// Waste report (BACKLOG item 7): where a game loses time, on the JS model. Read only: corpus saves and model copies.
// Usage: node tools/harness/waste.js [--years 50] [--saves g00_y50,g01_y100,...]
// Measures: (a) time each resource sits at its storage cap and how much production overflows;
// (b) kittens per job and how much of their work overflows; (c) what each purchase waited for
// (the time since the previous purchase goes, step by step, to the missing resource that takes longest).
'use strict';
const fs = require('fs'), path = require('path');
const M = require('../model/model.js');
const ROOT = path.join(__dirname, '../..'), DIR = path.join(ROOT, 'tools/model/corpus');

const a = { years: 50, saves: 'g00_y50,g01_y100,g02_y200,g03_y300,g04_y50,g05_y100,g06_y200,g07_y300,g08_y50,g09_y100,g10_y200,g11_y300' };
for (let i = 2; i < process.argv.length; i += 2) {
  const k = process.argv[i].replace(/^--/, '');
  if (!(k in a)) throw new Error('unknown argument ' + process.argv[i]);
  a[k] = k === 'years' ? Number(process.argv[i + 1]) : process.argv[i + 1];
}
// the plan and window of the current follower
const src = fs.readFileSync(path.join(ROOT, 'kittens-auto.js'), 'utf8');
const plan = M.parsePlan(/const PLAN = '([^']*)'/.exec(src)[1]), window_ = +/const PLAN_WINDOW = (\d+)/.exec(src)[1];
const NR = M.RES.length;
const JOBS = [['wood', ['wood']], ['farm', ['catnip']], ['sci', ['science']], ['hunt', ['manpower']], ['mine', ['minerals']], ['priest', []], ['geo', ['coal', 'gold']]];
const PT = { wood: 'lenhador', farm: 'fazendeiro', sci: 'erudito', hunt: 'caçador', mine: 'minerador', priest: 'sacerdote', geo: 'geólogo', other: 'engenheiro/embaixador/sem emprego' };
const add = (o, k, v) => { o[k] = (o[k] || 0) + v; };

function measure(name) {
  const snap = JSON.parse(fs.readFileSync(path.join(DIR, name + '.txt.json'), 'utf8')).snap;
  const out = { name, atCap: {}, lost: {}, made: {}, jobs: {}, discarded: {}, wait: {}, item: {}, kt: 0, time: 0, buys: 0 };
  const before = new Float64Array(NR), n2 = new Float64Array(NR), stk = new Float64Array(NR);
  let steps = [], frozen = false, s = null;
  const log = {
    push([t, i]) {   // called right after a purchase
      out.buys++;
      for (const st of steps) {
        let why = 'troca/embaixada';
        if (typeof i !== 'string') {
          let worst = -1; why = 'nada faltava (reserva ou requisito)';
          n2.fill(0); stk.set(st.r);
          const pr = s.PR[i], own = s.c[i];
          if (own > 0) s.c[i] = own - 1;   // price of the unit just bought (the model copy, restored below)
          let small = -1;
          for (let j = 0; j < pr.length; j++) { const p = s.price(i, j); if (p > st.cap[pr[j]]) small = pr[j]; s.expand(pr[j], p, stk, n2); }
          s.c[i] = own;
          for (let z = 0; z < NR; z++) if (n2[z] > 1e-6) { const w = st.rate[z] > 1e-12 ? n2[z] / st.rate[z] : 1e18; if (w > worst) { worst = w; why = M.RES[z]; } }
          if (small >= 0) why = 'armazém pequeno: ' + M.RES[small];
        }
        add(out.wait, why, st.dt);
      }
      steps = [];
    },
  };
  const hook = (sim, dt) => {
    frozen = false;
    const rate = sim.rate, cap = sim.cap, lostF = {};
    out.time += dt;
    for (let z = 0; z < NR; z++) {
      const n = M.RES[z];
      if (!(cap[z] > 0 && cap[z] < 1e18) || n === 'faith') continue;   // faith over the cap still becomes worship
      if (before[z] >= cap[z] * .9999) add(out.atCap, n, dt);
      if (!(rate[z] > 1e-12)) continue;
      const made = rate[z] * dt, lost = Math.max(0, Math.min(made, before[z] + made - cap[z]));
      add(out.made, n, made); add(out.lost, n, lost); lostF[n] = lost / made;
    }
    const k = Math.floor(sim.k); out.kt += k * dt;
    let used = 0;
    for (const [job, res] of JOBS) {
      const x = sim.job[M.J[job]]; used += x; add(out.jobs, job, x * dt);
      const f = res.reduce((v, n) => v + (lostF[n] || 0), 0) / (res.length || 1);
      if (f > 0) add(out.discarded, job, x * f * dt);
    }
    add(out.jobs, 'other', Math.max(0, k - used) * dt);
    steps.push({ r: before.slice(), rate: rate.slice(), cap: cap.slice(), dt });
  };
  const game = M.criar(snap, { window: window_, hook, log });
  s = game.sim;
  // keep the stock as it is at the start of each step: the last derive before the update
  const derive = s.derive, fuel = s.combustivel;
  s.derive = function (o) { derive.call(this, o); if (!frozen) before.set(this.r); };
  s.combustivel = function (o, dt, Rt) { frozen = true; return fuel.call(this, o, dt, Rt); };
  const q = M.adaptar(s, plan).map(([item, n]) => ({ item, n })), o = game.opts;
  o.tmax = s.t + a.years * 4000;
  for (;;) { const t = s.t; M.avancar(s, { q, head: 0 }, o, { nunca: true }); if (s.t >= o.tmax || !(s.t > t)) break; }
  for (const st of steps) add(out.wait, 'sem nova compra até o fim', st.dt);
  out.k = Math.floor(s.k); out.k0 = Math.floor(snap.vila.gatinhos);
  return out;
}

const all = a.saves.split(',').map(measure);
// every save weighs the same: average of each save's percentage
const mean = f => { const sum = {}; for (const x of all) for (const [k, v] of Object.entries(f(x))) add(sum, k, v / all.length); return Object.entries(sum).sort((p, q) => q[1] - p[1]); };
const share = (o, total) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, total > 0 ? 100 * v / total : 0]));
const waits = mean(x => share(x.wait, Object.values(x.wait).reduce((p, q) => p + q, 0)));
const disc = mean(x => share(x.discarded, x.kt));
const jobs = mean(x => share(x.jobs, x.kt));
const atCap = mean(x => share(x.atCap, x.time));
const lost = mean(x => Object.fromEntries(Object.keys(x.made).map(n => [n, 100 * x.lost[n] / x.made[n]])));
const f = v => v.toFixed(1).padStart(5) + '%';

console.log(`RELATORIO DE DESPERDICIO: ${all.length} saves, ${a.years} anos cada, plano do script atual (janela ${window_}), modelo JS`);
console.log('save        anos  gatinhos  compras  trabalho-jogado-fora  maior espera');
for (const x of all) {
  const d = 100 * Object.values(x.discarded).reduce((p, q) => p + q, 0) / (x.kt || 1);
  const [w, v] = Object.entries(x.wait).sort((p, q) => q[1] - p[1])[0] || ['-', 0];
  console.log(`${x.name.padEnd(10)} ${(x.time / 4000).toFixed(0).padStart(5)} ${(x.k0 + '>' + x.k).padStart(9)} ${String(x.buys).padStart(8)} ${f(d).padStart(21)}  ${w} ${(100 * v / (x.time || 1)).toFixed(0)}%`);
}
console.log('\n1) TEMPO NO LIMITE (% do tempo cheio | % da producao que transbordou)');
for (const [n, v] of atCap.slice(0, 10)) console.log(`  ${n.padEnd(12)} ${f(v)} | ${f(Object.fromEntries(lost)[n] || 0)}`);
console.log('\n2) GATINHOS POR EMPREGO (% do tempo-gatinho | desse total, % de todo o trabalho que transbordou)');
for (const [j, v] of jobs) console.log(`  ${PT[j].padEnd(34)} ${f(v)} | ${f(Object.fromEntries(disc)[j] || 0)}`);
console.log('\n3) O QUE CADA COMPRA ESPEROU (% do tempo)');
for (const [w, v] of waits.slice(0, 10)) console.log(`  ${w.padEnd(34)} ${f(v)}`);
console.log('\n3 MAIORES PERDAS (trabalho de gatinho jogado fora por armazem cheio, % do tempo-gatinho):');
disc.filter(([, v]) => v >= .05).slice(0, 3).forEach(([j, v], i) => console.log(`  ${i + 1}. ${PT[j]}: ${f(v)}`));
console.log('3 MAIORES ESPERAS (% do tempo ate a compra):');
waits.slice(0, 3).forEach(([w, v], i) => console.log(`  ${i + 1}. ${w}: ${f(v)}`));
