"""Resource prices check (BACKLOG item 11); wrapper so the runner can run tools/harness/prices.js.
Usage: python tools/harness/prices.py [--years 50] [--saves g00_y50,...]"""
import pathlib
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.exit(subprocess.run(["node", "tools/harness/prices.js", *sys.argv[1:]], cwd=ROOT).returncode)
