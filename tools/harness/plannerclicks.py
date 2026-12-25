"""F2: simulated manual clicks (classes A/B/C, no back-and-forth) on a test game from a corpus save.
Usage: python tools/harness/plannerclicks.py [--save tools/model/corpus/g07_y100.txt]   (a few minutes)"""
import argparse, subprocess
from pathlib import Path

a = argparse.ArgumentParser()
a.add_argument("--save", default="tools/model/corpus/g07_y100.txt")
a = a.parse_args()
raise SystemExit(subprocess.run(["node", "tools/model/clicks.js", a.save], cwd=Path(__file__).resolve().parents[2], timeout=900).returncode)
