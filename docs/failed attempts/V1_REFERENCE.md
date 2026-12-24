# v1 explained, part 1: how `kittens-auto.js` works

Written 2026-12-24 for an AI engineer with no prior context. "v1" = `kittens-auto.js` 0.10.10 on `dev`.
Part 2 (simulation, evolution, pitfalls): [V1_REFERENCE_SIM.md](V1_REFERENCE_SIM.md).
Line numbers (`l.`) are from that date. If this file and the code disagree, the code wins.

## Summary
- A Tampermonkey userscript that plays Kittens Game alone. Objective: minimise **T(130)**, the game year in which the
  village reaches 130 kittens, with **0 deaths**. No resets are used for this (`resetMode: 'none'`).
- Every 4 s of game time (20 ticks) it runs one `cycle()`: model food → pick **one target purchase** → reserve its
  resources → move workers to its bottleneck → craft/trade/hunt for it → buy it when affordable → spend leftovers.
- The core is a **greedy one-step planner**: each candidate gets `score = (eta + 5) / weight`, lower wins, adjusted by an
  estimate of how many years the purchase takes off T(130) and by about 35 machine-learned weights.
- No search, no sequence lookahead, no learned model. All knowledge is formulas, fixed lists and weights.
- It takes about 600 years to reach 130. The owner's casual manual game took 325-430, so the gap is large.

## 1. Game facts you need
| Fact | Value |
|---|---|
| Time | 5 ticks/s; 1 day = 10 ticks = 2 s; year = 400 days = 4000 ticks = 800 s; 4 seasons of 100 days |
| Food | each kitten eats 0.85 catnip/tick; season multiplies **field** output: spring 1.5, summer 1, autumn 1, winter 0.25 |
| Kittens | arrive while housing has room and food allows; hut +2, log house +1, mansion +1. Starvation kills |
| Caps | most resources have a storage cap. A price above the cap can never be paid until storage grows |
| Crafts | beam, slab, plate, steel, ship... converted from raw resources, boosted by a craft ratio, mostly uncapped |
| Prices | each extra copy of a building costs a fixed ratio more, so costs grow exponentially |
| Titanium | mostly from zebra trades (needs ships, gold, slabs and catpower). A main mid-game bottleneck |

## 2. Shell and lifecycle
- `loader.user.js` is what Tampermonkey installs. It downloads `kittens-auto.js` from GitHub `main` (contents API, then
  raw.githubusercontent as fallback) and injects it as a `<script>`. So merging to `main` *is* the release.
- `kittens-auto.js` is one IIFE of about 3200 lines, guarded by `window.__kgAutoLoaded`. It polls for `gamePage`, builds
  the panel and starts a timer. `window.KGA_MANUAL` disables that timer so a harness can call `cycle()` itself.
- Settings `S` = `DEFAULTS` deep-merged with localStorage `kgAuto.settings.v2`. `enabled` is `false` by default.
- `state` (targets, reserves, smoothed job weights, caches, ledger) lives **only in memory**. A page reload, or a
  resumed test game, starts with an empty `state`.
- Throttles use game time (`game.ticks`), not the wall clock, so behaviour is the same at any simulation speed.
- Debug surface: `window.kgAuto` = `cycle`, `state`, `settings`, `logLines`, `catnipModel`, `planHousing`, `dbg.*`.

### One cycle (l.2943)
```
clear price memo → catnipModel → planHousing (every 15 s or after a purchase)
→ chooseTarget → set reserves → waste/idle meters
→ observe → gather → rebalanceJobs → switchConsumers (every 10 s) → refine catnip
→ executeTarget(target) → craft for other goals with spare inputs → bootstrap fields
→ craft → research → upgrades → policies → explore → trade → reset → surplus → hunt → praise → leader
→ if anything changed: replan next cycle, re-render
```
Each module is switchable and wrapped in try/catch by `step()`, so one failure does not stop the others.

Purchases go through the game's **own UI controllers** (`resolveClass`, l.258), so all game rules apply. Success is
judged by the building count or `researched` changing. `record()` logs spending per category in `state.spent`.

## 3. Primitives

**Affordability.** `state.reserve[res]` is the **maximum** (not the sum) of the prices of the target and every
reachable goal candidate, plus 1000 catpower for explorers while races are undiscovered and about 2 min of
fur/ivory upkeep. `spendable = value − reserve`. If a resource is ≥95% full (`capTrigger`) and its reserve is above the
cap, half the stock becomes spendable. The target ignores reserves (`canAfford`); every leftover module obeys them
(`canAffordSurplus`).

**ETA** (`secondsFor`, `etaFor`, l.288-361). Per resource: missing / income; across resources: the maximum, since they
accumulate in parallel. Crafted goods are expanded into raw inputs to depth 3. Income also includes expected
zebra titanium, hunting furs/ivory, and catnip-to-wood refining. Infinite if there is no income or the price is above the cap.

**Storage block** (`storageBlock`, l.374). Names the first resource whose price exceeds its cap. Compendiums count as
extra science cap.

