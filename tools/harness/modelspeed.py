"""F1: speed of the JS model (champion plan, window 13). C++ sim.h: 3 / 7.6 / 14.7 / 35 ms.
Usage: python tools/harness/modelspeed.py"""
import subprocess
from pathlib import Path

print(subprocess.run(["node", "tools/model/speed.js"], cwd=Path(__file__).resolve().parents[2], capture_output=True, text=True, check=True).stdout.strip().replace("\n", "; "))
