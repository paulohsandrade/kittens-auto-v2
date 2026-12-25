"""F1: year-0 parity of tools/model/model.js against sim.h (needs g++). Target: difference <= 0.1%.
Usage: python tools/harness/modelparity.py"""
import os, subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
P = ROOT / "docs" / "prototipo-plano-rapido"
EXE = ROOT / "tools" / "model" / "build" / "snap_model.exe"
YEARS = "10,25,50,100,150,200,250,300,350"


def rows(text):
    d = {}
    for line in text.split("\n"):
        w = line.split()
        if w[:1] == ["S"]:
            d[(w[1], w[2])] = float(w[3])
        elif w[:1] == ["END"]:
            d[("END", "T")], d[("END", "k")] = float(w[1]), float(w[2])
    return d


if __name__ == "__main__":
    gxx = Path("C:/msys64/ucrt64/bin")
    env = dict(os.environ, PATH=f"{gxx};{os.environ['PATH']}")
    EXE.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run([str(gxx / "g++.exe"), "-O2", "-std=c++17", "-o", str(EXE), str(P / "snap_model.cpp")], env=env, check=True)
    plans = [P / "fase2" / "champion.plan"] + sorted((P / "fase1").glob("*.plan")) + [P / "v2_s1.plan", P / "best1.plan"]
    worst, n, cases = (0.0, ""), 0, 0
    for plan in plans:
        for win in (13, 25):
            c = rows(subprocess.run([str(EXE), str(plan), str(win), YEARS], env=env, capture_output=True, text=True, check=True).stdout)
            j = rows(subprocess.run(["node", "tools/model/cli.js", str(plan), str(win), YEARS], cwd=ROOT, capture_output=True, text=True, check=True).stdout)
            cases += 1
            for key in set(c) & set(j):
                diff = abs(c[key] - j[key]) / max(1.0, abs(c[key]))
                n += 1
                if diff > worst[0]:
                    worst = (diff, f"{plan.name} w{win} year {key[0]} {key[1]}: c++ {c[key]:.6g} js {j[key]:.6g}")
    print(f"parity: {cases} plan/window cases, {n} values, worst difference {worst[0] * 100:.4f}% {worst[1]}")
    raise SystemExit(0 if worst[0] <= .001 and n else 1)
