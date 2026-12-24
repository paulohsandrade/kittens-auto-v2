# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-24 (wake 200 reprovado; próximo são os ticks lentos)

## Next step (read ONLY this section when /next runs)
Goal: menos ticks lentos por estoque baixo de madeira/minério, para a busca rodar mais rápido (BACKLOG item 1).
Route: sonnet+quick (planner se falhar 1 vez).
Read first: `docs/PERF_PROFILE.md` seções 1 e 3; `tools/core/integrate.js` (grep `slow`, `K.bad`); `tools/harness/speedprof_why.js`.
Do:
1. Medir os motivos dos ticks lentos: `python tools/harness/speedprof.py why`, pelo runner.
2. Tratar o estoque quase zerado no trecho rápido, com as mesmas contas do jogo.
3. `python tools/harness/same_game.py` (antes x depois) e medir o tempo, pelo runner.
Done when: saves idênticos no `same_game.py` e menos tempo por partida.
Do NOT: aceitar qualquer diferença nos saves; usar `wake` na busca (reprovado; triagem é ciclo 40, final ciclo 20); sondas que mutam o jogo; merge na `main` com o gate falhando.
Ask me before: merge na `main`, mudar baselines, jogo real.

## After that
- BACKLOG 2: 4 parâmetros desligados + Rodada 2 (T(130) de ~663 para menos de 605,8). Testar em seeds novas `storageShare`=0,7 + `minGain`=1,5 (-7,3 +-3,8 anos, seeds 1-24).
- BACKLOG 3: régua `fresh` do gate e merge.

## Now
- `dev`: `kittens-auto.js` 0.18.1, no PR #16 (aberto; gate `fresh` falha, sem merge).
- T(130), seeds 101-124, ciclo 20: 663,5 (antes 684,2), 24/24, 0 mortes.
- `gate.py` não rodado na 0.18.1. Última rodada (0.18.0): `fresh` 28,0 FAIL (conhecida), `late` 61,0 ok.
- Velocidade: ~100-129 partidas/hora na busca. `wake 200` é mais rápido, mas ordena errado (EXPERIMENTS).
- Pior ciclo 0,97 ms. Não testada no jogo real.
- Runner em `tools/runner/` (uso no CLAUDE.md).

## Gotchas
- Política pede confirmação; no núcleo Node ela falha em silêncio (GAME_KNOWLEDGE, "Pegadinhas da API").
- `loader.user.js` ainda baixa o script antigo.
- Até 31/12 o jogo dá +10 de felicidade (Eldermass): não compare com medições de outras datas.

## Open questions
- Nenhuma.
