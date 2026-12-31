"""Real reset in corerun.js (--reset-out): end a game of 130 kittens, then play the next one from its save.
Usage: python tools/harness/resetrun.py   (needs saves/local/k130/s301.sav .. s305.sav)"""
import json
import subprocess
import sys
import tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
SAVES = HERE / 'saves' / 'local' / 'k130'


def run(*args):
    p = subprocess.run(['node', str(ROOT / 'tools' / 'core' / 'corerun.js'), '--fast-core', *map(str, args)],
                       cwd=ROOT, capture_output=True, text=True, encoding='utf-8')
    return p.returncode, (json.loads(p.stdout) if p.returncode == 0 else None), p.stderr


def game(*args):
    code, out, err = run(*args)
    if code:
        raise RuntimeError(err.strip()[-400:])
    return out


def first(save, out):
    return game('--load', save, '--ticks', 200, '--stop-kittens', 130, '--reset-out', out)


def bad(checks):
    return [name for name, ok in checks.items() if not ok]


def one(save, tmp):
    """A (reset), B short (what was carried) and B long (10 years)."""
    raw = save.read_bytes()
    nxt = tmp / (save.stem + '.next')
    a = first(save, nxt)
    r = a['reset']
    s = game('--load', nxt, '--ticks', 20)
    b = game('--load', nxt, '--ticks', 40000)
    c = s['carry']
    fails = bad({
        'done': r['done'] and nxt.exists(),
        'gain': r['paragonGain'] == a['kittens'] - 70,
        'year0': s['year'] == 0,
        'paragon': abs(c['paragon'] - (r['paragonBefore'] + r['paragonGain'])) < 1e-6,
        'resets': c['resets'] == a['carry']['resets'] + 1,
        'perks': c['perks'] == a['carry']['perks'],
        'plays': b['kittens'] > 0 and len(b['bld']) > 0 and b['year'] >= 9,
        'deaths': b['deaths'] == 0,
        'errors': not b['errors'],
        'input': save.read_bytes() == raw,
    })
    line = (f"A year {a['year']} kittens {a['kittens']} paragon {r['paragonBefore']:.0f}+{r['paragonGain']:.0f}; "
            f"B year {b['year']} kittens {b['kittens']} buildings {len(b['bld'])} deaths {b['deaths']}")
    return fails, line, a, b


def strip(o):
    return {k: v for k, v in o.items() if k != 'timing'}


def main():
    failed = []

    def report(name, fails, line):
        print(f"{name}: {'ok' if not fails else 'FAIL ' + ','.join(fails)}  {line}", flush=True)
        if fails:
            failed.append(name)

    with tempfile.TemporaryDirectory() as d:
        tmp = Path(d)
        again = None
        for n in range(301, 306):
            save = SAVES / f's{n}.sav'
            try:
                fails, line, a, b = one(save, tmp)
                if n == 301:
                    again = (save, strip(a), strip(b))
            except Exception as e:  # one broken save must not hide the others
                fails, line = ['crash'], str(e)
            report(save.stem, fails, line)

        if again:
            save, a, b = again
            a2 = first(save, tmp / (save.stem + '.next'))
            b2 = game('--load', tmp / (save.stem + '.next'), '--ticks', 40000)
            diff = [f'A.{k}' for k in a if a[k] != a2[k]] + [f'B.{k}' for k in b if b[k] != b2[k]]
            report('repeat', diff, 's301 twice')
        else:
            report('repeat', ['skipped'], 's301 failed')

        gone = tmp / 'unreached'
        gone.write_text('old')
        o = game('--load', SAVES / 's301.sav', '--ticks', 200, '--stop-kittens', 500, '--reset-out', gone)
        report('unreached', bad({'done': o['reset']['done'] is False, 'file': not gone.exists()}), o['reset']['why'] or '')

        code, _, err = run('--load', SAVES / 's301.sav', '--ticks', 200, '--reset-out', tmp / 'nogoal')
        msg = '--reset-out needs --stop-kittens or --stop-when'
        report('nogoal', bad({'exit': code != 0, 'message': msg in err}), msg)

    print('resetrun: ' + ('PASS' if not failed else 'FAIL [' + ', '.join(failed) + ']'))
    return 1 if failed else 0


if __name__ == '__main__':
    sys.exit(main())
