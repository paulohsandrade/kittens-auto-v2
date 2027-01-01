// Step 7: the script buys the Metaphysics perks, on TEST games (a 130-kitten save from tools/harness/k130saves.py).
// node tools/model/perktest.js CASE  -> one JSON line. One game per case; it is edited only before the measurement.
const fs = require('fs'), path = require('path'), { start, ROOT } = require('./node_game');

const SAVE = path.join(ROOT, 'tools/harness/saves/local/k130/s301.sav');
const ON = { metaphysics: true };
const CASES = {
  off: { toggles: { metaphysics: false } },
  oldTick: { perks: 0 },
  run1: { resets: 0 },
  noTech: { noTech: true },
  early: {},
  golden: { kittens: 156 },
  poor: { paragon: 7 },
  hungry: { hungry: true },
  years: { kittens: 156, years: 10 },
};
const PERKS = ['engeneering', 'diplomacy', 'goldenRatio', 'divineProportion', 'chronomancy', 'astromancy'];

(async () => {
  const name = process.argv[2], c = CASES[name];
  if (!fs.existsSync(SAVE)) throw new Error('missing ' + SAVE);
  let deaths0 = 0, resets = 0;
  const setup = game => {
    for (const f of ['reset', 'resetAutomatic', '_resetInternal']) game[f] = () => { resets++; };
    const tech = game.science.get('metaphysics');
    if (!c.noTech) {
      tech.unlocked = tech.researched = true;
      game.unlock(tech.unlocks);
    } else tech.researched = false;
    game.stats.getStat('totalResets').val = c.resets === undefined ? 1 : c.resets;
    const paragon = game.resPool.get('paragon');
    paragon.value = c.paragon === undefined ? 60 : c.paragon;
    paragon.unlocked = true;
    if (c.kittens) {
      const m = game.bld.get('mansion');
      m.val += 30; m.on += 30;
      game.calculateAllEffects();
      game.updateCaches();
      while (game.village.getKittens() < c.kittens) game.village.sim.addKitten();
    }
    if (c.hungry) {   // no fields, no farm upgrades, no solar bonus: the farmers alone are not enough
      for (const n of ['field', 'pasture', 'aqueduct']) Object.assign(game.bld.get(n), { val: 0, on: 0 });
      for (const n of ['mineralHoes', 'ironHoes']) game.workshop.get(n).researched = false;
      for (const u of game.religion.religionUpgrades) if (u.name === 'solarRevolution') Object.assign(u, { val: 0, on: 0 });
    }
    game.calculateAllEffects();
    game.updateCaches();
    deaths0 = game.deadKittens;
  };
  const settings = { toggles: c.toggles || ON, tap: 1, perks: c.perks === 0 ? undefined : 1 };
  const g = await start({ load: SAVE, script: path.join(ROOT, 'kittens-auto.js'), setup, settings });
  const { game, ka } = g;
  const errors = [], real = console.error;
  console.error = (...a) => { errors.push(a.join(' ').slice(0, 200)); real(...a); };
  const kittens0 = game.village.getKittens();
  if (c.years) g.runTo(game.calendar.year + c.years);
  else for (let i = 0; i < 5; i++) g.step();
  process.stdout.write(JSON.stringify({
    name, resets, errors: errors.slice(0, 3), kittens0, kittens: game.village.getKittens(), deaths: game.deadKittens - deaths0,
    bought: PERKS.filter(n => game.prestige.getPerk(n).researched), paragon: Math.round(game.resPool.get('paragon').value * 100) / 100,
    hint: ka.state.perkHint, log: ka.logLines.filter(l => /metaphysics/.test(l)),
    backups: JSON.parse(localStorage.getItem('kgAuto.backup') || '[]').map(b => b.reason),
  }) + '\n');
  process.exit(0);
})().catch(e => { process.stderr.write(String(e && e.stack || e)); process.exit(1); });
