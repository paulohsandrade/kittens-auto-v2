# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-24 (velocidade pronta; próxima é a busca da Fase 4)

## Next step (read ONLY this section when /next runs)
Goal: **Fase 4: achar parâmetros que chegam a 130 antes do ano 678,6** (BACKLOG item 1).
Route: sonnet+quick (planner só se a busca falhar 1 vez).
Read first: `tools/harness/race.py`; `tools/harness/tune.py` (grep `SPACE`); `docs/plans/velocidade-fase4.md` (grep `Resultados`).
Do:
1. `bash tools/runner/run.sh race1 "python tools/harness/ka.py tune --core" 0` (triagem ciclo 40, final ciclo 20); esperar com `wait.sh race1 --max 20000` em segundo plano.
2. Conferir a vencedora em seeds novas contra a atual (ciclo 20, 0 mortes), com `seeds.py --set`/`--settings` e `--stop-when k130 --years 800`.
3. Se ganhar, propor ao dono; depois `ka.py tune --t130 --hours N` (`cmaes`, ainda não testado de ponta a ponta).
Done when: campeã melhor que a atual em seeds novas, fora do erro, 24/24 e 0 mortes.
Do NOT: aceitar ganho só nas seeds da busca; mudar baselines; sondas que mutam o jogo; merge na `main` com o gate falhando.
Ask me before: gravar a campeã no script, merge na `main`, mudar baselines, jogo real.

## After that
- Promover a campeã (ajuste do `gate`) e Fase 5 (jogo real).

## Now
- `dev`: `kittens-auto.js` 0.18.0 (PR #16 aberto para `main`, sem merge: gate falha).
- T(130), 24 seeds, teto 800: 24/24, média 678,6 (ciclo 20) / 676,1 (ciclo 40), 0 mortes.
- Velocidade: ~114 partidas/hora no teste misto (ciclos 40 e 20); antes ~89.
- `gate.py`: `fresh` 28,0 FAIL (conhecida), `late` 61,0 ok. Não rodado após o cache (saves idênticos em 5 seeds).
- Pior ciclo 0,97 ms (medido antes do cache). Não testada no jogo real.
- Runner em `tools/runner/` (uso no CLAUDE.md).

## Gotchas
- Política pede confirmação; no núcleo Node ela falha em silêncio (GAME_KNOWLEDGE, "Pegadinhas da API").
- `loader.user.js` ainda baixa o script antigo.
- Até 31/12 o jogo dá +10 de felicidade (Eldermass): não compare com medições de outras datas.

## Open questions
- Nenhuma.
