"""TT value table (runner entry): runs ttvalue.js. Usage: python tools/harness/ttvalue.py [options of ttvalue.js]"""
import subprocess
import sys
from pathlib import Path

sys.exit(subprocess.run(['node', str(Path(__file__).with_name('ttvalue.js')), *sys.argv[1:]]).returncode)
