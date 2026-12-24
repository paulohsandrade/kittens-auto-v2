# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-23 by /finish

## Next step (read ONLY this section when /next runs)
Goal: BACKLOG 1, **Fase 3b-3**: Astronomy.
Route: sonnet+quick
Read first: em `kittens-auto.js`, grep `TECHS`, `DEEP_TECHS`, `storageFor`, `planTemple`; preço e requisitos em `../nuclear-unicorn/kittensgame/js/science.js` (grep `astronomy`); `docs/GAME_KNOWLEDGE.md`, grep `Observatory`.
Do:
1. Conferir o preço de Astronomy contra o teto de science de uma seed no ano 150 (teste de 1 seed).
2. Comprar Astronomy; `node tools/core/zeroprobe.js` e o teste rápido.
3. Pelo runner: `python tools/harness/seeds.py --seeds 20 --years 200` (acrescentar o ano de Astronomy no resumo) e `python tools/harness/gate.py`.
Done when: 0 mortes, `errors` vazio, Astronomy em 18/20 até um ano fixado após a 1ª medição.
Do NOT: afrouxar a segurança da comida; comprar Liberty, Autocracy, Republic, Liberalism ou Communism; chamar `updateCaches`; rodar várias seeds direto no chat.
Ask me before: ligar a fundição por ouro para algo além do 1º templo; mudar a arquitetura ou acrescentar parâmetros.

## After that
- BACKLOG 2 (3b-4 Navigation), depois 3 (3c: navios, Zebras).
- **Descontar o bônus dos compendiums no teto de science** quando ele for usado (ARCHITECTURE, "Armazéns").
- Acrescentar `leaderTraits` à tabela do genoma em ARCHITECTURE.

## Now
- `kittens-auto.js` 0.10.0 (Fase 3b-2 fechada): 1º templo depois de theology. 20 seeds até o ano 150: templo e theology em 20/20 (ano mediano 99), 42 gatinhos, 0 mortes, 0 erros. Não testada no jogo real. O ano do templo não foi medido.
- Ano 50: 24,9 gatinhos (antes ~34), aceito pelo dono.
- `gate.py` reprova `fresh` (24,25 vs 32,5) e `late` (55 vs 62,5); esperado até a Fase 3 terminar (DECISIONS).
- Entre Writing e Theology o script não compra Monarchy.
- Runner em `tools/runner/` (uso no CLAUDE.md); só aceita `python tools/harness/*.py`.

## Gotchas
- Política pede confirmação; no núcleo Node ela falha em silêncio (GAME_KNOWLEDGE, "Pegadinhas da API").
- `loader.user.js` ainda baixa o script antigo.
- Até 31/12 o jogo dá +10 de felicidade (Eldermass): não compare com medições de outras datas.

## Open questions
- Nenhuma.
