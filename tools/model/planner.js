// F2 planner (ARCHITECTURE_V4 sections 4-6): snapshot adapter, plan library, three search stages, intervention
// classes and the replan policy. Pure: no browser or game access. Runs in Node, in the Web Worker and in the page.
(function (g) {
'use strict';
const M = typeof require === 'function' ? require('./model.js') : g.KAModel;
const { I, IT } = M;
const YEAR = 4000, HORIZON = 600;
const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

// the script's Reader (kgAuto.snapshot) -> the model's format; a snapshot already in that format passes through
function adaptSnapshot(s) {
  if (!s || s.tempo) return s;
  const itens = {}, recursos = {};
  for (const k in s.items) {
    const x = s.items[k];
    itens[k] = { val: x.val, liberado: x.unlocked, on: x.on, estagio: x.stage || 0, precos: x.prices, razao: x.ratio };
  }
  for (const k in s.resources) { const r = s.resources[k]; recursos[k] = { valor: r.value, maximo: r.max || 0, porTick: isFinite(r.perTick) ? r.perTick : 0 }; }
  const v = s.village, rel = s.religion || {}, p = s.prestige || {}, t = s.time;
  return {
    schema: 1, versao: s.version,
    tempo: { tick: t.tick, ano: t.year, estacao: t.season, dia: t.day, festival: t.festival },
    recursos, itens,
    vila: { gatinhos: v.kittens, maximo: v.max, felicidade: v.happiness, empregos: v.jobs, lider: v.leader || null, embaixadaNagas: v.nagaEmbassies || 0 },
    religiao: { fe: rel.faith, worship: rel.worship, epifania: rel.epiphany, TT: rel.tt, obeliscos: (itens['c:blackObelisk'] || {}).on || 0, ateismo: ((s.challenges || {}).atheism || {}).done || 0, hg: rel.hg || 1, mkR: rel.mkR || 1 },
    prestigio: { paragon: p.paragon, burnedParagon: p.burnedParagon, karma: p.karma, perks: Array.isArray(p.perks) ? p.perks : Object.keys(p.perks || {}) },
    desconhecidos: s.unknown || s.desconhecidos || [],
    ...(s.racas && { racas: s.racas }),
  };
}

const keyOf = i => (typeof i === 'string' ? i : IT[i].key);   // a string is 'em:<race>' or 'tr:<race>'
const text = plan => plan.filter(x => x[1] > 0).map(x => keyOf(x[0]) + (x[1] > 1 ? '*' + x[1] : '')).join(';');
const merge = plan => {
  const out = [];
  for (const [i, n] of plan) { const last = out[out.length - 1]; if (last && last[0] === i) last[1] += n; else out.push([i, n]); }
  return out;
};

// put in front of an entry the unlocking item it lacks (neither owned, nor anywhere in the plan). One the plan
// buys later is left where it is: pulling it forward broke the order and stalled a new game at 36 kittens
function withRequirements(sim, plan) {
  const have = new Set();   // owned or already in out
  IT.forEach((x, i) => { if (sim.c[i] > 0) have.add(i); });
  const later = new Set(plan.map(p => p[0]));   // bought somewhere in the plan, or inserted
  const out = [];
  const add = (i, n, depth) => {
    if (typeof i === 'string') { out.push([i, n]); return; }
    const x = IT[i];
    if (!have.has(i) && !x.start && !sim.open0[i] && x.pre.length && x.key[0] !== 'r' && depth < 8 && !x.pre.some(k => have.has(I[k]) || later.has(I[k]))) { later.add(I[x.pre[0]]); add(I[x.pre[0]], 1, depth + 1); }
    out.push([i, n]); have.add(i);
  };
  for (const [i, n] of plan) add(i, n, 0);
  return out;
}

// replans keep the year-0 religion (owner's decision, F3.2): the game's religion is only for Adore and Transcend
const AS_BEFORE = { relGame: false };
// fullPlan (off by default): simulate with the game's rules (relGame), so the plan may hold embassies
const mode = fullPlan => (fullPlan ? {} : AS_BEFORE);
// plan entries the search may insert: one embassy and one trade for each known race (or race explorers may still
// open for sure), explorers, and one ambassador (with the perk)
function embassies(snap) {
  const { sim } = M.criar(snap, mode(true));
  const base = ['lizards', 'sharks', 'griffins'];
  let novas = sim.trX && sim.abertas.length ? [...base, 'nagas', 'zebras', 'spiders', 'dragons'].filter(n => sim.racas[n] && !sim.abertas.includes(n)) : [];
  if (novas.length > 1 && novas.every(n => base.includes(n))) novas = [];   // only the draw is left
  const races = sim.abertas.concat(novas);
  return [...(novas.length ? ['ex:um'] : []), ...(sim.c[M.I['k:ambassadors']] ? ['am:um'] : []), ...races.filter(n => sim.precoEmbaixada(n) !== null).map(n => 'em:' + n),
    ...races.filter(n => sim.troca(n, 0) !== null).map(n => 'tr:' + n)];
}

// every item the search may insert (fullPlan only), each with the requirement it lacks in front of it.
// Owned one-time items and closed ones never; perks, ziggurats and obelisk works only when open now
function items(snap) {
  const { sim } = M.criar(snap, mode(true));
  const out = [];
  IT.forEach((x, i) => {
    const kind = x.key.split(':')[0];
    if (sim.closed[i] === 1 || (x.ratio <= 1 && kind !== 'a' && sim.c[i] > 0)) return;
    if ((kind === 'k' || kind === 'z' || kind === 'c') && !sim.open(i)) return;
    out.push(withRequirements(sim, [[i, 1]]));
  });
  return out;
}

// remaining part of a full plan for this snapshot
function adapt(snap, plan, fullPlan) {
  const { sim } = M.criar(snap, mode(fullPlan));
  return merge(withRequirements(sim, snap ? M.adaptar(sim, plan) : plan));
}

// 4-8 starting plans: the ones given plus cheap variants of the first. One per next(), so the page can slice it.
function* variants(snap, plans, fullPlan) {
  const base = plans.map(p => (typeof p === 'string' ? M.parsePlan(p) : p)).filter(p => p.length);
  if (!base.length) return;
  const { sim } = M.criar(snap, mode(fullPlan));
  const rest = p => merge(withRequirements(sim, snap ? M.adaptar(sim, p) : p));
  const main = base[0];
  let first = null, n = 0;
  for (const p of base) { const v = merge(snap ? M.adaptar(sim, p) : p); first = first || v; n++; yield v; }
  for (const p of base) { n++; yield rest(p); }
  // stable reorder inside blocks of 40 entries: entries matching `re` go first
  const front = (p, re) => {
    const res = [];
    for (let a = 0; a < p.length; a += 40) { const b = p.slice(a, a + 40); res.push(...b.filter(x => re.test(keyOf(x[0]))), ...b.filter(x => !re.test(keyOf(x[0])))); }
    return res;
  };
  for (const v of [
    () => rest(main.filter(x => keyOf(x[0])[0] !== 'p')),
    () => front(first, /^b:(barn|warehouse|harbor)|Barns|Warehouses/),
    () => front(first, /^b:(hut|logHouse|mansion|field|pasture|aqueduct)$/),
    () => front(first, /^t:|^b:(library|academy|observatory)$/),
    () => rest(main.filter(x => keyOf(x[0])[0] !== 'r')),
  ]) if (n++ < 8) yield v();
}
const library = (snap, plans) => [...variants(snap, plans)];

// switch plans only for a gain above 1 year and 2% of what is left
function better(gainTicks, remaining) { return gainTicks > YEAR && gainTicks > .02 * Math.max(YEAR, remaining); }

let seed = 12345;
const rnd = () => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; };
// one small change within the first `span` entries
function mutate(plan, span, pool, ems, chains) {
  const p = plan.map(x => x.slice());
  const n = Math.min(p.length, span);
  if (!n) return p;
  const a = Math.floor(rnd() * n);
  if (chains && chains.length && rnd() < .1) {
    p.splice(a, 0, ...chains[Math.floor(rnd() * chains.length)].map(x => x.slice()));
    return merge(p);
  }
  // no extra random draw without embassies: the search stays as it was
  if (ems && ems.length && rnd() < .1) {
    const e = ems[Math.floor(rnd() * ems.length)];
    p.splice(a, 0, [e, e.startsWith('tr:') ? 1 + Math.floor(rnd() * 20) : 1]);   // trades come in batches
    return merge(p);
  }
  const how = rnd();
  if (how < .35) { const [t] = p.splice(a, 1); p.splice(Math.max(0, Math.min(p.length, a + Math.round((rnd() - .5) * 60))), 0, t); }
  else if (how < .55) { const b = Math.floor(rnd() * n); [p[a], p[b]] = [p[b], p[a]]; }
  else if (how < .7) p.splice(a, 1);
  else if (how < .85) { const src = pool.length ? pool[Math.floor(rnd() * pool.length)] : p[a]; p.splice(a, 0, [src[0], 1]); }
  else if (p[a][1] > 1 && rnd() < .5) p[a][1]--;
  else { const b = Math.min(p.length - 1, a + 1 + Math.floor(rnd() * 8)); const [t] = p.splice(b, 1); p.splice(a, 0, t); }
  return merge(p);
}

// one evaluation that can be spread over many calls: run(deadline) -> result, or null when time ran out
// goal = kittens to reach in this run (130, 170, 220 or 320); the higher goals need a longer horizon
const horizonOf = goal => goal > 130 ? 1000 : HORIZON;
// elapsed = ticks already spent in this game: the TT discount is on the whole game, the cost is what is left
function evaluation(snap, plan, window, fullPlan, goal = 130, elapsed = 0) {
  const { sim, opts } = M.criar(snap, Object.assign({ window }, mode(fullPlan)));
  const t0 = sim.t, horizon = horizonOf(goal), start = { tt: sim.tt, epiphany: sim.epiphany };
  opts.tmax = t0 + horizon * YEAR;
  let rest = plan;
  return deadline => {
    opts.deadline = deadline;
    const res = M.avancar(sim, rest, opts, { gatinhos: goal });
    if (res.paused) { rest = res.rest; return null; }
    if (res.reached) return { cost: M.runScore(elapsed + sim.t - t0, M.endOf(sim), start) - elapsed, reached: true, k: sim.k };
    return { cost: horizon * YEAR * (1 + Math.max(0, goal - sim.k) / goal) - sim.mk, reached: false, k: sim.k };
  };
}

// A planning job. step(budgetMs) works for about that long and returns {msg} when there is something to report,
// {done} at the end. Stage 1 (<= 500 ms): library; stage 2 (<= 10 s): local repair near the present;
// stage 3 (<= 2 min): annealing. The page fallback runs only stage 1 (limitMs <= 500) with a 4 ms budget.
function job({ snapshot, library: lib, currentPlan, window = 25, limitMs = 120000, offline = false, fullPlan = false, goal = 130, elapsed = 0 }) {
  const snap = adaptSnapshot(snapshot);
  const ems = fullPlan ? embassies(snap) : null;
  const chains = fullPlan ? items(snap) : null;
  const t0 = now();
  let cands = null, building = null, parsed = null, current = null, running = null, candidate = null;
  let at = 0, best = null, cur = null, curCost = null, currentCost = null, stage = 1, sent = 0;
  const report = final => ({ plan: text(best.plan), cost: best.cost, reached: best.reached, currentCost, stage, final, ms: Math.round(now() - t0) });
  const t1 = Math.min(500, limitMs), t2 = Math.min(10000, limitMs), t3 = offline ? limitMs : Math.min(120000, limitMs);
  const toStage2 = () => { stage = 2; running = null; cur = best.plan; curCost = best.cost; sent = best.cost; return { msg: report(limitMs <= 500), done: limitMs <= 500 }; };
  return {
    step(budgetMs = 30) {
      const end = now() + budgetMs, el = now() - t0;
      // the candidates are built one small piece per call
      if (!cands) {
        if (currentPlan && !parsed) { parsed = M.parsePlan(currentPlan); return {}; }
        if (!building) {
          current = parsed ? merge(parsed) : [];   // already only what is left
          building = { list: current.length ? [current] : [], more: variants(snap, lib, fullPlan) };
          return {};
        }
        const v = building.more.next();
        if (v.done) cands = building.list; else building.list.push(v.value);
        return {};
      }
      if (stage === 1) {
        // past 500 ms, or when the next one would not fit: answer with the best so far (never with none)
        if (best && (at >= cands.length || el + el / at * 1.15 >= t1)) return toStage2();
        if (!running) running = evaluation(snap, cands[at], window, fullPlan, goal, elapsed);
        const s = running(end);
        if (!s) return {};
        running = null;
        if (at === 0 && current.length) currentCost = s.cost;
        if (!best || s.cost < best.cost) best = { plan: cands[at], cost: s.cost, reached: s.reached };
        at++;
        return {};
      }
      if (el >= t3) return { msg: report(true), done: true };
      if (stage === 2 && el >= t2) {
        stage = 3;
        const m = best.cost < sent ? report(false) : null; sent = best.cost;
        return m ? { msg: m } : {};
      }
      if (!running) {
        const span = stage === 2 ? 60 : cur.length;
        candidate = mutate(cur, span, cands[cands.length - 1], ems, chains);
        if (rnd() < .5) candidate = mutate(candidate, span, best.plan, ems, chains);
        running = evaluation(snap, candidate, window, fullPlan, goal, elapsed);
      }
      const s = running(end);
      if (!s) return {};
      running = null;
      const temp = stage === 3 ? YEAR * .5 * Math.max(.02, 1 - (el - t2) / (t3 - t2)) : 0;
      if (s.cost <= curCost || (temp && rnd() < Math.exp((curCost - s.cost) / temp))) { cur = candidate; curCost = s.cost; }
      if (s.cost < best.cost) best = { plan: candidate, cost: s.cost, reached: s.reached };
      return {};
    },
  };
}
const score = (snap, plan, window, fullPlan, goal, elapsed) => evaluation(snap, plan, window, fullPlan, goal, elapsed)(0);

// ---------------------------------------------------------------- player intervention (section 6)
// changes: what happened outside the script, {bought:[{key, delayYears, planned}], sold:[key], off:[key]}
// ctx: {blockedPlanItem, reset, challenge, tt, jump, load, death, goal, strangeInYear}
function classify(changes, ctx) {
  const c = ctx || {};
  const why = c.blockedPlanItem ? 'a policy blocks part of the plan' : c.reset ? 'reset' : c.challenge ? 'a challenge started' : c.tt ? 'Transcendence tier changed'
    : c.jump ? 'time jumped' : c.load ? 'a save was loaded' : c.death ? 'a kitten died' : c.goal ? 'the goal changed' : '';
  if (why) return { cls: 'C', why };
  if ((changes.sold || []).length) return { cls: 'B', why: 'a building was sold' };
  if ((changes.bought || []).some(x => !x.planned && x.delayYears >= .5)) return { cls: 'B', why: 'a costly purchase outside the plan' };
  if ((c.strangeInYear || 0) >= 3) return { cls: 'B', why: 'several purchases outside the plan' };
  return (changes.bought || []).length || (changes.off || []).length ? { cls: 'A', why: '' } : { cls: '', why: '' };
}

// When to replan, with the anti back-and-forth rules. Years are game years (fractional).
function policy() {
  return {
    expected: null, expectedAt: 0, lastCheck: null, strikes: 0, strikeAt: 0, lastReplan: -1e9, history: [], factor: 1, warn: false,
    adopted(cost, year) { this.expected = cost; this.expectedAt = year; this.strikes = 0; this.lastCheck = year; },
    due(year) { return this.lastCheck === null || year - this.lastCheck >= (this.strikes ? 1 : 5); },
    // a fresh forecast of the current plan: replan after two bad checks 1 year apart
    check(cost, year) {
      this.lastCheck = year;
      if (this.expected === null) { this.adopted(cost, year); return false; }
      const left = Math.max(0, this.expected - (year - this.expectedAt) * YEAR);
      const bad = cost - left > Math.max(2 * YEAR, .03 * left) * this.factor;
      if (!bad) { this.strikes = 0; return false; }
      if (this.strikes && year - this.strikeAt < 1) return false;
      this.strikes++; this.strikeAt = year;
      return this.strikes >= 2 && year - this.lastReplan >= 5;
    },
    replanned(year, gained) {
      this.lastReplan = year; this.strikes = 0;
      this.history = this.history.filter(h => year - h.year < 20).concat({ year, gained });
      if (this.history.filter(h => !h.gained).length >= 3) { this.factor *= 2; this.warn = true; this.history = []; }
    },
  };
}

// reset advice (reset.js, only in the script) on the script's raw snapshot
function resetJob(m) {
  const snap = adaptSnapshot(m.snapshot);
  snap.anarquia = !!((m.snapshot.challenges || {}).anarchy || {}).active;
  return g.KAReset.adviceJob(snap, m.plan, Object.assign({ target: m.target }, m.windows && { windows: m.windows }));
}

const P = { withRequirements, resetJob,adaptSnapshot, adapt, library, score, job, classify, policy, better, mutate, text, embassies, YEAR };
if (typeof module !== 'undefined') module.exports = P; else g.KAPlanner = P;

// inside a Web Worker: answer the page, in blocks of at most ~50 ms so that 'cancel' is heard
if (typeof module === 'undefined' && typeof g.postMessage === 'function' && typeof g.document === 'undefined') {
  let lib = [], active = null;
  const pump = () => {
    const run = active;
    if (!run) return;
    try {
      const end = now() + 30;
      do {
        const r = run.job.step(30);
        if (r.msg) g.postMessage(Object.assign({ type: 'plan', id: run.id }, r.msg));
        if (r.done) { active = null; return; }
      } while (now() < end);
    } catch (e) { active = null; g.postMessage({ type: 'error', id: run.id, why: String(e && e.message || e) }); return; }
    setTimeout(pump, 0);
  };
  g.onmessage = ev => {
    const m = ev.data;
    try {
      if (m.type === 'start') { lib = m.library; g.postMessage({ type: 'ready' }); }
      else if (m.type === 'plan') { active = { id: m.id, job: job({ snapshot: m.snapshot, library: lib, currentPlan: m.currentPlan, window: m.window, limitMs: m.limitMs, fullPlan: m.fullPlan, goal: m.goal, elapsed: m.elapsed }) }; setTimeout(pump, 0); }
      else if (m.type === 'evaluate') { const snap = adaptSnapshot(m.snapshot); g.postMessage({ type: 'evaluated', id: m.id, cost: score(snap, M.parsePlan(m.plan), m.window, m.fullPlan, m.goal, m.elapsed).cost }); }
      else if (m.type === 'cancel') active = null;
      else if (m.type === 'reset') {   // its own worker: one simulation per slice
        const j = resetJob(m);
        const slice = () => {
          try {
            const r = j.step();
            g.postMessage(Object.assign({ type: 'reset', id: m.id }, r));
            if (!r.result) setTimeout(slice, 0);
          } catch (e) { g.postMessage({ type: 'error', id: m.id, why: String(e && e.message || e) }); }
        };
        setTimeout(slice, 0);
      }
    } catch (e) { g.postMessage({ type: 'error', id: m.id, why: String(e && e.message || e) }); }
  };
}
})(this);
