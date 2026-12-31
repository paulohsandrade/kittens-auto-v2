# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-30

## Next step (read ONLY this section when /next runs)
Goal: 10c.B — ver se buscar a ordem também antes dos 130 gatinhos reduz o tempo da partida 2.
Route: sonnet+quick
Read first: `docs/BACKLOG.md` 10c.B; `tools/harness/runplan.js` (evaluate, main); `tools/harness/campaign.js` play().
Do: 1) add a `--from-start` option to runplan.js (whole order searched, not only from 130; perks stay on SCHEDULE); 2) smoke 2 min; 3) runner, 1 job each, 30 min: without the option seed 2, with it seeds 1 and 2 (seed 1 without: 636.0 years).
Done when: with/without compared on 2 seeds; adopt only if gain >= 5% on both, else keep 10c.A.
Do NOT: change perk SCHEDULE or kitten targets; port to C++; run heavy jobs outside the runner.
Ask me before: adding dependencies.

## After that (ordem do BACKLOG)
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
- 10c.A feito: `runplan.js` (busca da ordem de uma partida, de 130 em diante). Partida 2: 170 gatinhos em 636 anos (30 min, 10 threads, ainda melhorava). Ordem em `docs/plans/runplan-g2-k170.plan`; só no modelo.
- `champion.plan` (otimizado sem bônus, 0→130) segue como começo de todas as partidas.
- Harbors 39/68 não compradas na ordem antiga: segue sem explicação.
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
