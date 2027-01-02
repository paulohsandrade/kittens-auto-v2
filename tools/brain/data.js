// Facts the game does not expose in a table (ticket 05). Only data: coefficients { base, per, of }, no logic.
(function (g) {
const DATA = {
  roles: { praiseSpends: 'faith', worship: 'faith' },
  toggles: { k: 'metaphysics', sm: 'Moon', sp: 'Moon' },
  manualJobs: ['engineer'],
  // 1. trade drops computed in code, not in race.sells: js/diplomacy.js (tradeImpl, zebra block)
  trade: {
    cost: { catpower: 'manpower', money: 'gold' },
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
  needs: { em: ['t:writing'] },
  // path of the embassy button class under `classes`
  embassyButton: ['diplomacy', 'ui', 'EmbassyButtonController'],
  // field of `unlocks` -> action kind
  unlockKinds: { buildings: 'b', tech: 't', upgrades: 'u', policies: 'p', crafts: 'x', spaceMission: 'sm', spaceBuilding: 'sp', perks: 'k' }
};
if (typeof module !== 'undefined') module.exports = DATA; else g.DATA = DATA;
})(this);
