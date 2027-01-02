// How long until a goal (ticket 08). Only reads the World; knows no item by name.
(function (g) {
const DATA = typeof require !== 'undefined' ? require('./data') : g.DATA;
const PASSIVE = ['PerTickBase', 'PerTickProd', 'PerTickAutoprod', 'PerTickCon'];
const CAP = 'Max';
const STEPS = 40, MAX_ROUNDS = 200, CHUNKS = 4;

// kittens needed to gather the list in t ticks; where the season matters, a goal takes years: use the average
function workers(res, list, t, alloc) {
  let sum = 0;
  for (const [name, q] of list) {
    const r = res[name], y = r.year || r, short = q / t - y.base;
    if (short <= 1e-12) continue;
    if (!r.job || !(y.perWorker > 0)) return Infinity;
    const n = short / y.perWorker;
    sum += n;
    if (alloc) alloc[r.job] = (alloc[r.job] || 0) + n;
  }
  return sum;
}

// smallest number of ticks in which the free kittens can gather the basket
function ticks(res, free, direct) {
  const list = Object.entries(direct).filter(e => e[1] > 0);
  if (!list.length) return 0;
  const fits = t => workers(res, list, t) <= free + 1e-9;
  let lo = 0, hi = 1;
  while (!fits(hi)) {
    lo = hi;
    hi *= 2;
    if (hi > 1e15) return Infinity;
  }
  for (let i = 0; i < STEPS; i++) {
    const mid = (lo + hi) / 2;
    if (fits(mid)) hi = mid; else lo = mid;
  }
  return hi;
}

// the resource that, with 10% less of it missing, shortens the time most
function slowestResource(res, free, direct, t) {
  if (!(t > 0)) return null;
  const names = Object.keys(direct);
  if (t === Infinity || names.length < 2) return names[0] || null;
  let low = Infinity, limit = null;
  for (const name of names) {
    const less = ticks(res, free, Object.assign({}, direct, { [name]: direct[name] * 0.9 }));
    if (less < low) { low = less; limit = name; }
  }
  return limit;
}

function recipesOf(acts) {
  const by = {};
  for (const a of Object.values(acts)) {
    if (!a.open) continue;
    for (const [name, q] of Object.entries(a.makes || {})) if (q > 0) (by[name] = by[name] || []).push(a);
  }
  return by;
}

const clone = s => ({ left: Object.assign({}, s.left), used: Object.assign({}, s.used), direct: Object.assign({}, s.direct),
  uses: Object.assign({}, s.uses), order: s.order.slice(), sources: s.sources.slice() });

// adds to the state what it takes to get q of a resource: stock first, then the fastest of production and recipes
function gather(env, name, q, state, path) {
  const r = env.res[name];
  if (!r) return null;
  const left = state.left[name] === undefined ? r.stock : state.left[name];
  const take = Math.min(left, q);
  if (take > 0) {
    state.left[name] = left - take;
    state.used[name] = (state.used[name] || 0) + take;
    q -= take;
  }
  if (q <= 1e-9) return state;
  const y = r.year || r;
  const direct = y.base > 0 || (!!r.job && y.perWorker > 0);
  const made = (env.recipes[name] || []).filter(a => !path.has(name));
  if (!direct && !made.length) {
    const s = env.source && !path.has(name) && env.source(name);
    if (!s) return null;
    const inner = Object.assign({}, env, { res: s.res, recipes: s.recipes, source: null });
    const out = gather(inner, name, q, state, path);
    if (out) {
      out.sources.push(s);
      env.patched[name] = s.res[name];
    }
    return out;
  }
  const attempt = (a, s) => {
    if (!a) {
      s.direct[name] = (s.direct[name] || 0) + q;
      return s;
    }
    const n = q / a.makes[name];
    const down = new Set(path).add(name);
    for (const p of a.prices) {
      s = gather(env, p.name, p.val * n, s, down);
      if (!s) return null;
    }
    s.uses[a.id] = (s.uses[a.id] || 0) + n;
    if (!s.order.includes(a.id)) s.order.push(a.id);
    return s;
  };
  const options = direct ? [null].concat(made) : made;
  if (options.length === 1) return attempt(options[0], state);
  // the choice is made once per resource and reused while it still works
  if (env.best.has(name)) {
    const out = attempt(env.best.get(name), clone(state));
    if (out) return out;
  }
  let best = null, bestT = Infinity, pick;
  for (const a of options) {
    const s = attempt(a, clone(state));
    if (!s) continue;
    const t = ticks(Object.assign({}, env.res, env.patched), env.free, s.direct);
    if (!best || t < bestT) { best = s; bestT = t; pick = a; }
  }
  if (best) env.best.set(name, pick);
  return best;
}

// env: { res, free, recipes, source, best }; spent: stock already used by earlier steps
function basket(env, needs, keep, spent) {
  let state = { left: {}, used: {}, direct: {}, uses: {}, order: [], sources: [] };
  for (const held of [keep, spent]) {
    for (const [name, q] of Object.entries(held || {})) {
      if (!env.res[name]) continue;
      const left = state.left[name] === undefined ? env.res[name].stock : state.left[name];
      state.left[name] = Math.max(0, left - q);
    }
  }
  env.patched = {};
  for (const [name, q] of Object.entries(needs)) {
    state = gather(env, name, q, state, new Set());
    if (!state) return null;
  }
  state.res = Object.assign({}, env.res, env.patched);
  state.ticks = ticks(state.res, env.free, state.direct);
  return state;
}

function timeTo(W, needs, keep) {
  const out = basket({ res: W.res, free: W.free, recipes: recipesOf(W.acts), source: null, best: new Map() }, needs, keep);
  if (!out) return { years: Infinity, limit: null, missing: {}, alloc: {}, uses: {} };
  const alloc = {};
  if (out.ticks > 0 && out.ticks < Infinity) workers(out.res, Object.entries(out.direct), out.ticks, alloc);
  return { years: out.ticks / DATA.ticksPerYear, limit: slowestResource(out.res, W.free, out.direct, out.ticks),
    missing: out.direct, alloc, uses: out.uses };
}

// A plan is the ordered list of steps, with running totals: time, units bought, cap gains and stock spent.
const empty = () => ({ list: [], keys: new Set(), t: 0, units: {}, caps: {}, mult: {}, cheap: {}, used: {} });

function extend(plan, steps) {
  if (!steps.length) return plan;
  const out = { list: plan.list.slice(), keys: new Set(plan.keys), t: plan.t, units: Object.assign({}, plan.units),
    caps: Object.assign({}, plan.caps), mult: Object.assign({}, plan.mult), cheap: Object.assign({}, plan.cheap),
    used: Object.assign({}, plan.used) };
  for (const x of steps) {
    // another branch may already hold these units
    if (x.buys ? (out.units[x.id] || 0) >= x.from + x.buys : out.keys.has(x.key)) continue;
    out.list.push(x);
    out.keys.add(x.key);
    out.t += x.t;
    if (x.buys) {
      out.units[x.id] = (out.units[x.id] || 0) + x.buys;
      for (const [name, v] of x.raises) out.caps[name] = (out.caps[name] || 0) + v * x.buys;
      const lifts = x.lifts || {};
      for (const [name, f] of Object.entries(lifts.caps || {})) out.mult[name] = (out.mult[name] || 1) * f;
      for (const [id, f] of Object.entries(lifts.prices || {})) {
        const was = out.cheap[id] || { val: 1, grow: 1 };
        out.cheap[id] = { val: was.val * f.val, grow: was.grow * f.grow };
      }
    }
    for (const [name, q] of Object.entries(x.used || {})) out.used[name] = (out.used[name] || 0) + q;
  }
  return out;
}

const merge = (a, b) => extend(a, b.list);

function solver(W) {
  const maps = { open: new Map(), bought: new Map(), source: new Map() };
  const busy = new Map(), best = new Map();
  const acts = Object.values(W.acts), recipes = recipesOf(W.acts), raisers = {}, raises = new Map();
  let low = Infinity;

  // remembers answers; a failure that leaned on a circle still open higher up is asked again later
  function memo(kind, key, work) {
    const map = maps[kind], mark = kind + ':' + key;
    if (map.has(key)) return map.get(key);
    if (busy.has(mark)) { low = Math.min(low, busy.get(mark)); return null; }
    const depth = busy.size, outer = low;
    busy.set(mark, depth);
    low = Infinity;
    const out = work();
    busy.delete(mark);
    if (out || low >= depth) map.set(key, out);
    low = Math.min(outer, low);
    return out;
  }

  const cap = (plan, name) => ((W.res[name] ? W.res[name].cap : 0) + (plan.caps[name] || 0)) * (plan.mult[name] || 1);
  const multiplies = (a, name) => (a.lifts && a.lifts.caps[name]) || 1;

  function capsOf(a) {
    if (!raises.has(a.id)) {
      // the real room each unit adds, when the world measured it; a multiplier is not added twice
      const real = (a.lifts && a.lifts.gains) || {};
      raises.set(a.id, Object.entries(a.effects).filter(e => e[0].endsWith(CAP)).map(e => {
        const name = e[0].slice(0, -CAP.length);
        return [name, name in real ? real[name] : e[1]];
      }));
    }
    return raises.get(a.id);
  }

  // the plan plus the gathering of a basket: sources first, then the recipes it goes through, then the step
  function pay(plan, needs, step) {
    const out = basket({ res: W.res, free: W.free, recipes, source, best }, needs, null, plan.used);
    if (!out || !(out.ticks < Infinity)) return null;
    for (const s of out.sources) plan = merge(plan, s.plan);
    if (step.buys) {
      const a = W.acts[step.id];
      step.from = plan.units[step.id] || 0;
      // a source may have bought this same item on the way
      if (step.from && !a.repeat) return plan;
      step.key = step.id + '#' + step.from;
      step.used = out.used;
    }
    step.t = out.ticks / DATA.ticksPerYear;
    step.cost = { res: out.res, direct: out.direct };
    const via = out.order.map(id => ({ key: id + '@' + step.key, id, t: 0 }));
    return extend(plan, via.concat(step));
  }

  function raise(plan, name, over, depth) {
    const list = raisers[name] || (raisers[name] = acts.filter(x => x.effects[name + CAP] > 0 || multiplies(x, name) > 1));
    for (let i = 0; cap(plan, name) < over; i++) {
      if (depth > 2 || i >= MAX_ROUNDS) return null;
      let pick = null, score = Infinity;
      for (const a of list) {
        if (a.done || (!a.repeat && plan.units[a.id])) continue;
        const added = capsOf(a).find(c => c[0] === name);
        const gain = (added && added[1]) || cap(plan, name) * (multiplies(a, name) - 1);
        if (!(gain > 0)) continue;
        const chunk = a.repeat ? Math.max(1, Math.floor((over - cap(plan, name)) / gain / CHUNKS)) : 1;
        const next = buy(plan, a.id, depth + 1, chunk) || (chunk > 1 ? buy(plan, a.id, depth + 1, 1) : null);
        if (!next) continue;
        const got = cap(next, name) - cap(plan, name);
        const rate = (next.t - plan.t) / got;
        if (got > 0 && rate < score) { pick = next; score = rate; }
      }
      if (!pick) return null;
      plan = pick;
    }
    return plan;
  }

  // the plan with n more units of an item
  function buy(plan, id, depth, n) {
    const a = W.acts[id], before = open(id);
    if (!before) return null;
    plan = merge(plan, before);
    const from = plan.units[id] || 0;
    if (from && !a.repeat) return plan;
    const needs = {}, peak = {};
    for (const p of a.prices) {
      const off = plan.cheap[id] || { val: 1, grow: 1 }, grow = p.grow === 1 ? 1 : p.grow * off.grow;
      const first = p.val * off.val * Math.pow(grow, from);
      const last = first * Math.pow(grow, n - 1);
      const total = grow === 1 ? first * n : first * (Math.pow(grow, n) - 1) / (grow - 1);
      needs[p.name] = (needs[p.name] || 0) + total;
      peak[p.name] = Math.max(peak[p.name] || 0, last);
    }
    for (const [name, val] of Object.entries(peak)) {
      if (cap(plan, name) >= val) continue;
      // a raiser that does not fit either is left to the others
      plan = depth > 0 ? null : raise(plan, name, val, depth);
      if (!plan) return null;
    }
    return pay(plan, needs, { id, buys: n, raises: capsOf(a), lifts: a.lifts });
  }

  const done = id => memo('bought', id, () => (W.acts[id].done ? empty() : buy(empty(), id, 0, 1)));

  const satisfied = id => {
    const a = W.acts[id];
    return !!a && (a.done || (a.kind !== 'x' && a.have > 0));
  };

  function need(plan, c) {
    if (!c) return null;
    if (c.any) {
      if (c.any.some(satisfied)) return plan;
      let quick = null;
      for (const id of c.any) {
        const p = W.acts[id] && done(id);
        if (p && (!quick || p.t < quick.t)) quick = p;
      }
      return quick && merge(plan, quick);
    }
    if (c.res) {
      if (W.res[c.res] && W.res[c.res].stock >= c.min) return plan;
      return pay(plan, { [c.res]: c.min }, { key: 'res:' + c.res + ':' + c.min });
    }
    return raise(plan, c.cap, c.over + 1e-6, 0);
  }

  // what has to happen before the item can be bought
  function open(id) {
    const a = W.acts[id];
    if (a.open || a.done) return empty();
    return memo('open', id, () => {
      if (!a.needs || !a.needs.length) return null;
      let plan = empty();
      for (const c of a.needs) {
        plan = need(plan, c);
        if (!plan) return null;
      }
      return plan;
    });
  }

  // a resource nothing brings yet: the quickest action that creates a way to get it
  function source(name) {
    return memo('source', name, () => {
      let quick = null;
      const offer = (plan, res, more) => {
        if (plan && (!quick || plan.t < quick.plan.t)) quick = { plan, res, recipes: more || recipes };
      };
      for (const a of acts) {
        if (a.done) continue;
        if (a.makes && a.makes[name] > 0) {
          offer(open(a.id), W.res, Object.assign({}, recipes, { [name]: [a] }));
          continue;
        }
        const gift = a.gives && a.gives[name];
        const passive = PASSIVE.reduce((s, tail) => s + (a.effects[name + tail] || 0), 0);
        if (!gift && !(passive > 0)) continue;
        const r = Object.assign({}, W.res[name], gift ? { job: gift.job, perWorker: gift.perWorker, year: null } : null);
        if (passive > 0) {
          r.base += passive;
          if (r.year) r.year = { base: r.year.base + passive, perWorker: r.year.perWorker };
        }
        offer(done(a.id), Object.assign({}, W.res, { [name]: r }));
      }
      return quick;
    });
  }

  return { buy, done };
}

function answer(W, plan) {
  if (!plan) return { years: Infinity, path: [], limit: null };
  const slow = plan.list.reduce((b, x) => (!b || x.t > b.t ? x : b), null);
  const limit = slow && slow.cost ? slowestResource(slow.cost.res, W.free, slow.cost.direct, slow.t * DATA.ticksPerYear) : null;
  return { years: plan.t, path: plan.list.filter(x => x.id).map(x => x.id), limit };
}

function reach(W, goal) {
  const s = solver(W);
  if (goal.act) return answer(W, s.done(goal.act));
  const makers = Object.values(W.acts).filter(a => !a.done && a.effects[goal.effect] > 0);
  let best = climb(s, W, goal, makers, empty());
  // an item that cheapens a maker stays only when buying it first shortens the whole way
  for (const a of Object.values(W.acts)) {
    if (a.done || !a.lifts || !makers.some(m => a.lifts.prices[m.id])) continue;
    const first = s.buy(empty(), a.id, 0, 1);
    const plan = first && climb(s, W, goal, makers, first);
    if (plan && (!best || plan.t < best.t)) best = plan;
  }
  return answer(W, best);
}

// buys makers, the cheapest in time per unit of the effect first, until the goal is met
function climb(s, W, goal, makers, plan) {
  let have = W[goal.effect] || 0;
  for (let i = 0; have < goal.value; i++) {
    if (i >= MAX_ROUNDS) return null;
    let pick = null, score = Infinity, gained = 0;
    for (const a of makers) {
      if (!a.repeat && plan.units[a.id]) continue;
      const gain = a.effects[goal.effect];
      const chunk = a.repeat ? Math.max(1, Math.floor((goal.value - have) / gain / CHUNKS)) : 1;
      let n = chunk, next = s.buy(plan, a.id, 0, n);
      if (!next && n > 1) next = s.buy(plan, a.id, 0, n = 1);
      if (!next) continue;
      const rate = (next.t - plan.t) / (gain * n);
      if (rate < score) { pick = next; score = rate; gained = gain * n; }
    }
    if (!pick) return null;
    plan = pick;
    have += gained;
  }
  return plan;
}

const BRAIN = { timeTo, reach };
if (typeof module !== 'undefined') module.exports = BRAIN; else g.BRAIN = BRAIN;
})(this);
