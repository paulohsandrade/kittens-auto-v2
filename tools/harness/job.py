#!/usr/bin/env python3
"""Runner helper: run one job file without a shell. The job text is split like bash (shlex), so JSON and quotes
survive. Only `python tools/harness/<script>.py ...` is accepted (the watcher checks this too)."""
import shlex, subprocess, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent
argv = shlex.split(Path(sys.argv[1]).read_text(encoding='utf-8-sig').strip())
script = HERE.parent.parent / argv[1] if len(argv) > 1 else None
if argv[:1] != ['python'] or not script or script.parent != HERE or not script.is_file():
    print('REJECTED by job.py:', argv[:2]); sys.exit(2)
# Progress folder for this job (progress.py; shown in the runner window and `ka.py status`), removed at the end.
import os, shutil
prog = HERE.parent / 'runner' / 'progress' / Path(sys.argv[1]).stem
shutil.rmtree(prog, ignore_errors=True)
try:
    code = subprocess.run([sys.executable, '-u', str(script)] + argv[2:], env=dict(os.environ, KA_PROGRESS=str(prog))).returncode
finally:
    shutil.rmtree(prog, ignore_errors=True)
sys.exit(code)
