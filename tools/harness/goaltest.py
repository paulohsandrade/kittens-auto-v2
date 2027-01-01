"""Ticket 10: the planner takes the run's kitten goal (pure Node, under a minute or two).
Usage: python tools/harness/goaltest.py"""
import os, subprocess, sys
repo = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.exit(subprocess.run(["node", "tools/model/goaltest.js"], cwd=repo).returncode)
