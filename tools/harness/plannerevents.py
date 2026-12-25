"""F2: intervention classes A/B/C and replan policy (pure checks, seconds). Usage: python tools/harness/plannerevents.py"""
import subprocess
from pathlib import Path

raise SystemExit(subprocess.run(["node", "tools/model/plannerevents.js"], cwd=Path(__file__).resolve().parents[2]).returncode)
