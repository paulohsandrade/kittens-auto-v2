# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-23 by /finish

## Next step (read ONLY this section when /next runs)
Goal: BACKLOG 1, **Fase 2** do v2 (preços, metas, empregos, armazéns). Item `big`: dividir em 2–4 partes e fazer só a primeira.
Route: sonnet+quick
Read first: `docs/ARCHITECTURE.md` (preços, metas, empregos, "Armazéns"); `kittens-auto.js`; em `docs/GAME_KNOWLEDGE.md`, buscar `warehouse` e `compendium`.
Do:
1. Dividir o item no `BACKLOG.md`, cada parte com "done when".
2. Primeira parte: soltar o teto de madeira (armazéns) para passar de 14 gatinhos; preços e metas conforme a arquitetura.
3. `node tools/core/zeroprobe.js`
4. 20 seeds até o ano 50, no Bash:
   `seq 1 20 | xargs -P 6 -I{} node tools/core/corerun.js --ticks 200000 --seed {} --fast-core --log 0`
Done when: 20 seeds com 0 mortes e `errors` vazio; zeroprobe OK; ≤ 0,15 ms por ciclo; gatinhos acima de 14 (referência do script antigo no ano 50: 32,5).
Do NOT: afrouxar a segurança da comida; pôr regra de segurança no genoma; chamar `updateCaches`; começar a Fase 3.
Ask me before: mudar a arquitetura ou acrescentar parâmetros.

## After that
- BACKLOG 2 a 4: ARCHITECTURE, seção 8.
- Fase 2: **descontar o bônus dos compendiums no teto de science** (ARCHITECTURE, "Armazéns").

## Now
- Fase 1 pronta em `kittens-auto.js` (0.1.0): 20 seeds, 0 mortes, 14 gatinhos em todas, ≤ 0,027 ms por ciclo. Não testada no jogo real.
- Trava em 14: cabana 8 pede 3051 de madeira e celeiro 7 pede 1436, teto 1400. No fim todos viram farmers.
- Runner de testes em `tools/runner/` (uso no CLAUDE.md); só aceita scripts `python tools/harness/*.py`.
- Testes: `tools/core/zeroprobe.js`; `corerun.js` mede `recalcMs` à parte.

## Gotchas
- Política pede confirmação; no núcleo Node ela falha em silêncio (GAME_KNOWLEDGE, "Pegadinhas da API").
- `loader.user.js` ainda baixa o script antigo.
- Até 31/12 o jogo dá +10 de felicidade (Eldermass): não compare com medições de outras datas.

## Open questions
- <none>
