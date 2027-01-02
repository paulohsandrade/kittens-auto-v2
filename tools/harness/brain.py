#!/usr/bin/env python3
"""Brain tests: passes the arguments on to tools/brain/test.js."""
import subprocess
import sys
from pathlib import Path

test = Path(__file__).resolve().parents[1] / 'brain' / 'test.js'
sys.exit(subprocess.run(['node', str(test), *sys.argv[1:]]).returncode)
