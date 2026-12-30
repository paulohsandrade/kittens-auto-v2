"""Waste report (BACKLOG item 7), read only; wrapper so the runner can run tools/harness/waste.js.
Usage: python tools/harness/waste.py [--years 50] [--saves g00_y50,...]"""
import pathlib
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.exit(subprocess.run(["node", "tools/harness/waste.js", *sys.argv[1:]], cwd=ROOT).returncode)
