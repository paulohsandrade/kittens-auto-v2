"""Campaign scoreboard (runner entry): runs campaign.js twice and checks both give the same numbers.
Usage: python tools/harness/campaign.py [options of campaign.js]"""
import subprocess
import sys
import time
from pathlib import Path

JS = Path(__file__).with_name('campaign.js')


def run():
    t = time.time()
    p = subprocess.run(['node', str(JS), *sys.argv[1:]], capture_output=True, text=True, encoding='utf-8')
    return p, time.time() - t


first, secs = run()
second, _ = run()
same = first.stdout == second.stdout and first.returncode == second.returncode
sys.stdout.write(first.stdout)
sys.stderr.write(first.stderr[-2000:])
print(f"REPETICAO {'igual' if same else 'DIFERENTE'} ({secs:.0f} s por execucao)")
if not same:
    sys.stdout.write(second.stdout)
sys.exit(first.returncode if same else 1)
