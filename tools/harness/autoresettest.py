"""Ticket 04: the auto reset switch on test games (tools/model/autoresettest.js, one process per case).
Usage: python tools/harness/autoresettest.py"""
import concurrent.futures as cf, json, subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]


def one(name):
    p = subprocess.run(["node", "tools/model/autoresettest.js", name], cwd=ROOT, capture_output=True, text=True, timeout=900)
    return json.loads(p.stdout) if p.stdout.strip() else {"name": name, "error": p.stderr.strip()[-300:]}


none = lambda r: r["asked"] == 0
EXPECT = {
    "off": lambda r: none(r) and "Auto reset is off" in r["hint"],
    "oldTick": lambda r: none(r),
    "on": lambda r: r["asked"] == 1 and r["askedAt"] >= 300 and "reset" in r["backups"] and not r["boughtAfter"],
    "cancel": lambda r: none(r),
    "goal": lambda r: none(r),
    "run2": lambda r: none(r),
    "observe": lambda r: none(r),
    "challenge": lambda r: none(r),
    "noBackup": lambda r: none(r),
    "closing": lambda r: r["asked"] == 1 and r["ttAtRequest"] > 0,
    # ticket 08: the paragon burn
    "burn": lambda r: r["asked"] == 1 and r["atRequest"] == {"paragon": 0, "burned": 60} and "burn paragon" in r["backups"],
    "burnOff": lambda r: r["asked"] == 1 and r["atRequest"] == {"paragon": 60, "burned": 0},
    "burnRun3": lambda r: r["asked"] == 1 and r["atRequest"]["burned"] == 0,
    "burnPending": lambda r: r["asked"] == 1 and r["atRequest"]["burned"] == 0 and any("burn skipped" in s for s in r["skipped"]),
    "burnBig": lambda r: r["asked"] == 1 and r["atRequest"] == {"paragon": 0, "burned": 150},
    "burnGain": lambda r: r["asked"] == 1 and r["next"] == {"paragon": 60, "burned": 60},
}

if __name__ == "__main__":
    with cf.ThreadPoolExecutor(5) as ex:
        res = list(ex.map(one, EXPECT))
    bad = []
    for r in res:
        ok = "error" not in r and EXPECT[r["name"]](r) and r["deaths"] == 0
        if not ok:
            bad.append(r["name"])
        print(f"{'ok  ' if ok else 'FAIL'} {r['name']}: " + (r.get("error") or
              f"asked {r['asked']} at {r['askedAt']}, tt {r['ttAtRequest']}, backups {r['backups']}, hint '{r['hint'][:70]}'"))
    print(f"autoreset: {len(res) - len(bad)}/{len(res)} " + ("PASS" if not bad else f"FAIL {bad}"))
    raise SystemExit(1 if bad else 0)
