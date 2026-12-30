"""Own test of the embassy purchase in the model (tools/model/embassytest.js), disposable copy only."""
import subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
p = subprocess.run(["node", "tools/model/embassytest.js"], cwd=ROOT, capture_output=True, text=True, timeout=600)
print(p.stdout.strip()[-500:] or p.stderr.strip()[-500:])
sys.exit(p.returncode)
