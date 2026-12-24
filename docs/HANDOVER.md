# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-23 by /finish

## Next step (read ONLY this section when /next runs)
Goal: BACKLOG 1, **Fase 2c**: caça e luxos (felicidade), líder, políticas e priests, para passar de 34 gatinhos.
Route: sonnet+quick
Read first: `docs/ARCHITECTURE.md` seções 3, 4, 5, 6 e 8; em `kittens-auto.js`, `chooseGoal`, `chooseUpgrade`, `workers`, `planJobs`; em `docs/GAME_KNOWLEDGE.md`, buscar `hunt`, `luxur`, `leader`, `policy`, `priest`, "Pegadinhas da API".
Do:
1. É grande: antes de codar, dividir no BACKLOG em 2–4 subitens e fazer só o primeiro (sugestão: caça e luxos).
2. `node tools/core/zeroprobe.js` e o teste rápido do CLAUDE.md.
3. 20 seeds pelo runner: `python tools/harness/seeds.py --seeds 20 --years 50`; `python tools/harness/gate.py` ao fechar a Fase 2c.
Done when: 0 mortes, `errors` vazio, zeroprobe OK, ≤ 0,15 ms por ciclo (1 jogo sozinho), média > 34 gatinhos no ano 50; fim da Fase 2c: `gate.py` passa.
Do NOT: afrouxar a segurança da comida; pôr regra de segurança no genoma; chamar `updateCaches`; começar a Fase 3; rodar várias seeds direto no chat.
Ask me before: mudar a arquitetura ou acrescentar parâmetros.

## After that
- BACKLOG 2 (Fase 3) a 4: ARCHITECTURE, seção 8.
- **Descontar o bônus dos compendiums no teto de science** quando ele for usado (ARCHITECTURE, "Armazéns").

## Now
- Fase 2b pronta em `kittens-auto.js` (0.3.0): 20 seeds até o ano 50, 0 mortes, 34 gatinhos em todas, ~0,1 ms por ciclo. `gate.py` não rodado; não testada no jogo real.
- Todas param em 34 com felicidade ~0,52 (provável falta de luxos).
- Metas: casa (com armazém), mine, workshop, library, ou melhoria com nota por T(130) ≥ `minGain`.
- Runner em `tools/runner/` (uso no CLAUDE.md); só aceita `python tools/harness/*.py`.
- Testes: `tools/core/zeroprobe.js`; `tools/harness/seeds.py` (várias seeds, pelo runner).

## Gotchas
- Política pede confirmação; no núcleo Node ela falha em silêncio (GAME_KNOWLEDGE, "Pegadinhas da API").
- `loader.user.js` ainda baixa o script antigo.
- Até 31/12 o jogo dá +10 de felicidade (Eldermass): não compare com medições de outras datas.

## Open questions
- <none>
