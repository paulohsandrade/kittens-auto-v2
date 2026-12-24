# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-23 by /finish

## Next step (read ONLY this section when /next runs)
Goal: BACKLOG 1, **Fase 2c-4**: priests e upgrades de religião, fechando a Fase 2c com o `gate.py`.
Route: sonnet+quick
Read first: em `kittens-auto.js`, `planejar`, `planJobs`, `chooseUpgrade`, `planCulture`; em `docs/ARCHITECTURE.md`, grep `faithShare`; em `docs/GAME_KNOWLEDGE.md`, grep `priest`, `faith`, `temple`.
Do:
1. Priests com `faithShare` (já no genoma) e upgrades de religião pela nota.
2. `node tools/core/zeroprobe.js`, o teste rápido do CLAUDE.md; 20 seeds (`python tools/harness/seeds.py --seeds 20 --years 50`) e `python tools/harness/gate.py`, ambos pelo runner.
Done when: `gate.py` passa com 0 mortes, `errors` vazio, zeroprobe OK.
Do NOT: comprar Liberty, Autocracy, Republic, Liberalism ou Communism; afrouxar a segurança da comida; chamar `updateCaches`; rodar várias seeds direto no chat.
Ask me before: mudar a arquitetura ou acrescentar parâmetros.

## After that
- BACKLOG 2 (Fase 3).
- **Descontar o bônus dos compendiums no teto de science** quando ele for usado (ARCHITECTURE, "Armazéns").
- Acrescentar `leaderTraits` à tabela do genoma em ARCHITECTURE.

## Now
- `kittens-auto.js` 0.6.0: compra Tradition (Writing, anfiteatro, pergaminho com caça em lote). 20 seeds até o ano 50: média 33,5 (33–34; antes 36,0 sem a política), 0 mortes, 0 erros. Monarchy não é comprada. `gate.py` não rodado; não testada no jogo real.
- O portão da comida ignora os luxos (de propósito; mudar a regra de segurança: só com o dono).
- Runner em `tools/runner/` (uso no CLAUDE.md); só aceita `python tools/harness/*.py`.
- Testes: `tools/core/zeroprobe.js`; `tools/harness/seeds.py` (várias seeds, pelo runner).
- O ramo local `wip/politicas` já foi aplicado e não é mais necessário.

## Gotchas
- Política pede confirmação; no núcleo Node ela falha em silêncio (GAME_KNOWLEDGE, "Pegadinhas da API").
- `loader.user.js` ainda baixa o script antigo.
- Até 31/12 o jogo dá +10 de felicidade (Eldermass): não compare com medições de outras datas.

## Open questions
- <none>
