# v1 explained, part 2: simulation and evolution

Written 2026-12-24. Part 1 (how the script works): [V1_REFERENCE.md](V1_REFERENCE.md). Raw evidence:
[EXPERIMENTS.md](EXPERIMENTS.md); binding user decisions: [DECISIONS.md](DECISIONS.md).

## Summary
- **Simulation:** three engines, all running the *real* game source and the *unmodified* script. Real Chrome is the judge;
  a plain-Node "core" is the fast laboratory and matched its average T(130) (606 vs 609, each ±10-15); a "jump" simulator is
  older and now superseded.
- **Evolution:** a human/AI hypothesis loop plus three automatic optimisers used in turn: a mutation tuner, CMA-ES over
  the weights, and seed racing between variants.
- **Biggest wins** came from better *valuation ideas*, not parameter tuning. Tuning gained about 15 real years; the
  valuation changes are each worth 180-190.
- **Main lesson:** one game's T(130) varies by 40-50 years (sd) from the seed alone. Small samples mislead.

# A. Simulation

## A1. Common design
- Game source: `../nuclear-unicorn/kittensgame`, never reimplemented by hand. Script: `kittens-auto.js` as shipped.
- The harness sets `KGA_MANUAL`, enables the script, and loops: 20 × `game.tick()`, then one `kgAuto.cycle()`.
- `Math.random` is replaced by a seeded generator (mulberry32), so an engine is reproducible for a given seed.
- Main metric: `state.msYears.k130`. Deaths: `game.deadKittens`.
- Everything enters through `python tools/harness/ka.py <sub>`: `status gate bench long probe ledger run fixture profile
  speed simcheck simdiff coregen coretest tune`.

## A2. The engines
| | Real runner | Jump sim (`--sim`) | Node core (`--core`) |
|---|---|---|---|
| Where | `tools/harness/kg.py` | `tools/harness/sim/jump.js` | `tools/core/` |
| How | Playwright + headless Chrome | real runner, but time leaps | real game code in plain Node |
| Speed per game | ~1400-1900 ticks/s | ~10× the real runner | ~3200 (late) to 8000 (fresh) ticks/s |
| Role | final judge | superseded | screening and tuning |

**Real runner.** Game files are served from disk at a fake localhost address and all other network traffic is aborted.
Rendering, saving, server calls and the game's own timers are disabled. It can load or save games, stop at a kitten
count, override settings, and `--eval` an expression at the end.

**Jump sim.** Finds how many ticks N can be skipped before something changes (season end, festival end, next kitten,
catnip reaching zero), then runs one update scaled by N. Falls back to real ticks if food could run out. Per-year state is
within 1-2%, but it **overstated effect sizes about 2×**.

**Node core.** `loadgame.js` loads the game with stand-ins for DOM, jQuery, React and dojo. `integrate.js` advances n
ticks with a flat per-tick kernel giving the same result as n real ticks, skipping cache refreshes when a state
signature is unchanged. `fastcore.js` (`--fast-core`) adds in-memory speed patches. One process = one game; 11 run in
parallel. Without the script the engine alone does ~300k ticks/s, so **the script is the bottleneck, not the game**.

## A3. Why the core is trusted: the fidelity ladder
`ka.py coretest`. Each level must pass before the next one counts.

| Level | Compares | Result |
|---|---|---|
| L0 | static game data | 5649/5649 |
| L1 | prices, effects, caps (≤1e-9) | 116883/116883 |
| L2 | production | 24/24 and 11/11 |
| L3 | kittens, jobs | 13/13 |
| L4 | calendar, random events | 300 seeds, pass |
| L5 | script decisions, recorded and replayed | 2000/2000 identical |
| L6 | full games | T(130) 605.8 (24 seeds) vs 608.7 real (12 seeds) |

L6 also checks that the core reproduces **A/B effects**, not just averages:

| Change | Real, years | Core, years |
|---|---|---|
| `firstFactory=false` | +79.9 | +79.8 |
| `nonJobShare=0` | +90.6 | +67.6 |
| `valueMode='eta'` | +191.3 | +183.5 |
| `economyMode='legacy'` | +187.5 | +182.6 |
| `storageBoosters=false` | −32.1 | −37.7 |

Caveats: L6 failed first. The `chainPlanner` pair was replaced after that result was seen (user approved), because its
real effect was indistinguishable from noise (−8.1, se 18.2). The `eta` and `legacy` games were mostly cut off at year
800, so those effects are lower bounds.

## A4. Supporting pieces
- **Fixtures:** saved games at years 50/100/200/300 per seed, under `saves/local/fix/`, keyed by a hash of the script and
  harness. They let a test start late. A resumed game is *not* the same as an uninterrupted one: the random stream
  restarts and the script's memory is empty.
- **PC runner:** heavy jobs go through a queue watched by a Windows process, one heavy job at a time. Commands and the
  rule on who may launch them are in `CLAUDE.md` and [TOOLS.md](TOOLS.md).
- **Diagnosis:** `probe` (state at a point), `ledger` (where resources went), `diverge.py` (first tick at which two
  engines differ), `perfsplit.py` and `cmp.py` (speed and save equality).
- **Gate** (`gate.py`), required before release: fresh games to year 50 (seeds 1-4) and +50 years from a year-200 save
  (seeds 1-2). Needs no errors, 0 deaths, average kittens ≥ baseline − 1.5 (32.5 fresh, 62.5 late), no stall.

# B. Evolution

