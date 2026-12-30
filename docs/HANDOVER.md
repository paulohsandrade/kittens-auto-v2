# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-30

## Next step (read ONLY this section when /next runs)
Goal: 10c.A — provar que uma ordem de compra própria leva a partida 2 a 170 gatinhos.
Route: sonnet+quick
Read first: `docs/BACKLOG.md` 10c.A; `tools/harness/campaign.js` (bonuses, HOUSING, goal); grep `tools/model/planner.js` for items/withRequirements; `tools/model/model.js` avancar, reset.js.
Do: 1) create `tools/harness/runplan.js` + `runplan.py` wrapper (inputs: carried bonuses, starting order, kitten goal, minutes, threads, seed); 2) keep order up to 130, search only after, any item with prerequisites, may move blocks; score = years to goal, else ceiling + penalty per missing kitten; 3) quick smoke run, then through runner: game 2, goal 170, 30 min.
Done when: game 2 reaches 170 within 1000 years (if below 165: stop, list limiting resource per house, check that mechanic in the model).
Do NOT: hand-append more items to HOUSING; port to C++; change perk SCHEDULE; run heavy jobs outside the runner.
Ask me before: adding dependencies; changing the kitten targets.

## After that (ordem do BACKLOG)
- 10c.B: busca também antes de 130 (ganho de 5% em 2 seeds, senão fica o A).
- 10c.C: `campaign.js` com uma ordem por partida (`--plans DIR`); HOUSING sai. Gerar partidas 1-4 para 130/170/220/320 (2-4 h no PC, pelo runner).
- 10c.D: comparar com a ordem fixa (mesma linha de chegada); decidir se 170/220/320 são firmes ou se a busca escolhe o tamanho dos resets.
- 10c.E: validar em partida de teste com saves descartáveis; 0 mortes; tempo até ~10% do modelo.
- 10c.F: embutir as ordens no userscript, escolher pelos bônus; `gate.py` passa; T(130) no máximo 3% pior.
- 10d: refazer TT x anos com 10a-10c; levar ao dono o teto de TT.
- 11 preços por recurso; 12 empregos por preço; 13/14 conversões e Comércio (só se o 7 mostrar perda).
- 2 otimizador (adiado; parte já em 10c); 3 Metaphysics completa; 5 ticks lentos (só se virar gargalo); 4 segunda leva.

## Now
- 10b.2 feito: nas partidas 2+ a campanha vai à Lua e pesquisa Metaphysics (desiste após 800 anos). Só com 130 gatinhos.
- Medida (6 partidas): 3645,2 anos vs 3304,0 com `--no-buy`; TT 6; 0 falhas; 6 perks.
- Perks: engeneering, diplomacy, goldenRatio (2); divineProportion, chronomancy (4); astromancy (5). vitruvianFeline e renaissance não compradas. Queima 9.
- 10b.3 feito: compras certas na partida 2 e chronomancy na 4; desvios vêm da meta 130.
- Diagnóstico (2026-12-30): `champion.plan` foi otimizado uma vez (0→130, sem bônus) e reusado por todas as partidas. Itens acrescentados à mão deram 152-162 de 170. Plano novo: 10c.A-F (uma ordem por partida).
- Harbors 39/68 (cabem) não são compradas, não explicado; entra no 10c.A.
- `gate.py` não foi rodado.
- Script do dono não mudou.
- Regra do TT (dono, 2026-12-30): TT vale mais que Metaphysics.
- ttx1 (TT x reset) INVÁLIDO: refazer em 10d.
- Achado aberto g00_y100: com `fullPlan` desligado, para em 62 gatinhos.
- Não provado no save real: ações novas, conversão, Moon, energia 3.8.0, promoção, Adore/Transcend, painel.

## Gotchas
- Trava `so_quick.py`: chat principal não lê nem roda runner; use `quick`.
- Jogo local 1.6.1.11, script 1.6.1.12: teste precisa setar `game.telemetry.version`.
- Teste que rebaixa prédios limpa `kgAuto.planner.hold` e `.seen`.
- `campaign.js` roda no runner por `tools/harness/campaign.py` (não há subcomando no `ka.py`).
- Partida nova no modelo não tem spBase/spFx/cicloLua: campaign.js cria; o modelo embutido do script pode ter a mesma falha (não verificado).

## Open questions
- Tolerância do TT: ver BACKLOG.
- 170/220/320 são firmes ou a busca pode escolher o tamanho dos resets? (decidir no 10c.D)
- OK para uma corrida de 2-4 h no PC no 10c.C?
