// Price of each resource (BACKLOG item 11, DECISIONS_MAP step 7). Model copies only, nothing touches the game.
// The price is "ticks saved by producing 10% more of this resource" over the same purchases.
// Both report the same quantity: how much earlier a purchase happens, averaged over the second half of the purchases.
// fast():    one run; credits the time each purchase waited to the slowest missing resource (advances add up).
// offline(): one extra run per resource with +10% production; measures the advance.
'use strict';
const M = require('./model.js');

const NR = M.RES.length, BOOST = 1.1;

// one run of the plan from the snapshot (or from a factory o => game, e.g. a game after a reset); returns the
// purchase times (ticks since the start)
function run(snap, plan, { window, ticks, buys = Infinity, boost = null, onBuy = null, onStep = null }) {
  const times = [];
  let s = null, start = 0;
  const log = { push([t, i]) { times.push(t - start); if (onBuy) onBuy(s, i); } };
  const make = typeof snap === 'function' ? snap : x => M.criar(snap, x);
  const game = make({ window, log, hook: onStep });
  s = game.sim; start = s.t;
  if (boost !== null) applyBoost(s, boost);
  const q = M.adaptar(s, plan).map(([item, n]) => ({ item, n })), o = game.opts;
  o.tmax = s.t + ticks;
  const goal = () => times.length >= buys;
  for (;;) { const t = s.t; M.avancar(s, { q, head: 0 }, o, goal); if (goal() || s.t >= o.tmax || !(s.t > t)) break; }
  return { times, sim: s };
}

// +10% production of one resource on this model copy
function applyBoost(s, z) {
  // hunting and its luxuries are spent inside the step, so the yield is raised, not the net rate
  const fields = { manpower: ['mulH', 'manBase'], furs: ['furU'], ivory: ['ivU'] }[M.RES[z]];
  if (fields) {
    const derive = s.derive, raise = x => { for (const f of fields) x[f] *= BOOST; };
    s.derive = function (o) { derive.call(this, o); raise(this); };
    raise(s);
    return;
  }
  const tick = s.industriaTick;   // last step that writes the rates, before the model picks the time step
  s.industriaTick = function (Rt, semEng) { tick.call(this, Rt, semEng); if (Rt[z] > 0) Rt[z] *= BOOST; return Rt; };
}

function fast(snap, plan, { window, ticks }) {
  const value = new Float64Array(NR), made = new Float64Array(NR), need = new Float64Array(NR), stk = new Float64Array(NR), before = new Float64Array(NR);
  let steps = [], frozen = false;
  const upTo = [];   // advance accumulated up to each purchase
  const onBuy = (s, i) => {
    if (typeof i !== 'string') for (const st of steps) {
      const pr = s.PR[i], own = s.c[i];
      if (own > 0) s.c[i] = own - 1;   // price of the unit just bought (model copy, restored below)
      need.fill(0); stk.set(st.r);
      for (let j = 0; j < pr.length; j++) s.expand(pr[j], s.price(i, j), stk, need);
      s.c[i] = own;
      let top = -1, w1 = 0, w2 = 0;
      for (let z = 0; z < NR; z++) if (need[z] > 1e-6) {
        const w = st.rate[z] > 1e-12 ? need[z] / st.rate[z] : 1e18;
        if (w > w1) { w2 = w1; w1 = w; top = z; } else if (w > w2) w2 = w;
      }
      if (top >= 0) value[top] += st.dt * (1 - Math.max(w1 / BOOST, w2) / w1);
    }
    steps = [];
    upTo.push(value.slice());
  };
  // keep the stock as it is at the start of each step (last derive before the update)
  const onStep = (s, dt) => {
    if (!s.wrapped) {
      s.wrapped = true;
      const derive = s.derive, fuel = s.combustivel;
      s.derive = function (o) { derive.call(this, o); if (!frozen) before.set(this.r); };
      s.combustivel = function (o, d, Rt) { frozen = true; return fuel.call(this, o, d, Rt); };
      before.set(s.r);
    }
    frozen = false;
    for (let z = 0; z < NR; z++) if (s.rate[z] > 0) made[z] += s.rate[z] * dt;
    steps.push({ r: before.slice(), rate: s.rate.slice(), dt });
  };
  const out = run(snap, plan, { window, ticks, onBuy, onStep });
  // same statistic as offline(): the whole-run sum is only the advance of the last purchase
  const n = upTo.length, mean = new Float64Array(NR);
  for (let k = n >> 1; k < n; k++) for (let z = 0; z < NR; z++) mean[z] += upTo[k][z] / (n - (n >> 1));
  return { value: mean, made, buys: out.times.length };
}

// resources: indexes to test. Saving = mean advance of the k-th purchase over the second half of the purchases.
function offline(snap, plan, { window, ticks, resources }) {
  const base = run(snap, plan, { window, ticks }).times, n = base.length, value = new Float64Array(NR);
  if (!n) return { value, buys: 0 };
  for (const z of resources) {
    const t = run(snap, plan, { window, ticks: 2 * ticks, buys: n, boost: z }).times;
    let sum = 0, m = 0;
    for (let k = n >> 1; k < n; k++, m++) sum += base[k] - (k < t.length ? t[k] : 2 * ticks);
    value[z] = sum / m;
  }
  return { value, buys: n };
}

module.exports = { fast, offline, run, RES: M.RES };
