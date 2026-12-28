"""F3.1: religion of the model vs the game's own functions, read only (target: worst difference <= 0.5%).
A grid of made-up values, then the faith limit and the solar bonus of every corpus save.
Usage: python tools/harness/religiontest.py [--n 0] [--procs N]"""
import argparse, concurrent.futures as cf, json, os, subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CORPUS = ROOT / "tools" / "model" / "corpus"


def one(f=None):
    p = subprocess.run(["node", "tools/model/religiontest.js"] + ([str(f)] if f else []), cwd=ROOT, capture_output=True, text=True, timeout=600)
    return json.loads(p.stdout) if p.stdout.strip() else {"ok": False, "worst": float("inf"), "checks": {}, "changed": False, "fail": f"{f}: {p.stderr.strip()[-200:]}"}


if __name__ == "__main__":
    a = argparse.ArgumentParser()
    a.add_argument("--n", type=int, default=0, help="sample of saves (0 = all)")
    a.add_argument("--procs", type=int, default=max(1, (os.cpu_count() or 4) - 2))
    a = a.parse_args()
    g = one()
    for name, c in g["checks"].items():
        print(f"  {name}: {c['n']} cases, worst {c['worst']:.4f}% {c['at'] if c['worst'] > .01 else ''}")
    files = sorted(CORPUS.glob("*.txt"))
    if a.n and len(files) > a.n:
        files = [files[int(i * len(files) / a.n)] for i in range(a.n)]
    with cf.ThreadPoolExecutor(a.procs) as ex:
        res = list(ex.map(one, files))
    solar = sum(1 for r in res if r.get("solar"))
    bad = sorted((r for r in res if not r["ok"]), key=lambda r: -r["worst"])
    for r in bad[:5]:
        print("  BAD", r.get("fail") or json.dumps(r)[:300])
    ok = g["ok"] and not bad and len(res) > 0
    print(f"religion: {'OK' if ok else 'FAIL'}; grid worst {g['worst']:.4f}%; {len(res)} saves ({solar} with Solar Revolution) worst {max([r['worst'] for r in res] or [0]):.4f}%; "
          f"games changed by the test {sum(1 for r in res + [g] if r['changed'])}")
    raise SystemExit(0 if ok else 1)
