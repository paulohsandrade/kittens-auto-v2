# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-30

## Next step (read ONLY this section when /next runs)
Goal: BACKLOG 10c.1: fazer a partida 2 chegar a 170 gatinhos (hoje para em 159).
Route: sonnet+quick
Read first: `docs/BACKLOG.md` 10c.1; `tools/harness/campaign.js` (HOUSING, DIAG, goal); `tools/model/model.js` avancar, compra pela fila (~L1155-1232).
Do: 1. descobrir por que os harbors (39/68, cabem) não são comprados; 2. ajustar só campaign.js; 3. runner: `python tools/harness/campaign.py --resets 2 --reset-kittens 130,170`; 4. conferir `--resets 6` (meta 130 = 3645,2 anos, TT 6).
Done when: a partida 2 chega a 170.
Do NOT: mudar momentos ou ordem das compras de Metaphysics (SCHEDULE); sondas no jogo; mais de 1 job pesado; usar o save do dono.
Ask me before: mudar valores ou regras do modelo; escolher o teto de TT.

## After that (ordem do BACKLOG)
- 10c.2: metas 130/170/220/320 como padrão.
- 10d: refazer TT x anos; levar ao dono o teto de TT.
- 11 preços por recurso; 12 empregos por preço; 13/14 conversões e Comércio (só se o 7 mostrar perda).
- 2 otimizador (adiado); 3 Metaphysics completa; 5 ticks lentos (só se virar gargalo); 4 segunda leva.

## Now
- 10b.2 feito: nas partidas 2+ a campanha vai à Lua e pesquisa Metaphysics (desiste após 800 anos). Só com 130 gatinhos.
- Medida (6 partidas): 3645,2 anos vs 3304,0 com `--no-buy`; TT 6; 0 falhas; 6 perks.
- Perks: engeneering, diplomacy, goldenRatio (2); divineProportion, chronomancy (4); astromancy (5). vitruvianFeline e renaissance não compradas. Queima 9.
- 10b.3 feito: compras certas na partida 2 e chronomancy na 4; desvios vêm da meta 130.
- 10c.1 parcial: moradia extra acima de 130 em `campaign.js`. Partida 2: 137 sem moradia extra (plano feito para 130); 159 com ela. Falta: wood 1,31e6 < 1,33e6; titanium 1,94e4 < 2,05e4. Armazenamento antes das casas piorou (138).
- Script do dono não mudou.
- `gate.py` não foi rodado.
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
