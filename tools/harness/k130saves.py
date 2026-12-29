"""V4 F4.1: play seeds 301-320 up to 130 kittens and keep the saves (saves/local/k130/s<seed>.sav).
Usage: python tools/harness/k130saves.py [--seeds 20] [--first 301] [--years 800] [--jobs 10]"""
import argparse, json, subprocess
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'tools/harness/saves/local/k130'


def play(seed, years):
    p = subprocess.run(['node', str(ROOT / 'tools/core/corerun.js'), '--fast-core', '--seed', str(seed),
                        '--ticks', str(years * 4000), '--stop-when', 'k130', '--save-out', str(OUT / f's{seed}.sav')],
                       cwd=ROOT, capture_output=True, text=True)
    if p.returncode:
        return {'crash': p.stderr[-300:]}
    return json.loads(p.stdout.strip().splitlines()[-1])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--seeds', type=int, default=20)
    ap.add_argument('--first', type=int, default=301)
    ap.add_argument('--years', type=int, default=800)
    ap.add_argument('--jobs', type=int, default=10)
    a = ap.parse_args()
    OUT.mkdir(parents=True, exist_ok=True)
    seeds = range(a.first, a.first + a.seeds)
    with ThreadPoolExecutor(a.jobs) as pool:
        runs = list(pool.map(lambda s: play(s, a.years), seeds))
    ok = 0
    for s, r in zip(seeds, runs):
        if 'crash' in r:
            print(f'seed {s}: CRASH {r["crash"]}')
            continue
        good = r['stopped'] and r['deaths'] == r['startDeaths'] and not r['errors']
        ok += good
        print(f'seed {s}: year {r["year"]} kittens {r["kittens"]} deaths {r["deaths"] - r["startDeaths"]} errors {len(r["errors"])}')
    years = sorted(r['year'] for r in runs if 'year' in r)
    print(f'{"OK" if ok == a.seeds else "FAIL"}: {ok}/{a.seeds} reached 130 without deaths, median year {years[len(years) // 2] if years else "-"}')
    raise SystemExit(0 if ok == a.seeds else 1)


if __name__ == '__main__':
    main()
