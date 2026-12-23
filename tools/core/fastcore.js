// Perf step 1a (docs/plans/perf-throughput.md): faster game core for the plain-Node harness only; same results.
// Off unless KG_FAST_CORE is set (corerun.js --fast-core). Patches in memory, never the game files on disk.
//  1. calcResourcePerTick: the effect names `res.name + "Ratio"` are built once per resource.
//  2. updateEffectCached of the managers: accumulate once per manager, skipping items that contribute nothing.
const fs = require('fs'), Module = require('module');

const SUF = ['PerTickBase', 'PerTickBaseSpace', 'JobRatio', 'GlobalRatio', 'Ratio', 'RatioReligion', 'SuperRatio', 'RatioGlobal', 'PerTickAutoprod', 'PerTickProd', 'PerTickAutoprodSpace', 'PerTickSpace', 'PerTick', 'PerTickRatio', 'DemandRatio', 'DemandWorkerRatioGlobal', 'PolicyRatio'];

// before game.js is required
function hook() {
  global.__mkK = r => {
    const o = {};
    for (const s of SUF) o[s] = Object.keys({ [r.name + s]: 1 })[0];   // internalized string: fast property lookups
    Object.defineProperty(r, '__k', { value: o, enumerable: false });
    return o;
  };
  const ext = Module._extensions['.js'];
  Module._extensions['.js'] = function (m, file) {
    if (!/kittensgame[\\/]game\.js$/.test(file)) return ext(m, file);
    const t = fs.readFileSync(file, 'utf8');
    const i = t.indexOf('calcResourcePerTick: function'), e = t.indexOf('perTick += resConsumption;', i);
    if (i < 0 || e < 0) throw new Error('fastcore: calcResourcePerTick not found');
    let n = 0;
    const body = t.slice(i, e).replace(/res\.name \+ "(\w+)"/g, (_, k) => {
      if (!SUF.includes(k)) throw new Error('fastcore: new effect suffix ' + k);
      n++; return 'KK(res).' + k;
    });
    if (n < 15) throw new Error('fastcore: only ' + n + ' effect names replaced');
    return m._compile('var KK=r=>r.__k||global.__mkK(r);\n' + t.slice(0, i) + body + t.slice(e), file);
  };
}

// after the game object is built
function patch(game) {
  const LDR = new Set(['catnipDemandRatio', 'fursDemandRatio', 'ivoryDemandRatio', 'spiceDemandRatio', 'unhappinessRatio']);
  const EMPTY = Object.freeze({});
  for (const n of ['workshop', 'religion', 'bld', 'challenges', 'prestige', 'space', 'time', 'science']) {
    const M = game[n];
    if (!M.updateEffectCached) continue;
    // 1: only researched items count; 2: only items that are on; 3: buildings not built
    const kinds = M.meta.map(g => {
      const s = g.provider ? String(g.provider.getEffect) : '';
      return s.includes('item.researched && item.effects') ? 1 : s.includes('item.effects[effect] * item.on') ? 2 : n === 'bld' ? 3 : 0;
    });
    M.updateEffectCached = function () {
      const ex = M.effectsCachedExisting, acc = new Map();
      let eb = this.effectsBase;
      if (eb) { eb = game.resPool.addBarnWarehouseRatio(eb); for (const k in eb) if (eb[k] && k in ex) acc.set(k, eb[k]); }
      for (let g = 0; g < this.meta.length; g++) {
        const G = this.meta[g], kind = kinds[g], P = G.provider;
        for (const m of G.meta) {
          if (kind === 1 && !m.researched || kind === 2 && !m.on ||
              kind === 3 && !m.on && !m.val && m.name !== 'magneto' && !(m.effects && 'coalRatioGlobal' in m.effects) && !m.stages) {
            m.totalEffectsCached = EMPTY; continue;
          }
          let ef = m.effects;
          if (m.stages) { const st = m.stages[m.stage || 0]; if (st && st.effects) ef = st.effects; }
          let tot = null;
          for (const k in ef) {
            if (!(k in ex)) continue;
            const v = (P ? P.getEffect(m, k) : ef[k]) || 0;
            if (v != 0) { (tot || (tot = {}))[k] = v; const c = acc.get(k); acc.set(k, (c === undefined ? 0 : c) + v); }
          }
          m.totalEffectsCached = tot || EMPTY;
        }
      }
      const all = game.globalEffectsCached;
      // like the original: every known effect gets a value in the global table, 0 included
      for (const k in ex) { let v = acc.get(k) || 0; if (LDR.has(k) && v !== 0) v = game.getLimitedDR(v, 1); const c = all[k]; all[k] = c === undefined ? v : c + v; }
    };
  }
  const map = game.village.map, orig = map.updateEffectCached;
  map.updateEffectCached = function () {
    const all = game.globalEffectsCached;
    for (const i in this.biomes) { const b = this.biomes[i]; if (b.unlocked) for (const k in b.effects) if (all[k] === undefined) all[k] = 0; }
    return orig.call(this);
  };
}

module.exports = { hook, patch };
