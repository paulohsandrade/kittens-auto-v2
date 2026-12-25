"""Play the same seeds with kittens-auto.js of --ref and of the working tree; the final saves must be equal.
Usage: python tools/harness/same_game.py [--ref HEAD] [--seeds 5] [--years 800] [--stop-when k130] [--jobs 10]"""
import argparse, json, subprocess, tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
IGNORE = {'.telemetry.guid', '.time.timestamp'}  # differ on every run


def play(script, seed, out, a):
    cmd = ['node', str(ROOT / 'tools/core/corerun.js'), '--fast-core', '--script', str(script), '--seed', str(seed),
           '--ticks', str(a.years * 4000), '--save-out', str(out)]
    if a.stop_when:
        cmd += ['--stop-when', a.stop_when]
    p = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True)
    if p.returncode:
        raise RuntimeError(f'seed {seed}: {p.stderr[-300:]}')
    return json.loads(p.stdout.strip().splitlines()[-1]), json.loads(out.read_text(encoding='utf-8'))


def diff(x, y, path=''):
    if path in IGNORE:
        return []
    if isinstance(x, dict) and isinstance(y, dict):
        return [d for k in sorted(set(x) | set(y)) for d in diff(x.get(k), y.get(k), f'{path}.{k}')]
    if isinstance(x, list) and isinstance(y, list) and len(x) == len(y):
        return [d for i, (u, v) in enumerate(zip(x, y)) for d in diff(u, v, f'{path}.{i}')]
    return [] if x == y else [f'{path}: {str(x)[:40]} -> {str(y)[:40]}']


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--ref', default='HEAD')
    ap.add_argument('--seeds', type=int, default=5)
    ap.add_argument('--years', type=int, default=800)
    ap.add_argument('--stop-when', default='k130')
    ap.add_argument('--jobs', type=int, default=10)
    a = ap.parse_args()
    with tempfile.TemporaryDirectory() as tmp:
        tmp = Path(tmp)
        old = tmp / 'old.js'
        old.write_bytes(subprocess.check_output(['git', 'show', f'{a.ref}:kittens-auto.js'], cwd=ROOT))
        new = ROOT / 'kittens-auto.js'
        with ThreadPoolExecutor(a.jobs) as pool:
            runs = {(v, s): pool.submit(play, script, s, tmp / f'{v}{s}.sav', a)
                    for s in range(1, a.seeds + 1) for v, script in (('old', old), ('new', new))}
        bad = 0
        for s in range(1, a.seeds + 1):
            (ro, so), (rn, sn) = runs['old', s].result(), runs['new', s].result()
            d = diff(so, sn)
            bad += bool(d)
            cyc = [r['timing']['cycleMs'] / 1000 for r in (ro, rn)]
            print(f'seed {s}: ticks {ro["ticksRun"]}/{rn["ticksRun"]} script {cyc[0]:.0f}s -> {cyc[1]:.0f}s '
                  f'diffs {len(d)} {"; ".join(d[:5])}')
        print(f'{"FAIL" if bad else "OK"}: {a.seeds - bad}/{a.seeds} seeds with equal saves (ref {a.ref})')
        raise SystemExit(1 if bad else 0)


if __name__ == '__main__':
    main()
