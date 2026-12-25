"""F1: +50-year kitten forecast of the JS model vs the game, on the corpus saves (target median <= 3%, p90 <= 6%).
Usage: python tools/harness/modelpredict.py [--split val|train|all] [--n 0] [--years 50] [--procs N]"""
import argparse, concurrent.futures as cf, json, os, re, statistics, subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "tools" / "model" / "corpus"


def one(f, years):
    p = subprocess.run(["node", "tools/model/predict.js", str(f), str(years)], cwd=ROOT, capture_output=True, text=True, timeout=1800)
    return json.loads(p.stdout) if p.returncode == 0 else {"file": str(f), "fail": p.stderr.strip()[-200:]}


def stats(rows, key):
    v = sorted(r[key] for r in rows)
    return f"median {statistics.median(v):.1f}% p90 {v[min(len(v) - 1, int(.9 * len(v)))]:.1f}%" if v else "no data"


if __name__ == "__main__":
    a = argparse.ArgumentParser()
    a.add_argument("--split", default="val", choices=["val", "train", "all"])
    a.add_argument("--n", type=int, default=0, help="sample size (0 = all)")
    a.add_argument("--years", type=int, default=50)
    a.add_argument("--procs", type=int, default=max(1, (os.cpu_count() or 4) - 2))
    a = a.parse_args()
    files, skipped = [], 0
    for f in sorted(OUT.glob("*.txt")):
        g = int(re.match(r"g(\d+)_", f.name).group(1))
        if a.split == "all" or (g % 10 >= 7) == (a.split == "val"):
            m = json.loads(Path(str(f) + ".json").read_text())
            # takeover saves only: an idle player's game already collapsing (deaths or no catnip) is not a valid start
            if m["style"] == "bad-idle" and (m["deaths"] or m["snap"]["recursos"]["catnip"]["valor"] <= 0):
                skipped += 1
                continue
            files.append(f)
    if a.n and len(files) > a.n:
        files = [files[int(i * len(files) / a.n)] for i in range(a.n)]
    with cf.ThreadPoolExecutor(a.procs) as ex:
        res = list(ex.map(lambda f: one(f, a.years), files))
    ok = [r for r in res if "fail" not in r]
    (OUT / f"predict-{a.split}.jsonl").write_text("".join(json.dumps(r) + "\n" for r in res))
    print(f"+{a.years}y {a.split}: {len(ok)}/{len(res)} saves, calibrated {stats(ok, 'calErr')}; uncalibrated {stats(ok, 'rawErr')}; game deaths {sum(r['deaths'] > 0 for r in ok)}; collapsed idle saves dropped {skipped}")
    print(f"  without any bad-idle ({sum(r['style'] != 'bad-idle' for r in ok)}): calibrated {stats([r for r in ok if r['style'] != 'bad-idle'], 'calErr')}")
    for kind in ("champion", "bad", "prestige"):
        sub = [r for r in ok if r["style"].startswith(kind)]
        print(f"  {kind} ({len(sub)}): calibrated {stats(sub, 'calErr')}")
    for r in [r for r in res if "fail" in r][:2]:
        print("FAIL", r["file"], r["fail"])
