# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-24 (rodada 1 da Fase 4 feita; faithShare 0,02)

## Next step (read ONLY this section when /next runs)
Goal: **acelerar a busca e depois rodar a Rodada 2** (decisão do dono, 2026-12-24; C++/Rust/WASM descartado).
Route: sonnet+quick (planner só se falhar 1 vez).
Read first: `docs/PERF_PROFILE.md`.
Do, nesta ordem:
1. Corrigir o `tools/core/wake.js` para ler os preços da meta do v2 e validar `wake 200` em 4 variantes x 24 seeds.
2. Eliminar os ticks lentos por estoque baixo de madeira/minério no `tools/core/fastcore.js`.
3. Conectar os 4 parâmetros desligados (`growthW`, `cultureW`, `sideDelay`, `storageSlack`) e rodar a Rodada 2 de otimização.
Done when: (1) 0 mortes e mesma ordem das variantes do ciclo 20; (2) saves idênticos no `same_game.py`; (3) campeã melhor que a atual em seeds novas (não 101-124), 24/24, 0 mortes.
Do NOT: aceitar ganho só nas seeds da busca; mudar baselines; sondas que mutam o jogo; merge na `main` com o gate falhando.
Ask me before: merge na `main`, mudar baselines, jogo real.

## After that
- Meta da Rodada 2: T(130) de ~663 para menos de 605,8.
- Promover a campeã (ajuste do `gate`) e Fase 5 (jogo real).

## Now
- `dev`: `kittens-auto.js` 0.18.1 (`faithShare` 0,02), sem push/merge (PR #16 aberto, gate falha).
- T(130), seeds 101-124, ciclo 20: 663,5 (antes 684,2), 24/24, 0 mortes.
- `gate.py` não rodado na 0.18.1. Última rodada (0.18.0): `fresh` 28,0 FAIL (conhecida), `late` 61,0 ok.
- Velocidade: ~100-129 partidas/hora na busca; `wake 200` mediu 241 (ainda não implementado).
- Pior ciclo 0,97 ms. Não testada no jogo real.
- Runner em `tools/runner/` (uso no CLAUDE.md).

## Gotchas
- Política pede confirmação; no núcleo Node ela falha em silêncio (GAME_KNOWLEDGE, "Pegadinhas da API").
- `loader.user.js` ainda baixa o script antigo.
- Até 31/12 o jogo dá +10 de felicidade (Eldermass): não compare com medições de outras datas.

## Open questions
- Nenhuma.
