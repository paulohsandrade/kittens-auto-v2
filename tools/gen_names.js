// English (res/i18n/en.json) names of everything the panel can mention, embedded into kittens-auto.js.
// Usage: node tools/gen_names.js   (read only on the game; rewrites the NAMES block)
const fs = require('fs'), path = require('path');
const FILE = path.resolve(__dirname, '../kittens-auto.js');
const log = console.log;
console.log = console.info = console.warn = () => {};
const { boot } = require('./core/l2');
const { game, load } = boot();
load('-');
const N = {};
const EN = require('../../nuclear-unicorn/kittensgame/res/i18n/en.json');
const en = l => String(l).replace(/^\$(.+)\$$/, (m, key) => EN[key] || m);   // the Node core returns $key$ instead of text
const add = (k, list) => { for (const x of list || []) { const l = x.label || (x.stages && x.stages[0].label) || x.title; if (l) N[k + ':' + x.name] = en(l); } };
add('b', game.bld.buildingsData);
for (const b of game.bld.buildingsData) if (b.stages) N['b:' + b.name] = en(b.stages[0].label);
add('t', game.science.techs);
add('u', game.workshop.upgrades);
add('p', game.science.policies);
add('r', game.religion.religionUpgrades);
add('x', game.workshop.crafts);
add('k', game.prestige.perks);
add('res', game.resPool.resources.map(r => ({ name: r.name, label: r.title })));
const s = fs.readFileSync(FILE, 'utf8');
const out = s.replace(/(\/\/ NAMES-BEGIN[^\n]*\n)[\s\S]*?(\n *\/\/ NAMES-END)/, (m, a, b) => a + '  const NAMES = ' + JSON.stringify(N) + ';' + b);
if (out === s && !s.includes(JSON.stringify(N))) throw new Error('NAMES block not found');
fs.writeFileSync(FILE, out);
log(Object.keys(N).length + ' names embedded');
process.exit(0);
