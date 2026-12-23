// L5 replayer (native-sim plan §2): load each recorded state into the plain-Node core, run the real script
// once and compare what it did with what it did in the real game.
// Usage: node tools/core/l5.js RECORDS.jsonl.gz [REPORT.txt]
const fs = require('fs'), path = require('path'), os = require('os'), zlib = require('zlib');
const { boot } = require('./l2');
const cap = require('./l5cap');
const ROOT = path.resolve(__dirname, '../..');
const close = (a, b) => (typeof a === 'number' && typeof b === 'number' ? Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(a), Math.abs(b)) : a === b);

// keys whose value differs between two maps (missing = 0 change)
function differ(a, b, scale) {
  const out = [];
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const x = k in a ? a[k] : 0, y = k in b ? b[k] : 0;
    const s = scale && k.startsWith('res:') ? Math.max(1, Math.abs(scale[k] || 0)) : 1;
    if (!(typeof x === 'number' && typeof y === 'number' ? Math.abs(x - y) <= 1e-6 * Math.max(s, Math.abs(x), Math.abs(y)) : close(x, y))) out.push(k);
  }
  return out;
}

async function main(file, reportFile) {
  const rows = zlib.gunzipSync(fs.readFileSync(file)).toString('utf8').split('\n').filter(Boolean).map(JSON.parse);
  const { game, load } = boot();
  const out = console.log; console.log = console.info = console.warn = console.error = () => {};
  cap.installDom(game);
  global.KGA_MANUAL = true;
  game.save = () => {};
  localStorage.setItem('kgAuto.settings.v2', JSON.stringify({ enabled: true }));
  new Function(cap.patchScript(fs.readFileSync(path.join(ROOT, 'kittens-auto.js'), 'utf8')))();
  await new Promise(r => setTimeout(r, 700));
  const ka = global.kgAuto;
  if (!ka) throw new Error('kgAuto not ready');

  const tmp = path.join(os.tmpdir(), `l5-${process.pid}.txt`);
  const count = m => k => { m[k] = (m[k] || 0) + 1; };
  const missKeys = {}, loadKeys = {}, segs = {}, examples = [];
  let same = 0, dirtyLoad = 0, idle = 0, otherTarget = 0;
  for (const r of rows) {
    fs.writeFileSync(tmp, r.save);
    load(tmp);
    cap.settleLoad(game);
    game.ticks = r.ticks;
    game.calendar.observeRemainingTime = r.observeTime;
    ka.settings = JSON.parse(r.settings);
    for (const k in ka.state) delete ka.state[k];
    Object.assign(ka.state, cap.unpackState(r.state));
    ka.mem.lastPlanAt = r.lastPlanAt;
    if (r.mem) cap.loadMem(game, ka, r.mem);
    const before = cap.capture(game);
    const probe = cap.probe(game);
    const bad = differ(r.before, before).concat(differ(r.probe, probe));
    Math.random = cap.rng(r.seed);
    ka.cycle();
    const did = cap.delta(before, cap.capture(game));
    const miss = differ(r.did, did, r.before);
    const tgt = cap.target(ka); if (tgt !== r.target) otherTarget++;
    const s = (segs[r.seg] = segs[r.seg] || { n: 0, same: 0 });
    s.n++; if (bad.length) { dirtyLoad++; bad.forEach(count(loadKeys)); }
    if (!Object.keys(r.did).length) idle++;
    if (!miss.length) { same++; s.same++; continue; }
    miss.forEach(count(missKeys));
    if (examples.length < 12 && (examples.length < 4 || !examples.some(e => e.seg === r.seg))) {
      const pick = m => Object.fromEntries(miss.slice(0, 6).map(k => [k, k in m ? m[k] : 0]));
      examples.push({ seg: r.seg, i: r.i, real: pick(r.did), node: pick(did), target: [r.target, tgt], loadDiffers: bad.slice(0, 8).map(k => `${k} ${r.probe[k]}|${probe[k]}`) });
    }
  }
  fs.unlinkSync(tmp);
  const top = m => Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, 15).map(([k, v]) => `${k} ${v}`).join(', ') || '-';
  const lines = [
    `L5 identical ${same}/${rows.length} (${(100 * same / Math.max(1, rows.length)).toFixed(2)}%, goal 99.5%); idle cycles ${idle}; state differed after load in ${dirtyLoad}; other target in ${otherTarget}`,
    'by segment: ' + Object.entries(segs).map(([k, v]) => `${k} ${v.same}/${v.n}`).join(', '),
    'mismatched keys (cycles): ' + top(missKeys),
    'load differences (cycles): ' + top(loadKeys),
  ];
  const full = lines.concat('', ...examples.map(e => JSON.stringify(e))).join('\n');
  if (reportFile) fs.writeFileSync(reportFile, full + '\n');
  out(lines.join('\n'));
  process.exit(0);
}

main(process.argv[2], process.argv[3]).catch(e => { process.stderr.write(e.stack + '\n'); process.exit(1); });