**Upkeep guard** (`upkeepTooHigh`). Refuses a building that would consume more than half of a resource's income.

## 4. Food (l.454-615)
The hard constraint: deaths disqualify a version.
1. `catnipModel()` splits catnip into field output × season, farmer output, other income and demand.
2. `farmersNeeded()` returns the fewest farmers that keep income at least 2% above consumption, computed for **full
   housing**, not current kittens, and pre-stocks for winter when winter alone would need too many farmers.
3. `foodShortfall()` is a steady-state yearly test: at the maximum farmer share (50%), is the year positive, and does the
   winter deficit fit inside 95% of the catnip cap?
4. `fcSafe(m, extraKittens)` applies that test before housing. If it fails, `bestFoodBuilding()` supplies the target: the
   field, aqueduct, pasture or barn that cuts the shortfall most per second of ETA.
5. Emergency mode: income negative and stock <20% → up to 80% farmers until stock is >40%.

**Bootstrap** (`isBootstrap`, l.617) covers the opening, until there is a hut and wood income matches refining.
Food checks are skipped, catnip is gathered by hand, fields are bought if they pay back within 120 s, and catnip above a
winter reserve is refined into wood.

**Open bug B1:** about 6 kittens starve in year 0 of every fresh game. Suspected, not proven: the `boot ||` branch
lets huts be bought without `fcSafe` (near l.2123/2135).

## 5. Worker-second economy (l.739-1015)
To compare "a mine" with "a hut", everything is converted into **seconds of one worker's labour**.
- `costWS(prices)` = Σ price ÷ output of one worker in the matching job, including bonuses and happiness; crafts expanded.
- Resources no job produces are priced as income-seconds × `max(1, 0.2 × kittens)` (`nonJobShare`), because a second of
  such income belongs to the whole village.
- `valueWS(building)` = worker-seconds saved per second by its production, weighted by `usefulness` (relative to the
  current bottleneck, floor 0.4, 0.05 if that resource is already full), minus what it consumes.
