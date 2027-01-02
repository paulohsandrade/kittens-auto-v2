// Generalization test: the brain may not name game items or compare kittens/year/run with a number.
// Usage: node tools/brain/generic.js [--files A B --as brain|survival|data]   (default: the real brain files)
// Rules: docs/tickets/03-teste-generalizacao.md
'use strict';
const fs = require('fs'), path = require('path');
const out = console.log.bind(console);
console.log = console.info = console.warn = () => {};

const ROOT = path.resolve(__dirname, '..', '..');
const SURVIVAL = new Set(['catnip', 'energy', 'farmer']);
const MANAGERS = new Set(['calendar', 'religion', 'diplomacy', 'space', 'workshop', 'village', 'prestige', 'science', 'time', 'challenges']);
const KIND = { 'brain.js': 'brain', 'world.js': 'brain', 'survival.js': 'survival', 'data.js': 'data', 'campaign.js': 'data' };

// ---- item names, read from the open game (never typed here) ----
function gameNames() {
  const { boot } = require('../core/l2'); const { game, load } = boot(); load('-');
  const lists = [game.bld.buildingsData, game.science.techs, game.science.policies,
    game.workshop.upgrades, game.workshop.crafts, game.resPool.resources, game.village.jobs,
    game.diplomacy.races, game.prestige.perks, game.religion.zigguratUpgrades, game.religion.religionUpgrades,
    game.religion.transcendenceUpgrades, game.space.programs, game.space.planets,
    ...game.space.planets.map(p => p.buildings), game.time.chronoforgeUpgrades, game.time.voidspaceUpgrades];
  const names = new Set(), resources = game.resPool.resources.map(r => r.name);
  const effects = new Set();
  const addEffects = o => { for (const k in o || {}) if (resources.some(r => k.startsWith(r) && /^[A-Z]/.test(k.slice(r.length)))) effects.add(k); };
  for (const l of lists) for (const x of l) {
    if (x.name) names.add(x.name);
    addEffects(x.effects);
    for (const s of x.stages || []) { if (s.name) names.add(s.name); addEffects(s.effects); }
  }
  return { names, resources, effects };
}

// ---- minimal reader: comments dropped, strings and code become tokens ----
const PUNC = ['>>>=', '===', '!==', '>>>', '<<=', '>>=', '**=', '&&=', '||=', '??=', '...', '=>', '==', '!=', '<=', '>=', '&&', '||', '??',
  '?.', '++', '--', '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^=', '**', '<<', '>>'];
const BEFORE_REGEX = new Set(['return', 'typeof', 'case', 'in', 'of', 'delete', 'void', 'throw', 'new', 'else', 'do']);

