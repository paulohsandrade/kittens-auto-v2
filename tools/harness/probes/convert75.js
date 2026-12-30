// Step 7.5: stage conversion in a throwaway test game (it edits the state: never point this at a real save).
// python tools/harness/kg.py --ticks 0 --log 0 --eval-file tools/harness/probes/convert75.js
(() => {
  const A = window.kgAuto, B = n => game.bld.get(n), R = n => game.resPool.get(n);
  const NAMES = ['pasture', 'aqueduct', 'amphitheatre'];
  const give = (n, v) => { const m = B(n); m.unlocked = true; m.val = v; m.on = v; };
  const refresh = () => { game.calculateAllEffects(); game.updateCaches(); game.resPool.update(); };
  const fill = () => {
    for (const r of game.resPool.resources) if (r.maxValue > 0) { r.value = r.maxValue; r.unlocked = true; }
    for (const n of ['steel', 'gear', 'scaffold', 'beam', 'slab', 'plate', 'concrate', 'alloy']) R(n).value = 100000;
  };
  // storage: barns etc.; energy: factories draw it, reactors make it
  function town({ storage, factories, reactors, fields, kittens }) {
    for (const n of NAMES) { const m = B(n); m.stage = 0; m.stages[1].stageUnlocked = true; give(n, 5); }
    for (const n of ['barn', 'warehouse', 'harbor']) give(n, storage);
    give('factory', factories); give('reactor', reactors); give('field', fields);
    while (game.village.sim.getKittens() < kittens) game.village.sim.addKitten();
    game.village.maxKittens = Math.max(game.village.maxKittens, kittens);
    game.calendar.season = 0; game.calendar.day = 0;
    refresh(); fill();
    // the reset above looks like the player selling: forget what the script noted
    A.planner.seen = null; A.planner.hold = {};
  }
  const run = (cycles, keepFull = true) => {
    for (let i = 0; i < cycles; i++) { if (keepFull) fill(); A.cycle(); refresh(); }
    const o = { converts: A.logLines.filter(l => / convert /.test(l)).length };
    for (const n of NAMES) o[n] = B(n).stage + '/' + B(n).val;
    o.energy = Math.round(game.resPool.energyCons) + '/' + Math.round(game.resPool.energyWinterProd);
    return o;
  };
  const out = {};
  // the local game source is one patch behind the script's KNOWN_GAME, and no irreversible action runs on a changed game
  if (game.telemetry) game.telemetry.version = '1.6.1.12';
  town({ storage: 0, factories: 20, reactors: 0, fields: 0, kittens: 0 });
  out.noStorage = run(3, false);
  town({ storage: 300, factories: 20, reactors: 0, fields: 0, kittens: 60 });
  for (const n of NAMES) give(n, 5);
  refresh(); R('catnip').value = 0;
  A.mem.plan.length = 0;
  A.cycle(); refresh();
  out.noFood = { converts: A.logLines.filter(l => / convert /.test(l)).length };
  town({ storage: 300, factories: 20, reactors: 0, fields: 2000, kittens: 60 });
  out.short = run(5);
  give('reactor', 200); refresh();
  out.surplus = run(5);
  out.again = run(10);
  out.dead = game.deadKittens;
  out.kittens = game.village.getKittens();
  fill();
  out.diag = NAMES.map(n => { const m = B(n); return [n, m.unlocked, m.stage, m.stages[1].stageUnlocked, m.stages[1].prices.map(q => [q.name, q.val, Math.round(R(q.name).value), Math.round(R(q.name).maxValue)])]; });
  out.count = A.state.count;
  out.canBuy = A.guard.canBuy({ k: 'b', n: 'pasture', c: 1, ord: 99 });
  out.log = A.logLines.filter(l => /convert|pasture|aqueduct|amphitheatre/.test(l)).slice(0, 8);
  return out;
})()
