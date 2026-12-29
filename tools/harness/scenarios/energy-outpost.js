// V4 F4.1: lunar outposts as the only consumers (last in the shed order). Run with energy-watch.
const B = n => game.bld.get(n);
const set = (m, v) => { m.unlocked = true; m.val = v; m.on = v; };
const pasture = B('pasture'); pasture.stage = 1; pasture.stages[1].stageUnlocked = true; set(pasture, 30);
set(B('steamworks'), 40);
for (const n of ['oilWell', 'calciner', 'accelerator', 'factory', 'biolab']) set(B(n), 0);
game.calendar.season = 0; game.calendar.day = 0;
const refresh = () => { game.calculateAllEffects(); game.updateCaches(); game.resPool.update(); };
refresh();
for (const r of game.resPool.resources) if (r.maxValue > 0) r.value = r.maxValue;
game.resPool.get('uranium').value = 1e5;
const pool = game.resPool, one = 5 * pool.getEnergyConsumptionRatio();
set(game.space.getBuilding('moonOutpost'), Math.floor(((pool.energyProd + pool.energyWinterProd) / 2 - pool.energyCons) / one));
refresh();
