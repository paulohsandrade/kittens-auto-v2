# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-23 by /finish

## Next step (read ONLY this section when /next runs)
Goal: BACKLOG 1, **Fase 2c-2**: escolher o líder (traço wise).
Route: sonnet+quick
Read first: `docs/ARCHITECTURE.md` (buscar `líder`); em `kittens-auto.js`, `planejar`, `DO`, `planJobs`; em `docs/GAME_KNOWLEDGE.md`, buscar `leader`, `makeLeader`, "Pegadinhas da API"; no jogo, `makeLeader` em `js/village.js`.
Do:
1. Nomear o líder pelo `agir()` quando der (conferir no jogo o que libera).
2. `node tools/core/zeroprobe.js` e o teste rápido do CLAUDE.md.
3. 20 seeds pelo runner: `python tools/harness/seeds.py --seeds 20 --years 50`.
Done when: 0 mortes, `errors` vazio, zeroprobe OK, ≤ 0,15 ms por ciclo (1 jogo sozinho), média ≥ 36,2 gatinhos no ano 50.
Do NOT: passar dados do jogo a `getEffectLeader` (altera o objeto); afrouxar a segurança da comida; chamar `updateCaches`; rodar várias seeds direto no chat.
Ask me before: mudar a arquitetura ou acrescentar parâmetros.

## After that
- BACKLOG 2 (políticas) e 3 (priests, fecha a Fase 2c com `gate.py`), depois 4 (Fase 3).
- **Descontar o bônus dos compendiums no teto de science** quando ele for usado (ARCHITECTURE, "Armazéns").

## Now
- Fase 2c-1 pronta em `kittens-auto.js` (0.4.0): 20 seeds até o ano 50, 0 mortes, 36–37 gatinhos, ~0,13 ms por ciclo. `gate.py` não rodado; não testada no jogo real.
- Param em 36–37 porque o portão da comida ignora os luxos (de propósito; contar o bônus do unicórnio mudaria a regra de segurança: só com o dono).
- Runner em `tools/runner/` (uso no CLAUDE.md); só aceita `python tools/harness/*.py`.
- Testes: `tools/core/zeroprobe.js`; `tools/harness/seeds.py` (várias seeds, pelo runner).

## Gotchas
- Política pede confirmação; no núcleo Node ela falha em silêncio (GAME_KNOWLEDGE, "Pegadinhas da API").
- `loader.user.js` ainda baixa o script antigo.
- Até 31/12 o jogo dá +10 de felicidade (Eldermass): não compare com medições de outras datas.

## Open questions
- <none>
