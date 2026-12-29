// V4 F4.1: on top of a 130-kitten save, a city with consumption between what winter and spring give, plus
// energy-hungry upgrades within reach. Run with energy-watch.
const B = n => game.bld.get(n);
const give = (n, v) => { const m = B(n); m.unlocked = true; m.val = Math.max(m.val, v); m.on = m.val; };
const pasture = B('pasture'); pasture.stage = 1; pasture.stages[1].stageUnlocked = true; give('pasture', 30);   // solar farms
give('steamworks', 40); give('oilWell', 20); give('biolab', 10); give('factory', 10); give('accelerator', 5); give('calciner', 1);
for (const n of ['pumpjack', 'biofuel']) game.workshop.get(n).unlocked = true;
game.calendar.season = 0; game.calendar.day = 0;
const refresh = () => { game.calculateAllEffects(); game.updateCaches(); game.resPool.update(); };
refresh();
for (const r of game.resPool.resources) if (r.maxValue > 0) r.value = r.maxValue;
for (const n of ['steel', 'gear', 'scaffold', 'beam', 'slab', 'plate', 'concrate', 'alloy']) game.resPool.get(n).value = 50000;
const pool = game.resPool, one = pool.getEnergyConsumptionRatio();
const more = Math.floor(((pool.energyProd + pool.energyWinterProd) / 2 - pool.energyCons) / one);
B('calciner').val += Math.max(0, more); B('calciner').on = B('calciner').val;
refresh();
