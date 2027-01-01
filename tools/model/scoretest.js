// Ticket 11: the score counts the TT gained at the reset. Pure Node, no game.
const M = require('./model');
const P = require('./planner');
const { religion, R, IT, runScore, ttProgress, endOf } = M;
const Rl = {};
IT.forEach((x, i) => { if (x.key.startsWith('r:')) Rl[x.key.slice(2)] = i; });
let fails = 0;
const check = (name, ok, info) => { if (!ok) fails++; console.log((ok ? 'ok   ' : 'FAIL ') + name + (info ? '  ' + info : '')); };
const near = (a, b) => Math.abs(a - b) < 1e-9;

// a made-up sim: only the fields endOf reads
function fake(o = {}) {
  const s = { t: 0, k: 0, mk: 0, tt: 0, epiphany: 0, worship: 0, r: [], c: IT.map(() => 0) };
  s.r[R.faith] = 0;
  if (o.apocripha) s.c[Rl.apocripha] = 1;
  if (o.transcendence) s.c[Rl.transcendence] = 1;
  return Object.assign(s, o.set);
}
const zero = { tt: 0, epiphany: 0 };

// section 2: 600 years without TT against B years with 1 TT
const a = runScore(600, zero, zero), one = { tt: 1, epiphany: 0 };
check('flip650', runScore(650, one, zero) < a, String(runScore(650, one, zero)));
check('flip660', near(runScore(660, one, zero), a));
check('flip670', runScore(670, one, zero) > a, String(runScore(670, one, zero)));
const half = { tt: 0, epiphany: religion.transcendPrice(0) / 2 };
check('partial', near(runScore(600, half, zero), 600 / Math.pow(1.1, .5)));

const w = { worship: 80000 };
const noApo = endOf(fake({ set: w }));
check('noApo', ttProgress(noApo.tt, noApo.epiphany) === 0);
const apo = endOf(fake({ apocripha: true, transcendence: true, set: w }));
check('apo', ttProgress(apo.tt, apo.epiphany) >= 1, String(ttProgress(apo.tt, apo.epiphany)));

const full = fake({ apocripha: true, transcendence: true, set: { worship: 80000, epiphany: .01 } });
full.r[R.faith] = 500;
const before = JSON.stringify(full);
endOf(full);
check('readOnly', JSON.stringify(full) === before);

// through evaluation(): the simulator is replaced, each "plan" says what it ends with
const { criar, avancar } = M;
M.criar = () => ({ sim: fake({ apocripha: true, transcendence: true }), opts: {} });
M.avancar = (sim, plan) => { Object.assign(sim, { t: plan.years * 4000, k: plan.k, worship: plan.worship }); return { reached: plan.reached }; };
const cost = (plan, elapsed) => P.score(null, Object.assign({ k: 130, worship: 0, reached: true }, plan), 25, false, 130, elapsed).cost;

const gate = cost({ years: 400, k: 129, worship: 1e9, reached: false });
check('gate', cost({ years: 599 }) < gate);

const rich = { worship: 80000 };
const end = endOf(fake({ apocripha: true, transcendence: true, set: rich }));
const limit = 600 * Math.pow(1.1, ttProgress(end.tt, end.epiphany));   // temples first: worth it up to here
const plain = cost({ years: 600 });
check('plans', cost(Object.assign({ years: limit - 1 }, rich)) < plain && cost(Object.assign({ years: limit + 1 }, rich)) > plain, 'limit ' + limit.toFixed(1) + ' years');

// mid-game: the discount covers the years already spent
const elapsed = 300 * 4000, mid = cost(Object.assign({ years: 300 }, rich), elapsed);
check('elapsed', near(mid, runScore(elapsed + 300 * 4000, end, zero) - elapsed), String(mid / 4000));
check('better', P.better(1.5 * P.YEAR, -5 * P.YEAR) && !P.better(0, -5 * P.YEAR));
M.criar = criar; M.avancar = avancar;

console.log(fails ? 'FAIL ' + fails : 'PASS');
process.exit(fails ? 1 : 0);
