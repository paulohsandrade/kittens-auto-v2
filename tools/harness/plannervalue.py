"""F2 section 9, in the real engine with equal seeds, on corpus validation saves: follower without replanning
(base) x the script's planner (replan) x a long offline search (offline). Cost = years to 130 kittens, capped at
--years (unreached: cap + share of kittens missing). Targets: replan better than base in >= 80% of saves; median
extra cost over offline <= 3% (p90 <= 8%); 0 deaths.
Usage: python tools/harness/plannervalue.py [--n 4] [--years 100] [--limit 20000] [--offline 120000] [--procs 6]"""
import argparse, concurrent.futures as cf, json, os, re, statistics, subprocess, time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CORPUS = ROOT / "tools/model/corpus"
a = argparse.ArgumentParser()
a.add_argument("--n", type=int, default=4)
a.add_argument("--years", type=int, default=100)
a.add_argument("--limit", type=int, default=20000, help="ms per replanning in the replan arm (browser: 120000)")
a.add_argument("--offline", type=int, default=120000, help="ms of offline search (spec: 300000)")
a.add_argument("--procs", type=int, default=max(1, (os.cpu_count() or 4) // 2))
a = a.parse_args()
files = [f for f in sorted(CORPUS.glob("*.txt")) if int(re.match(r"g(\d+)_", f.name).group(1)) % 10 >= 7]
files = [f for f in files if (lambda m: m["kittens"] < 130 and m["deaths"] == 0)(json.loads(Path(str(f) + ".json").read_text()))]
if len(files) > a.n:
    files = [files[int(i * len(files) / a.n)] for i in range(a.n)]


def one(f, arm):
    ms = a.offline if arm == "offline" else a.limit
    p = subprocess.run(["node", "tools/model/plannergame.js", str(f), arm, str(a.years), str(ms)], cwd=ROOT, capture_output=True, text=True, timeout=3000)
    return json.loads(p.stdout) if p.returncode == 0 else {"file": str(f), "arm": arm, "fail": p.stderr[-300:]}


t = time.time()
with cf.ThreadPoolExecutor(a.procs) as ex:
    res = list(ex.map(lambda x: one(*x), [(f, m) for f in files for m in ("base", "replan", "offline")]))
(CORPUS / "value.jsonl").write_text("".join(json.dumps(r) + "\n" for r in res))
fail = [r for r in res if "fail" in r]
cost = lambda r: r["years"] if r["years"] is not None else a.years * (1 + max(0, 130 - r["k"]) / 130)
by = {}
for r in res:
    if "fail" not in r:
        by.setdefault(r["file"], {})[r["arm"]] = r
full = [v for v in by.values() if len(v) == 3]
wins = sum(cost(v["replan"]) < cost(v["base"]) for v in full)
extra = sorted(100 * (cost(v["replan"]) / cost(v["offline"]) - 1) for v in full)
deaths = sum(r.get("deaths", 0) for r in res)
replans = [r for r in res if r["arm"] == "replan" and "fail" not in r]
idle = sum(r["requests"] == 0 for r in replans)
print(f"replan arm without any planner request: {idle}/{len(replans)}")
if full:
    print(f"value on {len(full)} saves ({(time.time() - t) / 60:.1f} min): replan beats base in {wins}/{len(full)}; extra over offline median {statistics.median(extra):.1f}% p90 {extra[min(len(extra) - 1, int(.9 * len(extra)))]:.1f}%; deaths {deaths}; failed runs {len(fail)}")
    for v in full:
        print("  " + Path(v["base"]["file"]).stem + " " + " ".join(f"{m} {cost(v[m]):.0f}y/k{v[m]['k']}" for m in ("base", "replan", "offline")) + f" req {v['replan']['requests']} adopted {v['replan']['adopted']}")
for r in fail[:2]:
    print("FAIL", r["arm"], r["file"], r["fail"])
raise SystemExit(1 if fail or deaths or not replans or idle == len(replans) else 0)
