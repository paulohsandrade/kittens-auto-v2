// Ticket 04: the auto reset switch on TEST games (save with 130 kittens, first game).
// node tools/model/autoresettest.js CASE  -> one JSON line. The game's reset is replaced by a counter.
const path = require('path'), fs = require('fs'), { start, ROOT } = require('./node_game');

const SAVE = path.join(ROOT, 'tools/harness/saves/local/k130/s301.sav');
const ON = { toggles: { reset: true }, autoReset: 1 };
const CASES = {
  off: {},
  oldTick: { settings: { toggles: { reset: true } } },
  on: { settings: ON },
  cancel: { settings: ON, cancelAt: 150 },
  goal: { settings: Object.assign({ resetAt: [140, 170, 220, 320] }, ON) },
  run2: { settings: ON, resets: 1 },
  observe: { settings: Object.assign({ observeOnly: true }, ON) },
  challenge: { settings: ON, challenge: true },
  noBackup: { settings: ON, noBackup: true },
  // the religion upgrades bought and worship up: the closing turns it into TT before the request
  closing: { settings: Object.assign({ tap: 1, toggles: { reset: true, praise: true, adore: true, transcend: true } }, { autoReset: 1 }), closing: true },
};
// Ticket 08: the paragon burn at the end of game 4. Six Metaphysics bought (unless `pending`), paragon in hand set
const PERKS = ['engeneering', 'diplomacy', 'goldenRatio', 'divineProportion', 'chronomancy', 'astromancy'];
const BURN = { toggles: { reset: true, burnParagon: true }, autoReset: 1, burn: 1, resetAt: [130, 170, 220, 130] };
const burnCase = extra => Object.assign({ settings: BURN, resets: 3, paragon: 60 }, extra);
Object.assign(CASES, {
  burn: burnCase(),
  burnOff: burnCase({ settings: Object.assign({}, BURN, { toggles: { reset: true } }) }),
  burnRun3: burnCase({ resets: 2, settings: Object.assign({}, BURN, { resetAt: [130, 170, 130, 320] }) }),
  burnPending: burnCase({ pending: 'astromancy' }),
  burnBig: burnCase({ paragon: 150 }),
  burnGain: burnCase({ gain: true }),
});

(async () => {
  const name = process.argv[2], c = CASES[name];
  let asked = 0, askedAt = null, ttAtRequest = null, boughtAfter = 0, ticks = 0, g = null, atRequest = null, next = null;
  const setup = game => {
    if (c.resets) game.stats.getStat('totalResets').val = c.resets;
    if (c.challenge) game.challenges.getChallenge('winterIsComing').active = true;   // ironWill's flag is rewritten every tick
    if (c.closing) {
      const r = game.religion;
      for (const u of r.religionUpgrades) Object.assign(u, { val: 1, on: 1, unlocked: true });
      game.calculateAllEffects();
      r.faith = 500000; r.faithRatio = .05; r.transcendenceTier = 0;
    }
    if (c.paragon) {
      game.resPool.get('paragon').value = c.paragon;
      for (const n of PERKS) game.prestige.getPerk(n).researched = n !== c.pending;
    }
    const res = n => game.resPool.get(n).value;
    const internal = game._resetInternal;
    game.resetAutomatic = () => {
      asked++; askedAt = ticks; ttAtRequest = game.religion.transcendenceTier;
      atRequest = { paragon: res('paragon'), burned: res('burnedParagon') };
      if (!c.gain) return;
      internal.call(game);   // the game's real reset: what the next game starts with
      const saved = JSON.parse(global.LCstorage['com.nuclearunicorn.kittengame.savedata']).resources;
      const of = n => (saved.find(r => r.name === n) || { value: 0 }).value;
      next = { paragon: of('paragon'), burned: of('burnedParagon') };
    };
    game._resetInternal = () => {};
  };
  g = await start({ load: SAVE, script: path.join(ROOT, 'kittens-auto.js'), setup, settings: c.settings || {} });
  const { game, ka } = g;
  if (c.noBackup) {
    const real = localStorage.setItem.bind(localStorage);
    localStorage.setItem = (k, v) => { if (k === 'kgAuto.backup') throw new Error('full'); return real(k, v); };
  }
  const owned = () => JSON.stringify([game.bld.buildingsData.map(b => b.val), game.science.techs.map(t => t.researched), game.workshop.upgrades.map(u => u.researched)]);
  let before = null;
  for (let i = 0; i < 200; i++) {
    if (c.cancelAt && ticks >= c.cancelAt) ka.settings.toggles.reset = false;
    g.step();
    ticks += 20;
    if (asked && !before) before = owned();
  }
  if (before && before !== owned()) boughtAfter = 1;
  const backups = JSON.parse(localStorage.getItem('kgAuto.backup') || '[]').map(b => b.reason);
  process.stdout.write(JSON.stringify({ name, asked, askedAt, ttAtRequest, boughtAfter, backups, hint: ka.state.resetHint,
    kittens: game.village.getKittens(), deaths: game.deadKittens, atRequest, next,
    skipped: ka.logLines ? ka.logLines.filter(l => l.includes('burn')) : null }) + '\n');
  process.exit(0);
})().catch(e => { process.stderr.write(String(e && e.stack || e)); process.exit(1); });
