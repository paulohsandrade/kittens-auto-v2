// Religion test: lots of worship/faith/gold so upgrades unlock and can be bought immediately.
const t = game.science.get('theology'); t.researched = true; t.unlocked = true;
game.religion.faith = 200000;            // worship (unlocks all early upgrades)
const f = game.resPool.get('faith'); f.maxValue = 1e6; f.value = 50000;
game.resPool.get('gold').value = 50000;
game.bld.get('temple').val = 20; game.bld.get('temple').on = 20; game.bld.get('temple').unlocked = true;
game.calculateAllEffects && game.calculateAllEffects();
