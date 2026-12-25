#!/usr/bin/env python3
"""v3test.py - checks of the V3 plan follower (kittens-auto.js) on the fast Node core.

  python tools/harness/v3test.py resume    # +50 years from 4 advanced saves: growth, deaths, errors, no rebuy
  python tools/harness/v3test.py fresh24   # seeds 301-324, new game until 130 kittens (ceiling year 900)
  python tools/harness/v3test.py reload    # save at y100 and y250, reload, compare T(130) with the unbroken game
"""
import argparse, json, os, statistics, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import progress

H = Path(__file__).resolve().parent
ROOT = H.parent.parent
OUT = H / 'saves' / 'local' / 'v3test'
PAR = max(1, (os.cpu_count() or 2) - 2)
LONG = H / 'saves' / 'local' / 'long-s1'
SAVES = {'y200': H / 'saves' / 'y200.txt', 's1-y50': LONG / 'y50.txt', 's1-y150': LONG / 'y150.txt', 's1-y250': LONG / 'y250.txt'}
TPY = 4000  # ticks per game year
EVAL = ("({t:game.calendar.year+(game.calendar.season+game.calendar.day/100)/4,"
        "had:[['tech',game.science.techs],['upgrade',game.workshop.upgrades],['policy',game.science.policies]]"
        ".flatMap(([k,l])=>l.filter(x=>x.researched).map(x=>k+' '+x.name))"
        ".concat(game.religion.religionUpgrades.filter(x=>x.val>0).map(x=>'religion '+x.name))})")


def game(seed, ticks, extra=()):
    cmd = ['node', str(ROOT / 'tools' / 'core' / 'corerun.js'), '--fast-core', '--seed', str(seed), '--ticks', str(int(ticks)),
           '--log', '200', '--eval', EVAL, *map(str, extra)]
    p = subprocess.run(cmd, capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=14400)
    try:
        r = json.loads(p.stdout.strip().splitlines()[-1])
        r.update(json.loads(r['eval']))
        return r
    except Exception:
        return {'crash': (p.stderr or p.stdout or 'no output')[-200:].replace('\n', ' ')}


def pmap(fn, items):
    with ThreadPoolExecutor(PAR) as ex:
        return list(ex.map(fn, items))


def bad(r):
    """(new deaths, script errors) of one game"""
    return r['deaths'] - r['startDeaths'], len(r['errors'])


def finish(ok, note=''):
    print(('PASS' if ok else 'FAIL') + (' ' + note if note else ''))
    sys.exit(0 if ok else 1)


def resume(a):
    missing = [n for n, f in SAVES.items() if not f.exists()]
    if missing:
        finish(False, f'missing saves {missing}')
    progress.plan(len(SAVES))

    def one(item):
        name, f = item
        start = game(a.seed, 0, ['--load', f, '--no-script'])
        return name, start, game(a.seed, a.years * TPY, ['--load', f])

    ok = True
    for name, s, r in pmap(one, SAVES.items()):
        if 'crash' in s or 'crash' in r:
            ok = False
            print(f"{name}: CRASH {s.get('crash') or r.get('crash')}")
            continue
        bought = [l.split(' ', 1)[1] for l in r['log'] if not l.split(' ', 1)[1].startswith('build ')]
        # religion upgrades that can be bought again would also count here; the plan only has one-time ones
        again = sorted({b for b in bought if b in s['had'] or bought.count(b) > 1})
        dead, errs = bad(r)
        ok = ok and not dead and not errs and not again and r['kittens'] > s['kittens']
        print(f"{name}: kittens {s['kittens']}->{r['kittens']} (+{a.years}y to y{r['t']:.0f}) new deaths {dead} errors {errs}"
              f" rebuys {len(again)}{' ' + ','.join(again[:3]) if again else ''}{' ' + r['errors'][0][:80] if errs else ''}")
    finish(ok, '(each save must grow, 0 deaths, 0 errors, no rebuy)')


