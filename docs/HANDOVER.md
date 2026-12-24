# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-23 by /finish

## Next step (read ONLY this section when /next runs)
Goal: BACKLOG 1, **Fase 2c-3**: fazer a primeira política (Tradition) ser comprada.
Route: sonnet+quick
Read first: `git diff dev...wip/politicas` (rascunho); em `kittens-auto.js`, `planejar`, `planCrafts`, `DO`, e grep `hunt`, `luxury`; em `docs/GAME_KNOWLEDGE.md`, buscar `hunt`, `parchment`, `polic`.
Do:
1. Confirmar, só lendo, por que falta pergaminho (hipótese: peles gastas como luxo antes de chegar a 175).
2. Juntar catpower e caçar em lote para o pergaminho; aplicar o rascunho (Writing, anfiteatro, compra com `boughtByQueue`).
3. `node tools/core/zeroprobe.js`, o teste rápido do CLAUDE.md e 20 seeds pelo runner: `python tools/harness/seeds.py --seeds 20 --years 50`.
Done when: Tradition comprada no simulador, 0 mortes, `errors` vazio, zeroprobe OK. No ano 50 só reprovam mortes ou erros.
Do NOT: comprar Liberty, Autocracy, Republic, Liberalism ou Communism; afrouxar a segurança da comida; chamar `updateCaches`; passar dados do jogo a `getEffectLeader`; rodar várias seeds direto no chat.
Ask me before: mudar a arquitetura ou acrescentar parâmetros.

## After that
- BACKLOG 2 (priests, fecha a Fase 2c com `gate.py`), depois 3 (Fase 3).
- **Descontar o bônus dos compendiums no teto de science** quando ele for usado (ARCHITECTURE, "Armazéns").
- Acrescentar `leaderTraits` à tabela do genoma em ARCHITECTURE.

## Now
- `kittens-auto.js` 0.5.1: líder por lista `leaderTraits` (engineer = "Artisan" primeiro). 20 seeds até o ano 50: média 36,0 (34–37), 0 mortes, 0 erros. `gate.py` não rodado; não testada no jogo real.
- Políticas: rascunho no ramo local `wip/politicas` (não está no GitHub); nenhuma é comprada ainda (média 34,6 com ele).
- O portão da comida ignora os luxos (de propósito; mudar a regra de segurança: só com o dono).
- Runner em `tools/runner/` (uso no CLAUDE.md); só aceita `python tools/harness/*.py`.
- Testes: `tools/core/zeroprobe.js`; `tools/harness/seeds.py` (várias seeds, pelo runner).

## Gotchas
- Política pede confirmação; no núcleo Node ela falha em silêncio (GAME_KNOWLEDGE, "Pegadinhas da API").
- `loader.user.js` ainda baixa o script antigo.
- Até 31/12 o jogo dá +10 de felicidade (Eldermass): não compare com medições de outras datas.

## Open questions
- <none>
