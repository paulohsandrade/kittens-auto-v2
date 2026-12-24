# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-24 (perfil de velocidade feito; próximo é o wake 200)

## Next step (read ONLY this section when /next runs)
Goal: fazer o `wake 200` funcionar com o v2 e validá-lo para a triagem (BACKLOG item 1).
Route: sonnet+quick (planner só se falhar 1 vez).
Read first: `docs/PERF_PROFILE.md`, `tools/core/wake.js`; grep "4 variantes" em `docs/EXPERIMENTS.md`; `tools/harness/speedprof_hook.js` (como o teste passou os preços).
Do:
1. Corrigir o `tools/core/wake.js` para ler os preços da meta do v2 (o script não muda).
2. Rodar as 4 variantes x 24 seeds com `wake 200` e comparar a ordem com a do ciclo 20, pelo runner, 1 job por vez.
Done when: 0 mortes e mesma ordem das variantes do ciclo 20.
Do NOT: usar wake 1000 (reprovado); usar wake como resultado final (a final é ciclo 20); sondas que mutam o jogo; merge na `main` com o gate falhando.
Ask me before: merge na `main`, mudar baselines, jogo real.

## After that
- BACKLOG 2: ticks lentos por estoque baixo (saves idênticos no `same_game.py`).
- BACKLOG 3: 4 parâmetros desligados + Rodada 2 (T(130) de ~663 para menos de 605,8).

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
