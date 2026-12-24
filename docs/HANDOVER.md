# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-24 (rodada 1 da Fase 4 feita; faithShare 0,02)

## Next step (read ONLY this section when /next runs)
Goal: **Fase 4, rodada 2: baixar T(130) de ~663 para menos de 605,8** (BACKLOG item 1).
Route: sonnet+quick (planner só se a busca falhar 1 vez).
Read first: `docs/EXPERIMENTS.md` (resumo).
Do:
1. Rodar `ka.py tune --core` de novo sobre a nova base (testar também `shipW`=2); 1 job por vez.
2. Validar em seeds novas (não usar 101-124): `python tools/harness/validate.py --set nome=valor --first-seed 201`.
3. Se esgotar, `ka.py tune --t130 --hours N` (`cmaes`; só teste curto feito).
Done when: campeã melhor que a atual em seeds novas, fora do erro, 24/24 e 0 mortes.
Do NOT: aceitar ganho só nas seeds da busca; mudar baselines; sondas que mutam o jogo; merge na `main` com o gate falhando.
Ask me before: merge na `main`, mudar baselines, jogo real.

## After that
- Promover a campeã (ajuste do `gate`) e Fase 5 (jogo real).

## Now
- `dev`: `kittens-auto.js` 0.18.1 (`faithShare` 0,02), sem push/merge (PR #16 aberto, gate falha).
- T(130), seeds 101-124, ciclo 20: 663,5 (antes 684,2), 24/24, 0 mortes.
- `gate.py` não rodado na 0.18.1. Última rodada (0.18.0): `fresh` 28,0 FAIL (conhecida), `late` 61,0 ok.
- Velocidade: ~129 partidas/hora na busca.
- Pior ciclo 0,97 ms. Não testada no jogo real.
- Runner em `tools/runner/` (uso no CLAUDE.md).

## Gotchas
- Política pede confirmação; no núcleo Node ela falha em silêncio (GAME_KNOWLEDGE, "Pegadinhas da API").
- `loader.user.js` ainda baixa o script antigo.
- Até 31/12 o jogo dá +10 de felicidade (Eldermass): não compare com medições de outras datas.

## Open questions
- Nenhuma.
