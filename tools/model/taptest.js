// F3.2: the script's Transcend / Adore / Praise (ARCHITECTURE_V4 sections 7 and 8) on TEST games.
// node tools/model/taptest.js CASE  -> one JSON line. Each case is one game made from a corpus save with the religion
// upgrades bought (initial condition of the test game; nothing is changed while it is measured).
const path = require('path'), { start, ROOT } = require('./node_game');

const SAVE = path.join(ROOT, 'tools/model/corpus/g08_y200.txt');
const PRICE = .0118;   // epiphany for the first Transcend
const ALL = { praise: true, adore: true, transcend: true };
const CASES = {
  offBoth: { epi: 3 * PRICE },
  offAdore: { epi: 0 },
  oldTicks: { epi: 3 * PRICE, toggles: ALL, tap: 0 },
  on: { epi: 3 * PRICE, toggles: ALL },
  lowEpiphany: { epi: 1.2 * PRICE, toggles: ALL },
  bonusLost: { epi: 0, worship: 500000, toggles: ALL },
  noPraise: { epi: 0, toggles: { praise: false, adore: true, transcend: true } },
  transcendOff: { epi: 3 * PRICE, toggles: { praise: true, adore: true, transcend: false } },
  offYears: { epi: 3 * PRICE, years: 10 },
  onYears: { epi: 3 * PRICE, toggles: ALL, years: 10 },
  // F3.3c, the reset advice line: adviceOn (the real 3 windows) and adviceOff must leave the same game
  adviceOn: { epi: 0, bare: true, advice: true },
  adviceOff: { epi: 0, bare: true, advice: false },
  adviceAdore: { epi: 0, worship: 5000000, advice: { windows: [20, 24] } },
};

(async () => {
  const name = process.argv[2], c = CASES[name], calls = [];
  let confirm = null, deaths0 = 0, resets = 0;
  const setup = game => {
    const r = game.religion;
    for (const u of r.religionUpgrades) Object.assign(u, { val: 1, on: 1, unlocked: true });
    if (c.bare) for (const u of r.religionUpgrades) if (u.name === 'apocripha' || u.name === 'transcendence') Object.assign(u, { val: 0, on: 0 });
    game.calculateAllEffects();
    for (const f of ['reset', 'resetAutomatic', '_resetInternal']) game[f] = () => { resets++; };
    r.faith = c.worship || 3000; r.faithRatio = c.epi; r.transcendenceTier = 0;
    const faith = game.resPool.get('faith');
    faith.value = faith.maxValue * .9;
    confirm = game.ui.confirm; deaths0 = game.deadKittens;
    for (const f of ['resetFaith', 'transcend', 'praise']) {
      const real = r[f];
      r[f] = function () {
        calls.push({ f, year: game.calendar.year + (game.calendar.season * 100 + game.calendar.day) / 400 });
        return real.apply(this, arguments);
      };
    }
  };
  const settings = { toggles: c.toggles, tap: c.tap === 0 ? undefined : 1, resetAdvice: c.advice !== false };
  const g = await start({ load: SAVE, script: path.join(ROOT, 'kittens-auto.js'), setup, settings });
  const { game, ka } = g;
  if (c.advice) global.KGA_SYNC_RESET = c.advice;
  const before = { tt: game.religion.transcendenceTier, epiphany: game.religion.faithRatio, year: game.calendar.year };
  if (c.years) g.runTo(before.year + c.years);
  else for (let i = 0; i < 5; i++) g.step();
  const backups = JSON.parse(localStorage.getItem('kgAuto.backup') || '[]').map(b => b.reason);
  const fingerprint = JSON.stringify([game.resPool.resources.map(r => r.value), game.bld.buildingsData.map(b => [b.val, b.on]),
    game.religion.religionUpgrades.map(u => u.val), game.religion.faith, game.religion.faithRatio, game.village.jobs.map(j => j.value)]);
  process.stdout.write(JSON.stringify({
    name, resets, fingerprint: require('crypto').createHash('md5').update(fingerprint).digest('hex'),
    advice: ka.resetAdvice.text(), result: ka.resetAdvice.state.last && ka.resetAdvice.state.last.result && ka.resetAdvice.state.last.result.advice, hint: ka.state.hint, tt: game.religion.transcendenceTier - before.tt, epiphany: game.religion.faithRatio - before.epiphany,
    worship: game.religion.faith, calls: calls.filter(x => x.f !== 'praise'), praises: calls.filter(x => x.f === 'praise').length,
    order: calls.slice(0, 3).map(x => x.f).join(','), backups, confirmBack: game.ui.confirm === confirm,
    deaths: game.deadKittens - deaths0, kittens: game.village.getKittens(), log: ka.logLines.filter(l => /adore|transcend/.test(l)).slice(0, 8),
  }) + '\n');
  process.exit(0);
})().catch(e => { process.stderr.write(String(e && e.stack || e)); process.exit(1); });