def fresh24(a):
    seeds = list(range(a.first, a.first + a.n))
    progress.plan(len(seeds))
    res = pmap(lambda s: game(s, a.cap * TPY, ['--stop-when', 'k130']), seeds)
    good = [(s, r) for s, r in zip(seeds, res) if 'crash' not in r]
    cells = [f"{s}:{r['t']:.0f}" if r['stopped'] else f"{s}:k{r['kittens']}" for s, r in good]
    print(f'year of 130 kittens per seed (kN = not reached by y{a.cap}):')
    for i in range(0, len(cells), 8):
        print('  ' + ' '.join(cells[i:i + 8]))
    years = [r['t'] for _, r in good if r['stopped']]
    dead = sum(bad(r)[0] for _, r in good)
    errs = sum(bad(r)[1] for _, r in good)
    crashes = [r['crash'] for r in res if 'crash' in r]
    if years:
        print(f'mean {statistics.mean(years):.1f} median {statistics.median(years):.1f} worst {max(years):.1f}')
    print(f'reached {len(years)}/{len(seeds)} deaths {dead} errors {errs} crashes {len(crashes)}')
    for m in ([e for _, r in good for e in r['errors']] + crashes)[:3]:
        print('  ' + m[:150])
    finish(len(years) == len(seeds) and not dead and not errs)


def reload(a):
    OUT.mkdir(parents=True, exist_ok=True)
    at = [int(y) for y in a.at.split(',')]
    progress.plan(1 + 2 * len(at))
    save = lambda y: OUT / f's{a.seed}-y{y}.txt'
    for y in at:
        save(y).unlink(missing_ok=True)
        Path(f"{save(y)}.ls").unlink(missing_ok=True)
    jobs = [(a.cap * TPY, ['--stop-when', 'k130'])] + [(y * TPY, ['--save-out', save(y)]) for y in at]
    full, *cut = pmap(lambda j: game(a.seed, *j), jobs)
    for r in [full] + cut:
        if 'crash' in r:
            finish(False, 'CRASH ' + r['crash'])
    res = pmap(lambda y: game(a.seed, (a.cap - y) * TPY, ['--load', save(y), '--stop-when', 'k130']), at)

    def text(r):
        dead, errs = bad(r)
        return (f"y{r['t']:.1f}" if r['stopped'] else f"not reached (k{r['kittens']} at y{r['t']:.0f})") + f' deaths {dead} errors {errs}'

    print(f'unbroken s{a.seed}: {text(full)}')
    ok = full['stopped'] and bad(full) == (0, 0)
    for y, r in zip(at, res):
        if 'crash' in r:
            ok = False
            print(f"reload y{y}: CRASH {r['crash']}")
            continue
        diff = r['t'] - full['t'] if r['stopped'] and full['stopped'] else None
        ok = ok and diff is not None and diff <= 10 and bad(r) == (0, 0)
        print(f"reload y{y}: {text(r)}" + (f' diff {diff:+.1f}y' if diff is not None else ''))
    finish(ok, '(reload at most 10 years worse, 0 deaths, 0 errors)')


def main():
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest='mode', required=True)
    r = sub.add_parser('resume')
    r.add_argument('--years', type=int, default=50)
    r.add_argument('--seed', type=int, default=1)
    f = sub.add_parser('fresh24')
    f.add_argument('--first', type=int, default=301)
    f.add_argument('--n', type=int, default=24)
    f.add_argument('--cap', type=int, default=900, help='ceiling year')
    l = sub.add_parser('reload')
    l.add_argument('--at', default='100,250')
    l.add_argument('--seed', type=int, default=1)
    l.add_argument('--cap', type=int, default=900)
    a = ap.parse_args()
    {'resume': resume, 'fresh24': fresh24, 'reload': reload}[a.mode](a)


if __name__ == '__main__':
    main()
