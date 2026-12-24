# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-24 (ferro e carvão resolvidos; T(130) = ano 679)

## Next step (read ONLY this section when /next runs)
Goal: **fazer o `gate.py` passar**: `fresh` dá 28,0 gatinhos no ano 50 e precisa >= 31 (BACKLOG item 1).
Route: sonnet+quick (planner se a 1ª correção falhar).
Read first: `tools/harness/gate.py` (grep `fresh`); `kittens-auto.js` (grep `planJobs`, `chooseGoal`, `HOUSE_CHAIN`); `docs/DECISIONS.md` (grep `fresh`).
Do:
1. Comparar, só leitura, 1 seed no ano 50 entre o que o script faz e o que trava o 29º gatinho em diante.
2. Corrigir o medido; `node tools/core/zeroprobe.js`.
3. `bash tools/runner/run.sh gateN "python tools/harness/gate.py"`; depois `bash tools/runner/run.sh k130n "python tools/harness/seeds.py --seeds 24 --years 800 --stop-when k130 --jobs 11"`.
Done when: gate passa (`fresh` >= 31), 0 mortes, 24/24 chegam a 130 e a média não piora (678,6).
Do NOT: mudar baselines; sondas que mutam o jogo; merge na `main` com o gate falhando; comprar Liberty, Autocracy, Republic, Liberalism ou Communism.
Ask me before: merge na `main`, mudar baselines, jogo real.

## After that
- Fase 4 (genoma) e Fase 5 (jogo real).

## Now
- `dev`: `kittens-auto.js` 0.18.0 (PR #16 aberto para `main`, sem merge: gate falha).
- T(130), 24 seeds, teto 800: 24/24, média 678,6 (649-782), 0 mortes, 0 erros. Script antigo: ~605,8.
- Velocidade: ~89 partidas/hora com 11 workers.
- `gate.py`: `fresh` 28,0 FAIL (conhecida), `late` 61,0 ok.
- Pior ciclo 0,97 ms (meta de média 0,15 estourada). Não testada no jogo real.
- Runner em `tools/runner/` (uso no CLAUDE.md).

## Gotchas
- Política pede confirmação; no núcleo Node ela falha em silêncio (GAME_KNOWLEDGE, "Pegadinhas da API").
- `loader.user.js` ainda baixa o script antigo.
- Até 31/12 o jogo dá +10 de felicidade (Eldermass): não compare com medições de outras datas.

## Open questions
- Nenhuma.
