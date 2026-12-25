"""F2: time of the first plan over corpus validation saves (target p95 <= 500 ms) and longest blocks.
Usage: python tools/harness/plannertime.py [--n 30]     (about 1 min)"""
import argparse, json, re, subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
a = argparse.ArgumentParser()
a.add_argument("--n", type=int, default=30)
a = a.parse_args()
files = [f for f in sorted((ROOT / "tools/model/corpus").glob("*.txt.json")) if int(re.match(r"g(\d+)_", f.name).group(1)) % 10 >= 7]
if a.n and len(files) > a.n:
    files = [files[int(i * len(files) / a.n)] for i in range(a.n)]
p = subprocess.run(["node", "tools/model/plannertime.js", *map(str, files)], cwd=ROOT, capture_output=True, text=True, timeout=900)
if p.returncode:
    raise SystemExit("FAIL " + p.stderr[-500:])
rows = json.loads(p.stdout)
q = lambda k: sorted(r[k] for r in rows)[min(len(rows) - 1, int(.95 * len(rows)))]
slices = sorted(x for r in rows for x in r["pageSlices"])
frame = slices[min(len(slices) - 1, int(.95 * len(slices)))]
ok = q("ms") <= 500 and frame <= 4 and all(r["ok"] for r in rows)
print(f"first plan on {len(rows)} saves: p95 {q('ms'):.0f} ms (max {max(r['ms'] for r in rows):.0f}); worker block p95 {q('block'):.0f} ms; page fallback per frame p95 {frame:.1f} ms (target 4; longest per save p95 {q('pageBlock'):.0f}) -> {'PASS' if ok else 'FAIL'}")
raise SystemExit(0 if ok else 1)
