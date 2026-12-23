(// Static-data dump of the Kittens Game. A function EXPRESSION (so it works both in Node via eval and in Chromium via kg.py --eval).
// (function(game){...}) -> plain JSON-able object. Functions become the string "<fn>" (their source is NOT data: ports live in tools/core/*.js).
(function (game) {
  const SKIP = new Set(['togglable', 'shortTitle', 'modifiers', 'terraformingMaxKittensRatio', 'totalEffectsCached', 'game', 'manager', 'tab', 'domNode', 'controller', 'model', 'ui', 'buttons', 'panel', 'parent', 'btn', 'link', 'div', 'container', 'handler', 'visible', 'label', 'description', 'flavor', 'title', 'tooltip', 'effectDesc']);
  const DYN = new Set(['val', 'on', 'unlocked', 'researched', 'owned', 'rate', 'isAutomationEnabled', 'lackResConvert', 'jammed', 'isDisabled', 'wasUnlocked', 'highlight', 'perTickCached', 'maxValue', 'isHidden', 'value', 'isRunning', 'reserve']);
  const seen = new WeakSet();
  function ser(v, d, noEff) {
    if (typeof v === 'function') return '<fn>';
    if (v === null || typeof v !== 'object') return typeof v === 'number' && !isFinite(v) ? String(v) : v;
    if (seen.has(v) || d > 7) return '<ref>';
    if (v.nodeType || v === game) return '<ref>';
    seen.add(v);
    let r;
    if (Array.isArray(v)) r = v.map(e => ser(e, d + 1, noEff));
    else { noEff = noEff || typeof v.calculateEffects === 'function'; r = {}; for (const k of Object.keys(v).sort()) { if (SKIP.has(k) || (noEff && (k === 'effects' || k === 'effectsCalculated')) || (d <= 1 && DYN.has(k))) continue; r[k] = ser(v[k], d + 1, noEff); } }
    seen.delete(v);
    return r;
  }
  const out = {};
  const mgr = { bld: 'meta', workshop: 'meta', science: 'meta', religion: 'meta', space: 'meta', time: 'meta', prestige: 'meta', challenges: 'meta', void: 'meta' };
  for (const m of Object.keys(mgr)) { const mm = game[m]; if (!mm || !mm[mgr[m]]) continue; out[m] = mm[mgr[m]].map(sec => ser(sec.meta ? sec.meta : sec, 0)); }
  if (game.resPool) out.resources = game.resPool.resources.map(r => ser(r, 0));
  if (game.village) out.jobs = ser(game.village.jobs, 0);
  if (game.diplomacy) out.races = ser(game.diplomacy.races, 0);
  if (game.science && game.science.policies) out.policies = ser(game.science.policies, 0);
  out.calendar = ser({ seasons: game.calendar.seasons, daysPerSeason: game.calendar.daysPerSeason, seasonsPerYear: game.calendar.seasonsPerYear, cycles: game.calendar.cycles, festivals: game.calendar.festivals }, 0);
  return out;
})
)(game)