"""Runner entry for tools/model/embassysnap.js (args are passed through)."""
import os
import subprocess
import sys

root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.exit(subprocess.call(['node', 'tools/model/embassysnap.js'] + sys.argv[1:], cwd=root))
