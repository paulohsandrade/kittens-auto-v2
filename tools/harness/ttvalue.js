// TT rule table (BACKLOG item 9): remaining years per strategy and value of +10 paragon / +1 TT.
// Model only (tools/model/), deterministic; "carried" is the simulated reset state, no game is touched.
// Usage: node tools/harness/ttvalue.js [--goal 1375] [--kittens 130,150,170] [--plan FILE]
'use strict';
const fs = require('fs'), path = require('path');
const M = require('../model/model.js'), X = require('../model/reset.js');

const a = { goal: 1000, kittens: '130,140,148', extra: 1500, horizon: 3000, max: 30, value: '',
  plan: path.join(__dirname, '../../docs/prototipo-plano-rapido/fase2/champion.plan') };
for (let i = 2; i < process.argv.length; i += 2) {
  const k = process.argv[i].replace(/^--/, '');
  if (!(k in a)) throw new Error('unknown argument ' + process.argv[i]);
  a[k] = typeof a[k] === 'number' ? Number(process.argv[i + 1]) : process.argv[i + 1];
}
const base = M.parsePlan(fs.readFileSync(a.plan, 'utf8'));
// the champion plan only houses ~137 kittens: bigger reset sizes get more housing at the end
const HOUSES = [];
for (let i = 0; i < 40; i++) for (const b of ['b:hut', 'b:logHouse', 'b:mansion']) HOUSES.push([M.I[b], 1]);
const planFor = (kittens, wait) => { const p = kittens > 130 ? [...base, ...HOUSES] : base; return wait ? X.waitPlan(p) : p; };

// one game. need = TT required to reset (0 = none). Returns years to reset, years to the kittens, next carried state
function play(carried, kittens, need, plan) {
  const game = X.afterReset(carried, { window: 24, dedup: true, release: .5 }), s = game.sim;
  const start = s.t, end = start + a.horizon * 4000, q = plan.map(([item, count]) => ({ item, n: count }));
  const o = Object.assign({}, game.opts, { tmax: end, hook: X.tapHook('tt') }), pos = { q, head: 0 };
  let at = null;
  const goal = sim => {
    if (sim.k < kittens) return false;
    const y = (sim.t - start) / 4000;
    if (at === null) at = y;
    return sim.tt >= need || y - at >= a.extra;
  };
  for (;;) {
    const t = s.t;
    if (M.avancar(s, pos, o, goal).reached || s.t >= end || !(s.t > t)) break;
  }
  const next = X.carry(s, carried);
  const head = q[pos.head] ? Object.keys(M.I).find(n => M.I[n] === q[pos.head].item) || q[pos.head].item : 'fim do plano';
  return { years: (s.t - start) / 4000, head, at, k: Math.floor(s.k), tt: s.tt, ok: s.tt >= need, next, s, q, pos, o };
}
const par = c => ((c.prestigio || {}).paragon) || 0;
const ttOf = c => ((c.religiao || {}).TT) || 0;

// why nothing in the plan window is bought, from the final state (read-only)
function diag({ s, q, pos, o, k }) {
  const name = i => typeof i === 'string' ? i : Object.keys(M.I).find(n => M.I[n] === i) || i;
  const res = z => (M.RES[z] && M.RES[z].name) || (typeof M.RES[z] === 'string' ? M.RES[z] : Object.keys(M.R).find(n => M.R[n] === z));
  const cat = Object.keys(M.R).includes('catnip') ? M.R.catnip : 0;
  console.log(`  DIAG k=${k} mk=${s.mk.toFixed(0)} eCons=${s.eCons.toFixed(1)} eWin=${s.eWin.toFixed(1)} catnip=${s.r[cat].toFixed(0)}/${s.cap[cat].toFixed(0)}`);
  const st = Float64Array.from(s.r), need = new Float64Array(st.length), held = {};
  for (let p = pos.head, seen = 0; p < q.length && seen < o.window; p++) {
    const i = q[p].item;
    if (q[p].n <= 0) continue;
    let why;
    if (typeof i === 'string') why = 'troca/embaixada/explorador';
    else if (!s.open(i)) why = 'fechado';
    else if (!s.feasible(i)) why = 'limite de estoque ' + s.PR[i].filter((z, j) => s.price(i, j) > s.cap[z]).map(res).join(',');
    else {
      const b = i === M.I['b:hut'], house = b || i === M.I['b:logHouse'] || i === M.I['b:mansion'];
      seen++;
      if (house && !s.foodOK(Math.floor(s.mk) + (b ? 2 : 1))) why = 'comida';
      else {
        need.fill(0);
        let ok = true;
        for (let j = 0; j < s.PR[i].length; j++) if (!s.expand(s.PR[i][j], s.price(i, j), st, need)) ok = false;
        const miss = [];
        for (let z = 0; z < need.length; z++) if (need[z] > 1e-6) miss.push(`${res(z)} ${need[z].toFixed(0)} rate=${(s.rate[z] || 0).toPrecision(2)}`);
        const short = s.short, safe = M.energiaSegura(s, i);
        s.short = short;
        why = !ok ? 'sem receita/fonte' : miss.length ? 'esperando ' + miss.join('; ') : !safe ? 'energia' : 'compravel';
      }
    }
    console.log(`  DIAG ${name(i)} n=${q[p].n}: ${why}`);
    if (p - pos.head > 200) break;
  }
}

