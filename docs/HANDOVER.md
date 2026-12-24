# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-23 by /finish

## Next step (read ONLY this section when /next runs)
Goal: BACKLOG 1, **Fase 3b-2**: primeiros templos (cultura) e revisão do gasto de religião.
Route: sonnet+quick
Read first: em `docs/ARCHITECTURE.md` o trecho de religião/líder/festivais; em `docs/GAME_KNOWLEDGE.md`, grep `Temple`; em `kittens-auto.js`, grep `planCulture`, `planReligion`, `planTrade`, `inChain`.
Do:
1. Perguntar ao dono sobre o ouro (abaixo). Temple custa 50 ouro; conferir o preço completo em `../nuclear-unicorn/kittensgame/js/buildings.js`.
2. Comprar o 1º templo e revisar o gasto de religião; `node tools/core/zeroprobe.js` e o teste rápido.
3. Pelo runner: `python tools/harness/seeds.py --seeds 20 --years 150` (acrescentar templos no resumo) e `python tools/harness/gate.py`.
Done when: 20 seeds, 0 mortes, `errors` vazio, 1+ templo em 18/20, ano mediano de theology <= 99.
Do NOT: afrouxar a segurança da comida; comprar Liberty, Autocracy, Republic, Liberalism ou Communism; chamar `updateCaches`; rodar várias seeds direto no chat.
Ask me before: comprar Gold Ore e ligar a fundição por ouro para o 1º templo (recomendado: sim, ~2,5k madeira + 5k minerais, est.); mudar a arquitetura ou acrescentar parâmetros.

## After that
- BACKLOG 2 e 3 (3b-3 Astronomy, 3b-4 Navigation), depois 4 (3c: navios, Zebras).
- **Descontar o bônus dos compendiums no teto de science** quando ele for usado (ARCHITECTURE, "Armazéns").
- Acrescentar `leaderTraits` à tabela do genoma em ARCHITECTURE.

## Now
- `kittens-auto.js` 0.9.0 (Fase 3b-1 fechada): theology e priests. 20 seeds até o ano 150: ano mediano 99, 42 gatinhos, 0 mortes, 0 erros. Não testada no jogo real.
- Ano 50: 24,9 gatinhos (antes ~34), aceito pelo dono. Numa seed, o atraso some no ano 100.
- `gate.py` reprova `fresh` (24,25 vs 32,5) e `late` (55 vs 62,5); esperado até a Fase 3 terminar (DECISIONS).
- Entre Writing e Theology o script não compra Monarchy.
- Runner em `tools/runner/` (uso no CLAUDE.md); só aceita `python tools/harness/*.py`.

## Gotchas
- Política pede confirmação; no núcleo Node ela falha em silêncio (GAME_KNOWLEDGE, "Pegadinhas da API").
- `loader.user.js` ainda baixa o script antigo.
- Até 31/12 o jogo dá +10 de felicidade (Eldermass): não compare com medições de outras datas.

## Open questions
- Gold Ore para o 1º templo? (ver Next step)
