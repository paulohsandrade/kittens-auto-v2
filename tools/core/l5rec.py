#!/usr/bin/env python3
"""L5 recorder + replay (native-sim plan §2): records real script cycles in the real game (Chromium), then
replays them on the plain-Node core (tools/core/l5.js). Heavy: PC runner only.

Usage: python tools/core/l5rec.py [--cycles 2000] [--replay-only]
"""
import argparse, gzip, json, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'tools' / 'harness'))
import kg  # noqa: E402

CAP = ROOT / 'tools' / 'core' / 'l5cap.js'
OUT = ROOT / 'tools' / 'harness' / 'out' / 'l5'
SAVES = ROOT / 'tools' / 'harness' / 'saves' / 'local' / 'long-s1'
SEGMENTS = ['fresh', 'y50', 'y100', 'y200', 'y300', 'y400', 'y500', 'y600']
WARMUP, CHUNK = 40, 50

RECORD_JS = """([from, n, seg, warm]) => {
  const rows = [], g = window.gamePage;
  for (let i = from; i < from + n; i++) {
    for (let k = 0; k < 20; k++) g.tick();
    if (warm) { window.kgAuto.cycle(); continue; }
    rows.push(Object.assign({ seg, i }, window.__l5.record(seg.length * 100003 + i)));
  }
  return rows.map(r => JSON.stringify(r));
}"""


def script_route(route):
    """Serve the script with the lastPlanAt accessor added; everything else as usual."""
    if route.request.url.split('?')[0].endswith('/__kga/kittens-auto.js'):
        body = subprocess.run(['node', '-e', "const c=require(process.argv[1]);process.stdout.write(c.patchScript(require('fs').readFileSync(process.argv[2],'utf8')))",
                               str(CAP), str(ROOT / 'kittens-auto.js')], capture_output=True, check=True).stdout
        return route.fulfill(status=200, body=body, headers={'Content-Type': 'text/javascript'})
    return kg.route_local(route)


def record(path, total):
    kg.CACHE_EVERY = 5  # the real game's refresh rate: caches are fresh at every cycle
    per = -(-total // len(SEGMENTS))
    done = 0
    with kg.sync_playwright() as p, gzip.open(path, 'wt', encoding='utf-8') as out:
        browser = kg.launch_browser(p)
        for seg in SEGMENTS:
            n = min(per, total - done)
            if n <= 0: break
            page = browser.new_page()
            page.route('**/*', script_route)
            if seg != 'fresh':
                page.add_init_script('localStorage.setItem(%s, %s);' % (json.dumps(kg.SAVE_KEY), json.dumps((SAVES / f'{seg}.txt').read_text())))
            page.add_init_script('(() => { let a = 1; Math.random = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; })()')
            page.add_init_script(kg.NO_XMAS_JS)
            kg.boot(page, None, True, {})
            page.add_script_tag(content=CAP.read_text(encoding='utf-8'))
            page.evaluate(RECORD_JS, [0, WARMUP, seg, True])
            for lo in range(0, n, CHUNK):
                for row in page.evaluate(RECORD_JS, [lo, min(CHUNK, n - lo), seg, False]):
                    out.write(row + '\n')
            page.close()
            done += n
            print(f'recorded {seg}: {n}', flush=True)
        browser.close()


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--cycles', type=int, default=2000)
    ap.add_argument('--replay-only', action='store_true')
    a = ap.parse_args()
    OUT.mkdir(parents=True, exist_ok=True)
    rows = OUT / 'cycles.jsonl.gz'
    if not a.replay_only: record(rows, a.cycles)
    sys.exit(subprocess.run(['node', str(ROOT / 'tools' / 'core' / 'l5.js'), str(rows), str(OUT / 'report.txt')], cwd=str(ROOT)).returncode)


if __name__ == '__main__':
    main()