- Investment payback = (cost + needed storage cost) ÷ value; must be ≤14400 s.
- `housingPayback` = cost per kitten ÷ (kitten's output − farmer time needed to feed it).

`economyOptions()` ranks housing and investments together by payback × `pwMult`. The first reachable one fills the single
**economy slot**. `planHousing()` separately simulates the cheapest housing mix up to 130.

## 6. Storage chain (`storageFor`, l.1046)
When a goal is storage-blocked, v1 greedily assembles the cheapest mix that lifts the cap: storage buildings,
crafts that raise caps, booster buildings, Basilica. It returns only the **first unit** of the mix as the
step to take now, and that step inherits the goal's tier and weight.
Budget = 40000 s (`storageMaxSec`) × kittens for techs and chains; only 6% of it (`storageOtherShare`) for other goals.
Over budget means the goal is skipped. Tests suggest this budget is too generous (part 2).

## 7. Choosing the target (`chooseTarget`, l.2096-2300)
Candidates are generated in this order. Tier sorts before score; tier 1 is urgent, tier 2 normal, tier 3 support.

| # | Source | Tier / weight |
|---|---|---|
| 1 | Food building | tier 1, weight 50 if urgent; else tier 2, weight 3 |
| 2 | Economy slot: house or investment | tier 2, weight 8 (`housingWeight`); swapped for a food building if food is unsafe |
| 3 | First factory | tier 1 |
| 4 | Next unresearched tech in `techPath` | tier 2, weight 3 |
| 5 | Next step of the best milestone chain (then skipped by slots 4 and 7) | set by chain |
| 6 | Huts to save up for around the first factory (`ffSaveHuts`) | tier 1 |
| 7 | Best workshop upgrade | tier 2 |
| 8 | Next policy; next religion upgrade | tier 2, weight 3; weight 2 |
| 9 | Ship: first one to meet zebras, later when worth it | tier 2 |

Then a repair-and-rank pass:
1. No income for a needed resource → `resolveSource` finds a producer or forces a job.
2. Storage-blocked → replaced by its storage step (section 6).
3. From 40 kittens: `T130.rescore` (section 8).
4. Tier 2 scores × `pwMult` (section 9).
5. Sort by tier, then score. The first is the target.
6. `investCandidate` may jump ahead: if the goal is ≥900 s away and an investment shortens the total wait, buy it first.

The other reachable tier 1-2 candidates become `goalCands`: they keep reserves and get minor job support.

## 8. T(130) valuation (`T130`, l.1532)
The most effective idea in v1, active from 40 kittens (`valueMode: 't130'`).
- **Estimate:** `T0` = seconds to 130 from a snapshot of current rates. Remaining housing is bought greedily; time = the
  larger of (pooled job work ÷ non-farmer kittens) and (missing ÷ rate) for non-job resources. Titanium via zebra
  trades is solved iteratively. Prices above the cap are penalised ×1.5.
- **What-if:** for candidate `c`, temporarily apply its effects **to the live game object**, recompute `T`, add its
  cost, then undo. `ΔT(c) = T0 − T`; positive means 130 arrives sooner. Cached for 20 game days.
- **Rescore:** `score × 2^(−4·rel)` with `rel = clamp(ΔT / 10 years, −1, 1)`: at most 16× either way.

**Milestone chains** (l.1914-2060). Some goals only pay off after several prerequisites (for example, a policy or concrete
huts that need a line of techs). v1 derives the prerequisite chain from the game's unlock data, computes one ΔT
for the entire chain minus storage time, and pursues it if ΔT ≥ 0 (`chainSlackYears`). Only the next step
enters the ranking, with ΔT divided by the steps left (`chainSplitDT`).

**Limits:** the snapshot ignores future income growth, and `TARGET = 130` is hardcoded despite
`goal.targetKittens`. **Open bug B2:** the refresh inside the what-if (~l.1670) updates caps before upgrade effects, so a
wrong `maxValue` can leak out of the evaluation.

## 9. Learned weights (`pwMult`, l.944)
`multiplier = 2^(−Σ weights)`, so a **positive weight favours** a candidate. The sum has:
- its kind: `kind_tech` 2.3, `kind_storage` 1.48, `kind_policy` 1.47, `kind_craft` −1.09...
- its building name: `logHouse` 2.73, `pasture` 2.69, `mine` 2.53, `temple` −2.85, `observatory` −2.35, `smelter` −2.29...
- features: ETA (`feat_eta` −2.03: distant goals are penalised beyond the base score), part of a chain, needs science,
  needs crafted goods.

These are CMA-ES output (part 2), not hand-made, and individual values should not be read as game knowledge. They apply
only in tier 2. Economy options receive them twice: inside the slot ranking and again as a candidate.

## 10. Jobs (`rebalanceJobs`, l.2327-2580)
1. Farmers first (section 4).
2. Base weights: woodcutter 2, miner 1, scholar 1, hunter/priest/geologist 0.5.
3. The job behind the target's bottleneck gets +6 (`demandBoost`); jobs for other goals get +1 (`sideBoost`).
4. Scholars get ≥30% while a path tech waits; hunters for luxuries are limited to 12%.
5. Weights are smoothed (EMA 0.8 old / 0.2 new) and rounded by largest remainder.
6. Anti-flapping: at most 2 moves per 10 s (5 toward farming), a kitten keeps a job ≥100 s, and a dead band of
   max(2 kittens, 10%).

## 11. Executors
- `craftFor` / `executeTarget`: craft what the target needs, then buy it.
- `craft`: near-cap resources become crafts so income is not lost.
- `research`, `upgrades`, `policies`, `surplus`: buy whatever unreserved resources allow.
- `switchConsumers`: runs smelters and similar only if their product is wanted, within 50% of wood/mineral income.
- `explore` (1000 catpower to find races), `trade` (zebras first), `hunt` at 95% catpower, `praise` at 95% faith
  unless faith is being saved, `leaderRoutine` (a "wise" leader after Civil Service).
- `resetModule`: complete reset routine, off by default.

**Fixed orders.** Techs (`techPath`): calendar, agriculture, mining, animal husbandry, construction, archery, math, civil
service, engineering, currency, writing, philosophy, theology, steel, astronomy, navigation, architecture, archeology,
physics, acoustics, electricity, chemistry, industrialization, mechanization, metallurgy, biology, combustion,
electronics, robotics, rocketry, satellites, orbital engineering, nuclear fission, ecology. Policies and religion
have similar lists in `DEFAULTS`.

## 12. Feature flags
New behaviour ships behind a flag that is OFF until proven.
- **ON:** `chainPlanner`, `chainSplitDT`, `firstFactory`, `ffSaveHuts`, `storageBoosters`, `storageBasilica`, `storageChain`,
  `feedFromSurplus`, `potentialSources`, `craftTowardGoals`, `compendiumCapCredit`.
- **OFF (no gain, or unproven):** `planJobs`, `cultureGoalDT`, `openingWoodFirst`, `constructionEarly`, `openingFoodCap`,
  `fullValue`, `shipInvest`, `goldValue`, `priceCache`.

## 13. Structural weaknesses
These are the author's inferences from reading the code and results, not measured facts.
1. **One greedy target.** Order effects ("A, then B, makes C cheap") exist only where a chain was hand-coded.
2. **ETAs assume each goal gets the full income**, and reserves are a maximum, so goals sharing a resource look
   closer than they are.
3. **Three value systems overlap:** payback, ETA/weight and ΔT. They disagree, and learned weights then paper over the gaps.
4. **Static T(130).** It undervalues compounding investments, which matter most early, where it is also switched off.
5. **Fixed tech, policy and religion orders** encode one author's guess.
6. **Fragility.** Changing only the cycle interval changes T(130), which suggests many near-tie decisions.
7. **What-ifs mutate the live game.** Slow (`chooseTarget` is about 76-78% of script time) and a source of leaks like B2.