## B1. The manual loop
1. **Hypothesis**, from a probe, a ledger, or how the owner plays by hand.
2. **Implement behind a flag**, default OFF.
3. **Benchmark** against the current version on the same seeds.
4. **Record** one entry in EXPERIMENTS, including failures.
5. **Decide.** Policy choices are the owner's and go in DECISIONS, which is binding.
6. **Release:** default ON, bump `VERSION`, pass the gate, PR `dev` → `main`. Players' loaders pick it up from `main`.

The metric changed on 2026-12-10 from "kittens at year marks" to T(130). Settings chosen before then were optimised for
a different goal, and kittens at year 100 or 200 do not predict T(130).

## B2. Version history
| Version | Main change |
|---|---|
| 0.4-0.8 | food model, reserves, payback economy |
| 0.9.x | zebra titanium, faster start, 20-tick cycle, storage budget, non-job pricing, minimum job stay |
| 0.10.0 | T(130) valuation |
| 0.10.1 | milestone chain planner |
| 0.10.5-0.10.8 | first-factory rules, storage work, wise leader |
| 0.10.9 | learned-weight mechanism, all weights 0 |
| 0.10.10 | CMA-ES weights (current `main`) |

## B3. Optimiser 1: mutation tuner (`tune.py`, 12-04)
Hill climbing over declared settings. Try each setting ×0.5 and ×2, then mutate the best five together ×0.8/×1.25,
widening when stuck. Candidates climb stages (year 50 → 200 → 400) and drop out if clearly worse; any death
disqualifies. New bests are rechecked on unseen seeds. About 45 variants per hour.
**Retired:** it scored average kittens + techs, the wrong metric.

## B4. Optimiser 2: CMA-ES on the weights (`cmaes.py`, 12-14/15)
- **Genome:** all `pw` weights (part 1, section 9), start 0, bounds ±3, sigma 0.5, diagonal covariance.
- **Generation:** 12 candidates × 3 seeds rotating among 1-6, played from the year-300 fixture on the jump sim.
- **Fitness:** mean year of 130; 750 if never reached, 800 if anyone died.
- **Validation:** the distribution mean against the baseline on unseen seeds 11-14.
- **Result:** 88 generations, 3182 games. Unseen seeds −32.8 y (±10.7) in the sim, but **−14.6 y in the real runner**
  (585.3 → 570.7). A second night gave nothing more.
- **Lesson:** the optimiser exploited simulator error. Since it trained only from year 300, the weights say little
  about the opening.

## B5. Optimiser 3: seed racing (`race.py`, current)
Successive halving over whole variants, playing complete fresh games on the Node core:
27 variants × 4 seeds → best 9 × 12 → best 3 × 36. This costs 252-276 games instead of 972. The current version always
stays in, comparisons are **paired by seed**, deaths disqualify, and games end at year 800.

Result against current (607.0 y, 36 seeds):

| Variant | Difference, years | se |
|---|---|---|
| `storageMaxSec=20000` | −42.1 | 7.4 |
| `storageOtherShare=0.03` | −34.2 | 6.9 |
| `t130MinKittens=20` | −16.4 | 10.0 |

**Not adopted.** Core only, best-of-26 selection inflates the winners, and the gains cannot be added together (the
first two change the same budget). The next step is a real-runner check of the first.

## B6. Optimising the optimiser
More games per hour means more evidence. Throughput went from 78 to 159 games/h (11 workers plus code
speedups); racing gives about 3.5× more information per game. Rule for any speed change: **identical saves and L5
2000/2000, or revert**. An attempt to run the script only "when something changed" (`--wake`) shifted T(130) by 22-36
years and stays off.

## B7. What worked and what did not
| Outcome | Items |
|---|---|
| Large, confirmed in real and core | payback economy, T(130) valuation, `nonJobShare`, first factory |
| Modest, real | learned weights (−14.6 y) |
| Unproven | chain planner (584 vs 604 once, later noise); wise leader (−20 y, sim only) |
| Suspect | `storageBoosters=true`: turning it off gained 32 y in the real runner (se 14.9), but only 7 y in the race |
| No gain | plan-driven jobs (+21 y worse), culture goals (+24 y worse), opening flags, full value, ship investing, gold value |

# C. Working rules and traps
1. **Noise:** sd is 40-50 y per game. With 4 seeds the mean has se ≈ 20-25 y. Use paired seeds and ≥12 before believing
   a 20-year gain.
2. **Date effect:** 15-31 December the game gives a free gift worth +10 happiness. Results in that window cannot
   be compared with others. It reads the computer's date; the fix is pending.
3. **Old "0 deaths" claims are unreliable.** Until 2026-12-23 the counter read a field that does not exist.
4. **The gate currently fails** on year-0 deaths (24 = 6 × 4 seeds; bug B1), so nothing may be released.
5. **Compare engines by averages**, never game by game: their random streams differ.
6. **Selection bias:** retest any tournament winner on new seeds and in the real runner.
7. **Censoring:** games cut off at year 800 understate how bad a variant is.
8. **Cycle interval is a hidden variable.** Racing defaults to 100 ticks, the shipped script uses 20. Moving to 100 gave
   −12 y in the core and +18 y in real.
   It also hides bug B1: about 6 early deaths per game at 20 ticks, 0 at 100.

# D. Where it stands and what follows
T(130) from zero is about 606-609 y (inside the December window). Queue: fix B1 → real check of `storageMaxSec=20000` →
fix the date effect → fix B2 → more racing. Live state: [HANDOVER.md](HANDOVER.md), [BACKLOG.md](BACKLOG.md).

Inference, not measurement: tuning has yielded tens of years while a casual human is about 200 or more ahead, so
the gap is probably structural (sequencing, compounding, openings) rather than parametric. What seems most worth
keeping for any future design is the test method: real game code, the fidelity ladder, paired seeds, racing, and a
final check in the real runner.
