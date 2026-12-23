#!/usr/bin/env python3
"""L1 differential test (native-sim plan §2): prices/effects/caps/perTick, live game (Chromium) vs Node, 24 states.
States: fresh game x3 and years 50..600 of long-run saves, seeds 1-3 (saves/local/long-s<seed>/)."""
import json, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'tools' / 'harness'))
import kg  # noqa: E402

YEARS = [0, 50, 100, 200, 300, 400, 500, 600]
SEEDS = [1, 2, 3]


def main():
    saves = ROOT / 'tools' / 'harness' / 'saves' / 'local'
    states = []
    for s in SEEDS:
        for y in YEARS:
            f = saves / f'long-s{s}' / f'y{y}.txt'
            if y and not f.exists():
                sys.exit(f'missing save {f}')
            states.append({'id': f's{s}y{y}', 'save': f.read_text().strip() if y else None})
    probe = (ROOT / 'tools' / 'core' / 'l1_probe.js').read_text(encoding='utf-8')
    with kg.sync_playwright() as p:
        browser = kg.launch_browser(p)
        page = browser.new_page()
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.route('**/*', kg.route_local)
        kg.boot(page, 'fresh', False, {})
        for st in states:
            st['live'] = json.loads(page.evaluate('(save) => JSON.stringify((' + probe.rstrip().rstrip(';') + ')(window.gamePage, save))', st['save']))
        browser.close()
    out = ROOT / 'tools' / 'harness' / 'out' / 'l1-live.json'
    out.parent.mkdir(exist_ok=True)
    out.write_text(json.dumps({'states': states}))
    r = subprocess.run(['node', str(ROOT / 'tools' / 'core' / 'l1.js'), str(out)], capture_output=True, text=True, cwd=str(ROOT))
    report = '\n'.join(l for l in r.stdout.splitlines() if l.startswith(('L1 ', '  '))) or 'L1 CRASH ' + r.stderr[-600:]
    print(report)
    if errors:
        print('page errors:', errors[:3])
    sys.exit(r.returncode)


if __name__ == '__main__':
    main()
