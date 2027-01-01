"""Ticket 11: the score counts the TT gained at the reset (pure Node, seconds).
Usage: python tools/harness/scoretest.py"""
import os, subprocess, sys
repo = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.exit(subprocess.run(["node", "tools/model/scoretest.js"], cwd=repo).returncode)