function tokenize(src, firstLine = 1) {
  const toks = [], braces = [];
  let i = 0, line = firstLine;
  const push = (t, v, at = line) => toks.push({ t, v, line: at });
  const regexAllowed = () => {
    const p = toks[toks.length - 1];
    if (!p) return true;
    if (p.t === 'id') return BEFORE_REGEX.has(p.v);
    if (p.t !== 'punc') return false;
    return p.v !== ')' && p.v !== ']' && p.v !== '}';
  };
  const readTemplate = () => {          // from just after ` or the } that closes ${
    let s = '', at = line;
    while (i < src.length) {
      const c = src[i];
      if (c === '\\') { s += src[i + 1]; i += 2; continue; }
      if (c === '`') { i++; push('str', s, at); return; }
      if (c === '$' && src[i + 1] === '{') { i += 2; push('str', s, at); push('punc', '${'); braces.push('tpl'); return; }
      if (c === '\n') line++;
      s += c; i++;
    }
  };
  while (i < src.length) {
    const c = src[i], d = src[i + 1];
    if (c === '\n') { line++; i++; continue; }
    if (/\s/.test(c)) { i++; continue; }
    if (c === '/' && d === '/') { while (i < src.length && src[i] !== '\n') i++; continue; }
    if (c === '/' && d === '*') {
      const end = src.indexOf('*/', i + 2), stop = end < 0 ? src.length : end + 2;
      line += src.slice(i, stop).split('\n').length - 1; i = stop; continue;
    }
    if (c === '"' || c === "'") {
      let s = ''; i++;
      while (i < src.length && src[i] !== c && src[i] !== '\n') { if (src[i] === '\\') i++; s += src[i++]; }
      i++; push('str', s); continue;
    }
    if (c === '`') { i++; readTemplate(); continue; }
    if (c === '/' && regexAllowed()) {
      let s = '', cls = false; i++;
      while (i < src.length && src[i] !== '\n' && (cls || src[i] !== '/')) {
        if (src[i] === '\\') s += src[i++]; else if (src[i] === '[') cls = true; else if (src[i] === ']') cls = false;
        s += src[i++];
      }
      i++; while (/[a-z]/.test(src[i] || '')) i++;
      push('re', s); continue;
    }
    let m;
    const rest = src.slice(i, i + 200);
    if ((m = /^(0[xXbBoO][\da-fA-F_]+|(\d[\d_]*(\.[\d_]*)?|\.\d[\d_]*)([eE][+-]?\d+)?)n?/.exec(rest))) { push('num', Number(m[1].replace(/_/g, ''))); i += m[0].length; continue; }
    if ((m = /^[A-Za-z_$À-ɏ][\w$À-ɏ]*/.exec(rest))) { push('id', m[0]); i += m[0].length; continue; }
    const p = PUNC.find(x => src.startsWith(x, i)) || c;
    if (p === '{') braces.push('code');
    if (p === '}' && braces.pop() === 'tpl') { i++; readTemplate(); continue; }
    push('punc', p); i += p.length;
  }
  return toks;
}

// ---- rules ----
const COMPARE = new Set(['<', '>', '<=', '>=', '==', '===', '!=', '!==']);
const STOP = new Set(['&&', '||', '??', '?', ':', ',', ';', '{', '}', '=', '+=', '-=', '*=', '/=', '=>', '&&=', '||=', '??=', '${', ...COMPARE]);

// operand of a comparison: tokens from the operator outwards, until an expression boundary
function side(toks, i, step) {
  const got = []; let depth = 0;
  const open = step > 0 ? ['(', '['] : [')', ']'], close = step > 0 ? [')', ']'] : ['(', '['];
  for (let j = i + step; j >= 0 && j < toks.length; j += step) {
    const k = toks[j];
    if (k.t === 'punc') {
      if (open.includes(k.v)) depth++;
      else if (close.includes(k.v)) { if (!depth) break; depth--; }
      else if (!depth && STOP.has(k.v)) break;
    } else if (!depth && k.t === 'id' && (k.v === 'return' || k.v === 'case')) break;
    got.push(k);
  }
  return got;
}

const isRun = s => s.split(/(?<=[a-z])(?=[A-Z])|[^A-Za-z]+/).some(w => /^runs?$/i.test(w));
const countsAs = s => /kitten|year/i.test(s) || isRun(s);

function numberRule(toks, report) {
  const consts = new Map();                                                   // const LIMIT = 160
  toks.forEach((k, i) => {
    const [name, eq, num, end] = toks.slice(i + 1, i + 5);
    if (k.v === 'const' && eq && eq.v === '=' && num && num.t === 'num' && (!end || end.v === ';' || end.v === ',')) consts.set(name.v, num.v);
  });
  const value = x => x.t === 'num' ? x.v : x.t === 'id' ? consts.get(x.v) : undefined;
  toks.forEach((k, i) => {
    if (k.t !== 'punc' || !COMPARE.has(k.v)) return;
    const a = side(toks, i, -1), b = side(toks, i, 1);
    for (const [words, nums] of [[a, b], [b, a]]) {
      if (nums.some(x => (x.t === 'id' && !consts.has(x.v)) || x.t === 'str')) continue;   // the other side must be a written number
      const w = words.find(x => (x.t === 'id' || x.t === 'str') && countsAs(x.v));
      if (!w) continue;
      const found = nums.map(value).filter(v => v !== undefined);
      // > 1 is a threshold; with a run, 1 already picks one run (run === 1, run > 1)
      if (found.some(v => v > 1 || (v === 1 && isRun(w.v))))
        return report(k.line, 'numero de gatinhos/ano/run', `${w.v} ${k.v} ${found}`);
    }
  });
}

