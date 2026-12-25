"""F1 corpus: 60 own Node games x years 25..300 = 300 saves in tools/model/corpus (git-ignored).
Split (fixed, by game): validation = game index % 10 in (7, 8, 9) (30%), the rest is training.
Usage: python tools/harness/modelcorpus.py [--games 60] [--procs N] [--years 25,50,100,200,300]"""
import argparse, concurrent.futures as cf, os, subprocess, time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "tools" / "model" / "corpus"


def one(i, years):
    tag = f"g{i:02d}"
    if all((OUT / f"{tag}_y{y}.txt.json").exists() for y in years.split(",")):
        return f"{tag} kept"
    p = subprocess.run(["node", "tools/model/genrun.js", str(i), str(OUT), years], cwd=ROOT, capture_output=True, text=True, timeout=3600)
    return p.stdout.strip() if p.returncode == 0 else f"{tag} FAIL {p.stderr.strip()[-200:]}"


if __name__ == "__main__":
    a = argparse.ArgumentParser()
    a.add_argument("--games", type=int, default=60)
    a.add_argument("--procs", type=int, default=max(1, (os.cpu_count() or 4) - 2))
    a.add_argument("--years", default="25,50,100,200,300")
    a = a.parse_args()
    t, res = time.time(), []
    with cf.ThreadPoolExecutor(a.procs) as ex:
        for f in cf.as_completed([ex.submit(one, i, a.years) for i in range(a.games)]):
            res.append(f.result())
            print(f"[{len(res)}/{a.games}] {res[-1]}", flush=True)
    fail = [r for r in res if "FAIL" in r]
    dead = [r for r in res if "deaths" in r and not r.endswith("deaths0")]
    print(f"corpus: {len(list(OUT.glob('*.txt.json')))} saves, {len(fail)} failed games, {len(dead)} games with deaths, {(time.time()-t)/60:.1f} min")
    for r in fail[:3] + dead[:5]:
        print(r)
    raise SystemExit(1 if fail else 0)
