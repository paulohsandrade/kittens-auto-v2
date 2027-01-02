// Facts the game does not expose in a table (ticket 05). Only data: coefficients { base, per, of }, no logic.
(function (g) {
const DATA = {
  roles: { praiseSpends: 'faith', worship: 'faith' },
  toggles: { k: 'metaphysics', sm: 'Moon', sp: 'Moon' },
  // where the game keeps each kind of item, and which managers a "what if" derives (ticket 06)
  getters: {
    b: ['bld', 'get'], st: ['bld', 'get'], t: ['science', 'get'], p: ['science', 'getPolicy'], u: ['workshop', 'get'],
    k: ['prestige', 'getPerk'], r: ['religion', 'getRU'], zu: ['religion', 'getZU'], tu: ['religion', 'getTU'],
    sm: ['space', 'getProgram'], sp: ['space', 'getBuilding'], x: ['workshop', 'getCraft'],
    em: ['diplomacy', 'get'], tr: ['diplomacy', 'get']
  },
  managers: ['resPool', 'workshop', 'bld', 'calendar', 'village', 'religion', 'prestige', 'challenges',
    'diplomacy', 'science', 'space'],
  recalculated: ['buildings', 'spaceBuilding'],
  manualJobs: ['engineer'],
  // food rule: later seasons count a cold winter only after this year (the game rolls weather past year 3)
  coldAfterYear: 2,
  // js/calendar.js: ticksPerDay 10, daysPerSeason 100, 4 seasons
  ticksPerYear: 4000,
  // where the game keeps season and weather
  clock: 'calendar',
  liftRatios: /(barnRatio|warehouseRatio|PriceRatio)$/,  // effects that widen storage or cheapen prices
  priceRatio: /PriceRatio$/,  // effects that cheapen prices
  // challenges the game's catnip formulas read: one drops paragon, one makes idle kittens eat as workers
  foodChallenges: { noParagon: 'winterIsComing', noIdleDiscount: 'anarchy' },
  // 1. trade drops computed in code, not in race.sells: js/diplomacy.js (tradeImpl, zebra block)
  trade: {
    cost: { catpower: 'manpower', money: 'gold' },
    // every race also gives these (js/diplomacy.js, tradeImpl L936-959): chance from the game's own method;
    // amount = base + perRatio * tradeRatio on average; past 100% chance the amount is multiplied if `overflow`
    always: [
      { name: 'spice', chance: 'getSpiceTradeChance', amount: { base: 25, perRatio: 25 }, overflow: true },
      { name: 'blueprint', chance: 'getBlueprintTradeChance', amount: { base: 1, perRatio: 0 }, overflow: false }
    ],
    extra: [{ race: 'zebras', name: 'titanium', chance: { base: 0.15, per: 0.0035, of: 'ship' }, amount: { base: 1.5, per: 0.03, of: 'ship' },
      boost: { effect: 'zebraRelationModifier', building: 'tradepost', of: 'tradeRatio' } }]
  },
  // 2. hunting: js/village.js (huntFraction, gainHuntRes); irwinHallRandom(n) averages n/2
  hunt: {
    cost: { name: 'manpower', val: 100, discount: 'huntCatpowerDiscount' },
    skill: { effect: 'hunterRatio', leader: 'manager' },
    drops: [
      { name: 'furs', chance: { base: 1, per: 0 }, amount: { base: 40, per: 32.5 } },
      { name: 'ivory', chance: { base: 0.45, per: 0.02 }, amount: { base: 25, per: 20 } }
    ]
  },
  // 3. explorers: js/diplomacy.js (SendExplorersButtonController, unlockRandomRace)
  explore: {
    prices: [{ name: 'manpower', val: 1000 }],
    races: {
      nagas: { res: 'culture', min: 1500 },
      zebras: { res: 'ship', min: 1 },
      spiders: { res: 'ship', min: 100, cap: 'science', capOver: 125000 },
      dragons: { act: 't:nuclearFission' }
    }
  },
  // 4. actions that open by a condition instead of `unlocks`
  // tu: the panel only shows after this research (js/religion.js L3264); `unlocked` survives a reset
  needs: { em: ['t:writing'], tu: ['t:cryptotheology'] },
  // kinds that only show while this building is on: js/religion.js (getHasUnlockedUnicornSacrifice, ziggurat tab)
  needsBuilding: { zu: 'ziggurat' },
  // path of the embassy button class under `classes`
  embassyButton: ['diplomacy', 'ui', 'EmbassyButtonController'],
  // field of `unlocks` -> action kind
  unlockKinds: { buildings: 'b', tech: 't', upgrades: 'u', policies: 'p', crafts: 'x', spaceMission: 'sm', spaceBuilding: 'sp', perks: 'k', zigguratUpgrades: 'zu' }
};
if (typeof module !== 'undefined') module.exports = DATA; else g.DATA = DATA;
})(this);
