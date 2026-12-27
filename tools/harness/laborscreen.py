"""Quick screen of labor rules in the model: the planner searches the same time per rule on each corpus save.
Usage: python tools/harness/laborscreen.py [--n 20] [--limit 4000] [--split val|train] rule rule ...   (first = reference)"""
import argparse, concurrent.futures as cf, json, os, re, statistics, subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
a = argparse.ArgumentParser()
a.add_argument("--n", type=int, default=20)
a.add_argument("--limit", type=int, default=4000)
a.add_argument("--split", default="train", choices=["val", "train"])
a.add_argument("rules", nargs="+")
a = a.parse_args()
files = []
for f in sorted((ROOT / "tools/model/corpus").glob("*.txt")):
    m = json.loads(Path(str(f) + ".json").read_text())
    if (int(re.match(r"g(\d+)_", f.name).group(1)) % 10 >= 7) == (a.split == "val") and 40 < m["kittens"] < 130 and m["deaths"] == 0:
        files.append(f)
files = [files[int(i * len(files) / a.n)] for i in range(min(a.n, len(files)))]


def one(j):
    p = subprocess.run(["node", "tools/model/laborscreen.js", str(j[0]), j[1], str(a.limit)], cwd=ROOT, capture_output=True, text=True)
    if p.returncode:
        raise SystemExit(p.stderr[-400:])
    return json.loads(p.stdout)


jobs = [(f, r) for f in files for r in a.rules]
with cf.ThreadPoolExecutor(max(1, (os.cpu_count() or 4) - 2)) as ex:
    res = dict(zip(jobs, ex.map(one, jobs)))
print(f"{len(files)} saves ({a.split}), {a.limit} ms of search each; years to 130 in the model")
for r in a.rules:
    d = [100 * (res[f, r]["years"] / res[f, a.rules[0]]["years"] - 1) for f in files]
    print(f"{r:18} mean {statistics.mean(res[f, r]['years'] for f in files):6.1f} | vs {a.rules[0]}: mean {statistics.mean(d):+.1f}% median {statistics.median(d):+.1f}% "
          f"better {sum(x < -.5 for x in d)} worse {sum(x > .5 for x in d)} | reached {sum(res[f, r]['reached'] for f in files)}")
