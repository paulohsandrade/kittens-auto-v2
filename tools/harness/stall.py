"""Runner wrapper for tools/model/stall.js."""
import os, subprocess, sys

sys.exit(subprocess.call(['node', os.path.join(os.path.dirname(__file__), '..', 'model', 'stall.js')] + sys.argv[1:]))