// chain until the paragon goal. cap: TT required in game n = min(n, cap)
function chain(st, from, n0) {
  const rows = [];
  let c = from, total = 0, n = n0, fail = null;
  while (par(c) < a.goal && n <= a.max) {
    const g = play(c, st.kittens, Math.min(n, st.cap), st.plan);
    if (g.at === null) { diag(g); fail = `partida ${n}: so ${g.k} gatinhos em ${g.years.toFixed(0)} anos, parado em ${g.head}`; break; }
    total += g.years; c = g.next;
    rows.push({ n, years: g.years, total, paragon: par(c), tt: ttOf(c), ok: g.ok, k: g.k, carried: c });
    if (!g.ok) { fail = `partida ${n}: TT ${g.tt} < ${Math.min(n, st.cap)} apos ${a.extra} anos extras`; break; }
    n++;
  }
  if (!fail && par(c) < a.goal) fail = `passou de ${a.max} partidas`;
  return { rows, total, fail };
}

const RULES = [
  { id: 'TT>=resets', cap: Infinity, wait: true },
  { id: 'TT ate 7', cap: 7, wait: true },
  { id: 'TT ate 6', cap: 6, wait: true },
  { id: 'TT ate 5', cap: 5, wait: true },
  { id: 'sem regra+fe', cap: 0, wait: true },
  { id: 'sem regra', cap: 0, wait: false },
];
console.log(`META paragon>=${a.goal} (sem gastar em perks)`);
let best = null;
for (const kittens of a.kittens.split(',').map(Number)) for (const r of RULES.filter(r => !a.value || r.id === a.value)) {
  const st = Object.assign({ kittens, plan: planFor(kittens, r.wait) }, r), res = chain(st, {}, 1), last = res.rows[res.rows.length - 1];
  console.log(`\nESTRATEGIA gatinhos=${kittens} regra="${r.id}" ${res.fail ? 'NAO FECHA (' + res.fail + ')' : 'FECHA'} partidas=${res.rows.length} anos=${res.total.toFixed(0)} paragon=${last ? last.paragon : 0} TT=${last ? last.tt : 0}`);
  if (!res.fail) {
    console.log('  feitas paragon TT anos-gastos anos-restantes');
    for (const w of res.rows) console.log(`  ${w.n} ${w.paragon} ${w.tt} ${w.total.toFixed(0)} ${(res.total - w.total).toFixed(0)}`);
    if (a.value ? r.id === a.value && !best : !best || res.total < best.res.total) best = { st, res, r };
  }
}

// value of +10 paragon and +1 TT, in years saved (positive = saves time)
const tweak = (c, dp, dt) => {
  const d = JSON.parse(JSON.stringify(c));
  d.prestigio.paragon += dp;
  if (dt) { d.religiao = d.religiao || {}; d.religiao.TT = (d.religiao.TT || 0) + dt; }
  return d;
};
const median = v => { const s = [...v].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
if (best) {
  const { st, res, r } = best;
  console.log(`\nVALOR na estrategia: gatinhos=${st.kittens} regra="${r.id}"`);
  console.log('  apos  anos-da-proxima  +10par  +1TT  | resto-campanha +10par +1TT');
  const got = [[], [], [], []];
  for (const i of [1, 2, 3, 4, 6, 8, 10, 12].filter(i => i < res.rows.length)) {
    const c = res.rows[i - 1].carried, n = i + 1, need = Math.min(n, st.cap);
    const g = play(c, st.kittens, need, st.plan), rest = chain(st, c, n).total;
    const v = [g.years - play(tweak(c, 10, 0), st.kittens, need, st.plan).years, g.years - play(tweak(c, 0, 1), st.kittens, need, st.plan).years,
      rest - chain(st, tweak(c, 10, 0), n).total, rest - chain(st, tweak(c, 0, 1), n).total];
    v.forEach((x, j) => got[j].push(x));
    console.log(`  ${i}  ${g.years.toFixed(1)}  ${v[0].toFixed(1)}  ${v[1].toFixed(1)}  | ${v[2].toFixed(1)}  ${v[3].toFixed(1)}`);
  }
  console.log(`MEDIANA proxima: +10par=${median(got[0]).toFixed(1)} +1TT=${median(got[1]).toFixed(1)} | resto: +10par=${median(got[2]).toFixed(1)} +1TT=${median(got[3]).toFixed(1)}`);
}
