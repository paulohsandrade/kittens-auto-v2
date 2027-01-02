#!/usr/bin/env python3
"""Generalization test of the brain (tools/brain/generic.js). Last line: PASS or FAIL.

  python tools/harness/generic.py                        # the real brain files
  python tools/harness/generic.py --files A B --as brain # other files (brain, survival or data rules)
  python tools/harness/generic.py --selftest             # fixtures: bad.js gives 7 violations, loopholes.js 10, good.js none
"""
import subprocess, sys
from pathlib import Path

B = Path(__file__).resolve().parents[1] / 'brain'

def run(args):
    p = subprocess.run(['node', str(B / 'generic.js')] + args, capture_output=True, text=True,
                       encoding='utf-8', errors='replace', timeout=300)
    text = (p.stdout + p.stderr).strip()
    return p.returncode, text

def selftest():
    ok = True
    for name, want in (('bad', 7), ('loopholes', 10), ('good', 0)):
        code, text = run(['--files', str(B / 'fixtures' / f'{name}.js'), '--as', 'brain'])
        got = sum(1 for l in text.splitlines() if l.startswith('tools/brain/fixtures/'))
        good = got == want and code == (1 if want else 0)
        ok = ok and good
        print(f"{'ok  ' if good else 'FAIL'} {name}.js: {got} violations (want {want})")
        if not good: print(text[-1500:])
    return ok

if __name__ == '__main__':
    if '--selftest' in sys.argv:
        ok = selftest()
    else:
        code, text = run(sys.argv[1:])
        print(text); ok = code == 0
    print('PASS' if ok else 'FAIL')
    sys.exit(0 if ok else 1)
