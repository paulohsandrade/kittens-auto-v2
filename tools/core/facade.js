// Native-sim facade skeleton (P1): `game.*` as the script sees it. Ported members are registered in PORTED;
// any other member access throws, so an unported dependency of kittens-auto.js is found at once (not silently wrong).
const PORTED = {};   // name -> value/getter; filled by P2+ (prices, effects, caps, ...)
function makeGame(meta, ported = PORTED) {
  const target = { meta, ...ported };
  return new Proxy(target, {
    get(t, k) {
      if (typeof k === 'symbol' || k in t) return t[k];
      throw new Error('native-sim: game.' + String(k) + ' is not ported yet');
    },
  });
}
module.exports = { makeGame, PORTED };
