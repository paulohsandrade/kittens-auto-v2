// Step 7.6: one click per new plan kind, in a throwaway test game (it edits the state: never point this at a real save).
// python tools/harness/kg.py --ticks 0 --log 0 --eval-file tools/harness/probes/newkinds76.js
(() => {
  const A = window.kgAuto, B = n => game.bld.get(n), R = n => game.resPool.get(n);
  const give = (n, v) => { const m = B(n); m.unlocked = true; m.val = v; m.on = v; };
  const refresh = () => { game.calculateAllEffects(); game.updateCaches(); game.resPool.update(); };
  const fill = () => {
    for (const r of game.resPool.resources) if (r.maxValue > 0) { r.value = r.maxValue; r.unlocked = true; }
    for (const n of ['starchart', 'steel', 'gear', 'scaffold', 'beam', 'slab', 'plate', 'concrate', 'alloy', 'parchment', 'manuscript', 'compedium', 'blueprint', 'ship']) { R(n).value = 100000; R(n).unlocked = true; }
  };
  // the local game source is one patch behind the script's KNOWN_GAME, and nothing new is bought on a changed game
  if (game.telemetry) game.telemetry.version = '1.6.1.12';
  for (const [n, v] of [['barn', 300], ['warehouse', 300], ['harbor', 300], ['hut', 100], ['library', 500], ['observatory', 500], ['amphitheatre', 500], ['oilWell', 100], ['field', 2000], ['reactor', 100]]) give(n, v);
  while (game.village.sim.getKittens() < 60) game.village.sim.addKitten();
  game.village.maxKittens = Math.max(game.village.maxKittens, 60);
  game.calendar.season = 0; game.calendar.day = 0;
  game.science.get('writing').unlocked = true; game.science.get('writing').researched = true;
  game.space.getProgram('orbitalLaunch').unlocked = true;
  game.diplomacy.get('lizards').unlocked = true;
  game.prestige.getPerk('ambassadors').unlocked = true; game.prestige.getPerk('ambassadors').researched = true;
  refresh();
  const logged = what => A.logLines.filter(l => l.endsWith(' ' + what)).length;
  // one entry alone in the plan, one cycle
  const click = (k, n) => {
    fill();
    A.planner.seen = null; A.planner.hold = {};
    A.mem.plan.length = 0; A.mem.plan.push({ k, n, c: 1, ord: 0 }); A.mem.head = 0;
    A.cycle(); refresh();
  };
  const out = {};
  click('sm', 'orbitalLaunch');
  out.mission = { val: game.space.getProgram('orbitalLaunch').val, log: logged('mission orbitalLaunch') };
  for (const p of game.space.planets) if (p.name === 'cath') p.unlocked = true;
  game.space.getBuilding('sattelite').unlocked = true;
  refresh();
  const sat = game.space.getBuilding('sattelite').val;
  click('sp', 'sattelite');
  out.space = { built: game.space.getBuilding('sattelite').val - sat, log: logged('space sattelite') };
  const emb = game.diplomacy.get('lizards').embassyLevel;
  click('em', 'lizards');
  out.embassy = { built: game.diplomacy.get('lizards').embassyLevel - emb, log: logged('embassy lizards') };
  click('tr', 'lizards');
  out.trade = { log: logged('trade lizards') };
  const open = () => game.diplomacy.races.filter(r => r.unlocked).length, before = open();
  click('ex', 'um');
  out.explorer = { log: logged('explorer um'), newRaces: open() - before };
  click('am', 'um');
  out.ambassador = { value: game.village.getJob('ambassador').value, log: logged('ambassador um') };
  for (let i = 0; i < 5; i++) { fill(); A.cycle(); refresh(); }
  out.ambassador.after = game.village.getJob('ambassador').value;
  // the Moon stays blocked
  game.space.getProgram('moonMission').unlocked = true;
  click('sm', 'moonMission');
  out.moon = { val: game.space.getProgram('moonMission').val, log: logged('mission moonMission') };
  // unknown kinds: skipped with a warning, never crafted
  const wood = () => A.logLines.filter(l => /craft/.test(l)).length;
  const crafted = wood();
  click('zz', 'wood');
  A.adopt('c:foo;sm:moonMission;em:lizards');
  out.unknown = { warnZz: logged('unknown plan item skipped: zz:wood'), warnC: logged('unknown plan item skipped: c:foo'), crafted: wood() - crafted, adopted: A.mem.plan.map(x => x.k + ':' + x.n) };
  out.dead = game.deadKittens;
  out.log = A.logLines.slice(0, 12);
  return out;
})()
