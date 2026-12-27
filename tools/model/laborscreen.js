// Best buy order the planner finds on one save under one labor rule, in the model only (no game):
// node tools/model/laborscreen.js SAVE RULE LIMIT_MS -> JSON. RULE: base, or lead room faith rest=N joined with +
const fs = require('fs');
const M = require('./model'), P = require('./planner');
const [, , file, rule, limit] = process.argv;
const has = x => rule.split('+').includes(x), rest = /rest=([\d.]+)/.exec(rule);
const criar = M.criar, flags = { lead: has('lead'), room: has('room'), priests: has('faith'), rest: rest ? +rest[1] : .25 };
M.criar = (snap, o) => criar(snap, Object.assign({}, o, flags));
const plan = /const PLAN = '([^']*)'/.exec(fs.readFileSync('kittens-auto.js', 'utf8'))[1];
const snap = JSON.parse(fs.readFileSync(file + '.json', 'utf8')).snap;
const j = P.job({ snapshot: snap, library: [plan], limitMs: +limit });
let r, best = null, first = null;
do { r = j.step(200); if (r.msg) { best = r.msg; first = first === null ? best.cost : first; } } while (!r.done);
console.log(JSON.stringify({ years: best.cost / 4000, first: first / 4000, reached: best.reached }));
