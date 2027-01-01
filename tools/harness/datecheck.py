"""jornada.py with the Dec 15-31 gift forced ON, to measure how much the PC date used to change results.
Same arguments as jornada.py."""
import os, runpy
from pathlib import Path

os.environ['KA_ELDERMASS'] = '1'
runpy.run_path(str(Path(__file__).with_name('jornada.py')), run_name='__main__')