// W.kittens is the population of the world contract (CONTRATOS.md), not a pick: only quotes forbid it
const COUNTS = new Set(['kittens']);

function nameRule(toks, { names, resources, effects }, allowed, report) {
  const effect = /^(Max[A-Za-z]*|[A-Za-z]*Ratio|PerTick[A-Za-z]*|[A-Za-z]*(Consumption|Production|Prod))$/;
  const resourceOf = s => resources.find(r => s.startsWith(r) && (effects.has(s) || effect.test(s.slice(r.length))));
  const is = (k, v) => k && k.v === v && k.t !== 'str';
  const isDot = k => is(k, '.') || is(k, '?.');
  const banned = s => names.has(s) && !allowed.has(s);
  const bannedEffect = s => { const r = resourceOf(s); return !!r && !allowed.has(r); };
  const open = [];                      // open brackets: a shorthand or method key sits directly inside {
  toks.forEach((k, i) => {
    const prev = toks[i - 1], next = toks[i + 1], top = open[open.length - 1];
    if (k.t === 'punc') {
      if (k.v === '{' || k.v === '(' || k.v === '[' || k.v === '${') open.push({ v: k.v, statements: false });
      else if (k.v === '}' || k.v === ')' || k.v === ']') open.pop();
      else if (k.v === ';' && top) top.statements = true;
      return;
    }
    if (k.t === 'id' && (k.v === 'const' || k.v === 'let' || k.v === 'var') && top) top.statements = true;
    if (k.t === 're') {
      const word = k.v.replace(/\\./g, ' ').split(/\W+/).find(w => banned(w) || bannedEffect(w));
      if (word) report(k.line, 'nome de item em regex', `/${k.v}/`);
      return;
    }
    if (k.t === 'str') {
      const id = k.v.replace(/^[a-z]+:/, '');          // action ids are "kind:name"
      if (banned(id)) report(k.line, 'nome de item entre aspas', `'${k.v}'`);
      else if (bannedEffect(id)) report(k.line, 'efeito com nome de recurso', `'${k.v}'`);
      return;
    }
    if (k.t !== 'id' || COUNTS.has(k.v)) return;
    if (isDot(prev)) {
      // game.<manager> is the game's API; what comes after it is still checked
      if (MANAGERS.has(k.v) && is(toks[i - 2], 'game')) return;
      if (banned(k.v)) report(k.line, 'nome de item como propriedade', `.${k.v}`);
      else if (bannedEffect(k.v)) report(k.line, 'efeito com nome de recurso', `.${k.v}`);
      return;
    }
    if (!banned(k.v)) return;
    const starts = is(prev, '{') || is(prev, ',') || is(prev, 'get') || is(prev, 'set');
    const shorthand = top && top.v === '{' && !top.statements && [',', '}', '=', '('].some(v => is(next, v));
    if (starts && (is(next, ':') || shorthand)) report(k.line, 'nome de item como chave', `${k.v}:`);
  });
}

function dataRule(toks, report) {
  const words = new Set(['function', 'if', 'for', 'while', 'do', 'switch']);
  const ops = new Set(['=>', '?', '&&', '||', '??', '+', '*', '/', '%', '**', '++', '--', '+=', '-=', '*=', '/=', '${', ...COMPARE]);
  toks.forEach((k, i) => {
    const prev = toks[i - 1], next = toks[i + 1];
    const binaryMinus = k.v === '-' && prev && (prev.t === 'num' || prev.t === 'id' || prev.t === 'str' || prev.v === ')' || prev.v === ']');
    if (k.t === 'id' && words.has(k.v) && !(next && next.v === ':') && !(prev && prev.v === '.'))
      report(k.line, 'logica em tabela de dados', k.v);
    else if (k.t === 'punc' && (ops.has(k.v) || binaryMinus || (k.v === ')' && next && next.v === '{')))
      report(k.line, 'logica em tabela de dados', k.v);
  });
}

