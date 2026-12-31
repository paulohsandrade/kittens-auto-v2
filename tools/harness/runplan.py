"""Runner wrapper for runplan.js (the runner only accepts Python scripts)."""
import pathlib
import subprocess
import sys

JS = pathlib.Path(__file__).with_name('runplan.js')
sys.exit(subprocess.call(['node', str(JS), *sys.argv[1:]]))
