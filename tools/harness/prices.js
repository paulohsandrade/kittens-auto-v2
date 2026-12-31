// Item 11 acceptance: do the fast and offline prices agree on the 3 most expensive resources? Model only.
// Usage: node tools/harness/prices.js [--years 50] [--saves g00_y50,...] [--dir corpus]
'use strict';
const fs = require('fs'), path = require('path');
const M = require('../model/model.js'), PR = require('../model/prices.js');
const ROOT = path.join(__dirname, '../..');

const a = { years: 50, dir: path.join(ROOT, 'tools/model/corpus'), saves: 'g00_y50,g01_y100,g02_y200,g03_y300,g04_y50,g05_y100,g06_y200,g07_y300,g08_y50,g09_y100,g10_y200,g11_y300' };
for (let i = 2; i < process.argv.length; i += 2) {
  const k = process.argv[i].replace(/^--/, '');
  if (!(k in a)) throw new Error('unknown argument ' + process.argv[i]);
  a[k] = k === 'years' ? Number(process.argv[i + 1]) : process.argv[i + 1];
}
const src = fs.readFileSync(path.join(ROOT, 'kittens-auto.js'), 'utf8');
const plan = M.parsePlan(/const PLAN = '([^']*)'/.exec(src)[1]), window = +/const PLAN_WINDOW = (\d+)/.exec(src)[1];
const top = v => [...v.keys()].filter(z => v[z] > 0).sort((p, q) => v[q] - v[p]).slice(0, 3);
const names = l => l.map(z => M.RES[z]).join(',') || '-';
const same = (p, q) => p.length === q.length && p.every(z => q.includes(z));

let byYears = 0, byUnit = 0, n = 0;
console.log(`PRECOS POR RECURSO: ${a.years} anos por save; 3 mais caros (anos ganhos com +10% de producao)`);
console.log('save        compras  rapido                          offline                         iguais  em-comum');
for (const name of a.saves.split(',')) {
  const snap = JSON.parse(fs.readFileSync(path.join(a.dir, name + '.txt.json'), 'utf8')).snap;
  const o = { window, ticks: a.years * 4000 };
  const f = PR.fast(snap, plan, o);
  const resources = [...f.made.keys()].filter(z => f.made[z] > 0 || f.value[z] > 0);
  const d = PR.offline(snap, plan, { ...o, resources });
  const tf = top(f.value), to = top(d.value);
  const unit = v => Float64Array.from(v, (x, z) => f.made[z] > 0 ? x / (.1 * f.made[z]) : 0);
  const ok = same(tf, to), okU = same(top(unit(f.value)), top(unit(d.value)));
  n++; byYears += ok; byUnit += okU;
  console.log(`${name.padEnd(10)} ${String(f.buys).padStart(8)}  ${names(tf).padEnd(31)} ${names(to).padEnd(31)} ${(ok ? 'sim' : 'nao').padEnd(7)} ${tf.filter(z => to.includes(z)).length}/3`);
  console.log(`            anos: rapido ${tf.map(z => (f.value[z] / 4000).toFixed(2)).join(' ')} | offline ${to.map(z => (d.value[z] / 4000).toFixed(2)).join(' ')}`);
}
console.log(`RESULTADO: iguais em ${byYears} de ${n} saves (criterio: 9 de 12); por preco por unidade: ${byUnit} de ${n}`);