// ---- files ----
// the module wrapper of tools/model/reset.js (CONTRATOS.md) is blanked before the data rule, keeping line numbers
const unwrap = src => src
  .replace(/^\(function \(g\) \{$/m, '')
  .replace(/^if \(typeof module !== 'undefined'\) module\.exports = (\w+); else g\.\w+ = \1;\n\}\)\(this\);$/m, '\n');

function region(src) {
  const a = src.indexOf('BRAIN-CYCLE-BEGIN'), b = src.indexOf('BRAIN-CYCLE-END');
  if (a < 0 || b < a) return null;
  const from = src.indexOf('\n', a) + 1;
  return { text: src.slice(from, src.lastIndexOf('\n', b)), line: src.slice(0, from).split('\n').length };
}

function main() {
  const args = process.argv.slice(2);
  let targets;
  if (args.includes('--files')) {
    const at = args.indexOf('--as'), as = at < 0 ? 'brain' : args[at + 1];
    const files = args.slice(args.indexOf('--files') + 1).filter((f, i, all) => f !== '--as' && all[i - 1] !== '--as');
    targets = files.map(f => ({ file: path.resolve(f), kind: as }));
    if (!['brain', 'survival', 'data'].includes(as)) { out(`--as desconhecido: ${as}`); process.exit(2); }
    const missing = targets.find(t => !fs.existsSync(t.file));
    if (!targets.length || missing) { out(`arquivo de --files nao encontrado: ${missing ? missing.file : '(nenhum)'}`); process.exit(2); }
  } else {
    // any other module in tools/brain/ is brain code too
    const dir = path.join(ROOT, 'tools', 'brain');
    const others = fs.readdirSync(dir).filter(f => f.endsWith('.js') && !KIND[f] && f !== 'generic.js' && f !== 'test.js');
    targets = [...Object.entries(KIND), ...others.map(f => [f, 'brain'])].map(([f, kind]) => ({ file: path.join(dir, f), kind }));
    targets.push({ file: path.join(ROOT, 'kittens-auto.js'), kind: 'cycle' });
  }
  const game = gameNames();
  let total = 0;
  for (const { file, kind } of targets) {
    const rel = path.relative(ROOT, file).replace(/\\/g, '/');
    if (!fs.existsSync(file)) { out(`aviso: ${rel} ainda nao existe`); continue; }
    let src = fs.readFileSync(file, 'utf8').replace(/\r/g, ''), first = 1;
    if (kind === 'cycle') {
      const r = region(src);
      if (!r && /BRAIN-CYCLE-(BEGIN|END)/.test(src)) { out(`${rel}:1  marca BRAIN-CYCLE incompleta ou invertida`); total++; continue; }
      if (!r) { out(`aviso: ${rel} ainda sem BRAIN-CYCLE-BEGIN/END`); continue; }
      src = r.text; first = r.line;
    }
    const toks = tokenize(kind === 'data' ? unwrap(src) : src, first), found = [];
    const report = (line, why, what) => found.push({ line, why, what });
    if (kind === 'data') dataRule(toks, report);
    else {
      nameRule(toks, game, kind === 'brain' ? new Set() : SURVIVAL, report);
      numberRule(toks, report);
    }
    for (const v of found.sort((x, y) => x.line - y.line)) out(`${rel}:${v.line}  ${v.why}  ${v.what}`);
    total += found.length;
  }
  out(`${total} violacoes`);
  process.exit(total ? 1 : 0);
}
main();
