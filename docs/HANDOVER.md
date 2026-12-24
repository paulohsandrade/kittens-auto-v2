# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-24 (platô de 103 destravado; T(130) medido)

## Next step (read ONLY this section when /next runs)
Goal: **baixar o T(130) atacando a demora de ferro e carvão** no final do jogo (BACKLOG item 1).
Route: sonnet+quick (planner só se a 1ª correção falhar).
Read first: `kittens-auto.js` (grep `fleetTarget`, `planSteel`, `planCrafts`, `coal`); `tools/harness/seeds.py` (grep `detail`).
Do:
1. Medir, só leitura, em 2 seeds: navios ao longo dos anos, ferro gasto em navios contra ferro pedido pelos Harbors, produção e uso de coal. Hipótese não medida: navios demais (~246) gastam o ferro (plates) dos Harbors.
2. Corrigir o gargalo medido; `node tools/core/zeroprobe.js`.
3. `bash tools/runner/run.sh k130x "python tools/harness/seeds.py --seeds 2 --years 800 --stop-when k130 --detail"`; depois 24 seeds e `python tools/harness/gate.py`.
Done when: 0 mortes, 24/24 chegam a 130 antes do ano 800 e a média cai abaixo de 772.
Do NOT: mudar baselines; sondas que mutam o jogo; merge na `main` com o gate falhando; comprar Liberty, Autocracy, Republic, Liberalism ou Communism.
Ask me before: merge na `main`, mudar baselines, jogo real.

## After that
- `gate.py` 100%: `fresh` 28,0 no ano 50 (precisa >= 31), falha aceita pelo dono (BACKLOG item 2).
- Fase 4 (genoma) e Fase 5 (jogo real).

## Now
- `dev`: `kittens-auto.js` com a 3d e a correção do platô (Cargo Ships, teto de science, concrete, coal). `main` intacta.
- T(130), 24 seeds, teto 800: 19/24 chegam, média 772,2 (754-796); 5 param em 128-129. 0 mortes, 0 erros, Concrete Huts 24/24. Script antigo: ~605,8.
- `gate.py`: `fresh` 28,0 FAIL (conhecida), `late` 61,0 ok.
- Pior ciclo 0,88 ms (meta de média 0,15 estourada). Não testada no jogo real.
- Runner em `tools/runner/` (uso no CLAUDE.md).

## Gotchas
- Política pede confirmação; no núcleo Node ela falha em silêncio (GAME_KNOWLEDGE, "Pegadinhas da API").
- `loader.user.js` ainda baixa o script antigo.
- Até 31/12 o jogo dá +10 de felicidade (Eldermass): não compare com medições de outras datas.

## Open questions
- Nenhuma.
