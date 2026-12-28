"""F3.2: Transcend / Adore / Praise of the script on test games (tools/model/taptest.js, one process per case).
Switches off = no clicks; on = the rules of ARCHITECTURE_V4 section 7; no deaths. F3.3c: the reset advice line never
resets and leaves the game as without it.
Usage: python tools/harness/taptest.py"""
import concurrent.futures as cf, json, subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]


def one(name):
    p = subprocess.run(["node", "tools/model/taptest.js", name], cwd=ROOT, capture_output=True, text=True, timeout=900)
    return json.loads(p.stdout) if p.stdout.strip() else {"name": name, "error": p.stderr.strip()[-300:]}


did = lambda r: [x["f"] for x in r["calls"]]
none = lambda r: not r["calls"] and r["tt"] == 0 and r["backups"].count("adore") + r["backups"].count("transcend") == 0
EXPECT = {
    "offBoth": lambda r: none(r) and r["hint"].startswith("Suggestion: Transcend"),
    "offAdore": lambda r: none(r) and r["hint"].startswith("Suggestion: Adore"),
    "oldTicks": lambda r: none(r),
    "on": lambda r: did(r) == ["transcend", "resetFaith"] and r["order"] == "transcend,resetFaith,praise" and r["tt"] == 1 and r["backups"][:2] == ["adore", "transcend"],
    "lowEpiphany": lambda r: did(r) == ["resetFaith"] and r["tt"] == 0,
    "bonusLost": lambda r: none(r) and r["hint"] == "",
    "noPraise": lambda r: none(r) and r["hint"].startswith("Suggestion: Adore"),
    "transcendOff": lambda r: none(r) and r["hint"].startswith("Suggestion: Transcend"),
    "offYears": lambda r: none(r),
    # never two Adores within a year
    "onYears": lambda r: all(b - a >= 1 for a, b in zip(*[[x["year"] for x in r["calls"] if x["f"] == "resetFaith"][i:] for i in (0, 1)])),
    "adviceOn": lambda r: none(r) and r["result"] in ("reset", "wait", "same") and r["advice"].startswith("Reset advice (TT 5): ")
        and "Buy by hand: Apocrypha, Transcendence." in r["advice"] and "TT Adore (by hand): not before" in r["advice"],
    "adviceOff": lambda r: none(r) and r["advice"] == "" and not r["result"],
    "adviceAdore": lambda r: none(r) and ("TT Adore (by hand): NOW" in r["advice"] or "TT Adore (by hand): wait" in r["advice"]),
}

if __name__ == "__main__":
    with cf.ThreadPoolExecutor(5) as ex:
        res = list(ex.map(one, EXPECT))
    bad = []
    for r in res:
        ok = "error" not in r and EXPECT[r["name"]](r) and r["deaths"] == 0 and r["confirmBack"] and r["resets"] == 0
        if not ok:
            bad.append(r["name"])
        print(f"{'ok  ' if ok else 'FAIL'} {r['name']}: " + (r.get("error") or
              f"adores {did(r).count('resetFaith')}, tt +{r['tt']}, praises {r['praises']}, deaths {r['deaths']}, kittens {r['kittens']}, hint '{r['hint'][:70]}'"))
        if not ok and "error" not in r:
            print("     ", json.dumps(r)[:500])
    games = {r["name"]: r.get("fingerprint") for r in res if r["name"] in ("adviceOn", "adviceOff")}
    if len(set(games.values())) != 1:
        bad.append("advice changed the game")
    for r in res:
        if r["name"].startswith("advice") and "error" not in r:
            print(f"--- {r['name']} ({r['result']}):\n{r['advice']}")
    print("tap: " + ("PASS" if not bad else f"FAIL {bad}"))
    raise SystemExit(1 if bad else 0)
