"""Step 7: the script buys the Metaphysics perks (tools/model/perktest.js, one process per case).
Each perk only under its condition, the switch off only suggests, no deaths, no resets.
Usage: python tools/harness/perktest.py"""
import concurrent.futures as cf, json, subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]


def one(name):
    p = subprocess.run(["node", "tools/model/perktest.js", name], cwd=ROOT, capture_output=True, text=True, timeout=900)
    lines = p.stdout.strip().splitlines()
    return json.loads(lines[-1]) if lines else {"name": name, "error": p.stderr.strip()[-300:]}


TWO = ["engeneering", "diplomacy"]
THREE = TWO + ["goldenRatio"]
got = lambda r: [x.split()[-1] for x in r["log"]][::-1]   # the log is newest first
none = lambda r: not r["bought"] and "metaphysics" not in r["backups"]
EXPECT = {
    "off": lambda r: none(r) and r["hint"].startswith("Suggestion: buy Metaphysics"),
    "oldTick": lambda r: none(r),
    "run1": lambda r: none(r) and r["hint"] == "",
    "noTech": lambda r: none(r) and r["hint"] == "",
    "early": lambda r: r["bought"] == TWO and got(r) == TWO and r["paragon"] == 50,
    "golden": lambda r: r["bought"] == THREE and got(r) == THREE and r["paragon"] == 0 and r["kittens0"] >= 155,
    "poor": lambda r: r["bought"] == TWO[:1] and r["paragon"] == 2,
    "hungry": lambda r: none(r) and "food" in r["hint"],
    "years": lambda r: r["bought"] == THREE,
}

if __name__ == "__main__":
    with cf.ThreadPoolExecutor(5) as ex:
        res = list(ex.map(one, EXPECT))
    bad = []
    for r in res:
        ok = ("error" not in r and EXPECT[r["name"]](r) and r["deaths"] == 0 and r["resets"] == 0 and not r["errors"]
              and (not r["bought"] or "metaphysics" in r["backups"]))
        if not ok:
            bad.append(r["name"])
        print(f"{'ok  ' if ok else 'FAIL'} {r['name']}: " + (r.get("error") or
              f"bought {r['bought']}, paragon {r['paragon']}, deaths {r['deaths']}, kittens {r['kittens0']}->{r['kittens']}, hint '{r['hint'][:70]}'"))
        if not ok and "error" not in r:
            print("     ", json.dumps(r)[:500])
    print(f"perks: {len(res) - len(bad)}/{len(res)} " + ("PASS" if not bad else f"FAIL {bad}"))
    raise SystemExit(1 if bad else 0)
