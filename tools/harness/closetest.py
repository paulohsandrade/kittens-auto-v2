"""Ticket 03: the closing of a game on test games (tools/model/closetest.js, one process per case).
Order of the steps, switches, forecast without touching the game, model = game, TT carried by a reset; no deaths.
Usage: python tools/harness/closetest.py"""
import concurrent.futures as cf, json, subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]


def one(name):
    p = subprocess.run(["node", "tools/model/closetest.js", name], cwd=ROOT, capture_output=True, text=True, timeout=900)
    return json.loads(p.stdout) if p.stdout.strip() else {"name": name, "error": p.stderr.strip()[-300:]}


FULL = ["praise", "adore", "transcend", "transcend"]
EXPECT = {
    "full": lambda r: r["steps"] == FULL and r["tt"] == 2 and r["backups"] == ["closing"],
    "first": lambda r: r["steps"][:3] == ["praise", "transcend", "adore"] and "transcend" in r["steps"][3:] and r["tt"] >= 2,
    "poor": lambda r: r["steps"] == ["praise", "adore"] and r["tt"] == 0 and r["epiphany"] > 0,
    "noApo": lambda r: r["steps"] == ["praise"],
    "noTrans": lambda r: r["steps"] == ["praise", "adore"] and r["tt"] == 0,
    "adoreOff": lambda r: r["steps"] == ["praise", "transcend"] and r["tt"] == 1,
    "transOff": lambda r: r["steps"] == ["praise", "adore"] and r["tt"] == 0,
    "praiseOff": lambda r: r["steps"] == ["transcend"] and r["tt"] == 1,
    "observe": lambda r: r["steps"] == [] and r["pred"] == [] and r["backups"] == [],
    "dry": lambda r: r["pred"] == FULL and r["tt"] == 2 and r["backups"] == [],
    "reset": lambda r: r["steps"] == FULL and r["nextTT"] == 2,
}

if __name__ == "__main__":
    with cf.ThreadPoolExecutor(5) as ex:
        res = list(ex.map(one, EXPECT))
    bad = []
    for r in res:
        ok = "error" not in r and EXPECT[r["name"]](r) and r["same"] and r["parity"] and r["deaths"] == 0 and r["confirmBack"] and r["resets"] == 0
        if not ok:
            bad.append(r["name"])
        print(f"{'ok  ' if ok else 'FAIL'} {r['name']}: " + (r.get("error") or f"{','.join(r['steps']) or '-'}; tt {r['tt']}, parity {r['parity']}"))
        if not ok and "error" not in r:
            print("     ", json.dumps(r)[:500])
    print("closing: " + ("PASS" if not bad else f"FAIL {bad}"))
    raise SystemExit(1 if bad else 0)
