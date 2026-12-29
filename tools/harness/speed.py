"""Runs tools/model/speed.js (read-only timing) so the PC runner can queue it."""
import subprocess
import sys

sys.exit(subprocess.call(["node", "tools/model/speed.js"] + sys.argv[1:]))
