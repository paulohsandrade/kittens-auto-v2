// One corpus game: node tools/model/genrun.js INDEX OUTDIR [YEARS]  -> saves OUTDIR/gNN_yYYY.txt (+ .ls, .snap.json)
const fs = require('fs'), path = require('path');
const { start, ROOT } = require('./node_game');
const { lerSnapshot } = require('./reader');
const [, , idxS, out, yearsS] = process.argv;
const idx = +idxS, years = (yearsS || '25,50,100,200,300').split(',').map(Number);
let x = idx * 7919 + 13; const rnd = () => (x = (x * 48271) % 2147483647) / 2147483647;
const kind = ['champion', 'bad', 'prestige'][idx % 3];
let src = fs.readFileSync(path.join(ROOT, 'kittens-auto.js'), 'utf8');
const m = /const PLAN = '([^']*)'/.exec(src); if (!m) throw new Error('PLAN not found');
let plan = m[1].split(';'), idle = null, setup = null, style = kind;
const alter = frac => { for (let i = plan.length - 1; i >= 0; i--) if (rnd() < frac) { const how = rnd(); if (how < .34) plan.splice(i, 1); else if (how < .67) plan[i] = plan[Math.floor(rnd() * plan.length)]; else { const [t] = plan.splice(i, 1); plan.splice(Math.min(plan.length, i + 20 + Math.floor(rnd() * 200)), 0, t); } } };
if (kind === 'champion') alter(.1 + .3 * rnd());
else if (kind === 'bad') {
  const s = ['noStore', 'science', 'policies', 'idle'][Math.floor(idx / 3) % 4]; style = 'bad-' + s;
  if (s === 'noStore') plan = plan.filter(t => !/^b:(barn|warehouse|harbor)/.test(t) || rnd() < .15);
  if (s === 'science') plan = plan.filter(t => /^(t:|b:(library|academy|observatory|hut|logHouse|field|workshop|barn))/.test(t) || rnd() < .1);
  if (s === 'policies') plan = ['p:tradition', 'p:authocracy', 'p:isolationism', 'p:stoicism', 'p:sustainability'].concat(plan.filter(t => !t.startsWith('p:')));
  if (s === 'idle') idle = t => Math.floor(t / 40000) % 3 !== 0;
} else {
  alter(.1 * rnd());
  const paragon = Math.round(rnd() * 300), karma = Math.round(rnd() * 20);
  style = `prestige-${paragon}`;
  setup = g => { g.resPool.get('paragon').value = paragon; g.resPool.get('karma').value = karma; g.updateCaches(); g.updateResources(); };
}
src = src.replace(m[1], () => plan.join(';'));
fs.mkdirSync(out, { recursive: true });
const tag = 'g' + String(idx).padStart(2, '0');
const script = path.join(out, tag + '.js'); fs.writeFileSync(script, src);
(async () => {
  const G = await start({ seed: 1000 + idx, script, setup });
  for (const y of years) {
    G.runTo(y, idle);
    const file = path.join(out, `${tag}_y${y}.txt`); G.saveText(file);
    fs.writeFileSync(file + '.json', JSON.stringify({ style, kittens: G.game.village.getKittens(), deaths: G.game.deadKittens, snap: lerSnapshot(G.game) }));
  }
  process.stdout.write(`${tag} ${style} k${G.game.village.getKittens()} deaths${G.game.deadKittens}\n`, () => process.exit(0));
})().catch(e => { process.stderr.write(e.stack + '\n'); process.exit(1); });
