"""Labor rules with the script's own planner redoing the buy order (as in the owner's game), in the real engine, equal
seeds, on corpus validation saves. Usage: python tools/harness/laborplan.py [--n 6] [--years 60] [--limit 8000] [rule ...]
Rules: base, or any of lead room faith joined with +. Builds one script copy per rule in tools/model/build/."""
import argparse, concurrent.futures as cf, json, os, re, subprocess, time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CORPUS, OUT = ROOT / "tools/model/corpus", ROOT / "tools/model/build"
a = argparse.ArgumentParser()
a.add_argument("--n", type=int, default=6)
a.add_argument("--skip", type=int, default=0, help="shift the sample, to test on other saves")
a.add_argument("--years", type=int, default=60)
a.add_argument("--limit", type=int, default=8000, help="ms per replanning")
a.add_argument("--procs", type=int, default=max(1, (os.cpu_count() or 4) // 2))
a.add_argument("rules", nargs="*", default=["base"])
a = a.parse_args()
files = []
for f in sorted(CORPUS.glob("*.txt")):
    m = json.loads(Path(str(f) + ".json").read_text())
    # where the rules act: more than 40 kittens (priests), not finished yet
    if int(re.match(r"g(\d+)_", f.name).group(1)) % 10 >= 7 and 40 < m["kittens"] < 130 and m["deaths"] == 0:
        files.append(f)
total = len(files)
files = [files[(int(i * total / a.n) + a.skip) % total] for i in range(min(a.n, total))]
src = (ROOT / "kittens-auto.js").read_text(encoding="utf-8")
OUT.mkdir(parents=True, exist_ok=True)
scripts = {}
for rule in a.rules:
    text, n = re.subn(r"const LABOR = '[^']*'", f"const LABOR = '{'' if rule == 'base' else rule}'", src)
    assert n == 2, f"LABOR found {n} times"
    scripts[rule] = OUT / f"labor_{rule.replace('+', '_')}.js"
    scripts[rule].write_text(text, encoding="utf-8")


def one(f, rule):
    p = subprocess.run(["node", "tools/model/plannergame.js", str(f), "replan", str(a.years), str(a.limit), str(scripts[rule])],
                       cwd=ROOT, capture_output=True, text=True, timeout=1500)
    return json.loads(p.stdout) if p.returncode == 0 else {"fail": p.stderr[-300:]}


t = time.time()
jobs = [(f, r) for f in files for r in a.rules]
with cf.ThreadPoolExecutor(a.procs) as ex:
    res = dict(zip(jobs, ex.map(lambda j: one(*j), jobs)))
cost = lambda r: r["years"] if r["years"] is not None else a.years * (1 + max(0, 130 - r["k"]) / 130)
bad = [r for r in res.values() if "fail" in r]
if bad:
    raise SystemExit("FAIL " + bad[0]["fail"])
print(f"{len(files)} of {total} saves, {time.time() - t:.0f} s; cost = years to 130 (lower is better)")
for f in files:
    print(f"  {f.stem:10} " + " | ".join(f"{r} {cost(res[f, r]):.1f} k{res[f, r]['k']} plans {res[f, r]['adopted']}" for r in a.rules))
for r in a.rules:
    rs = [res[f, r] for f in files]
    wins = sum(cost(res[f, r]) < cost(res[f, a.rules[0]]) for f in files)
    print(f"{r:16} mean cost {sum(map(cost, rs)) / len(rs):.2f} kittens {sum(x['k'] for x in rs) / len(rs):.1f} better than {a.rules[0]} in {wins}/{len(rs)} deaths {sum(x['deaths'] for x in rs)}")
