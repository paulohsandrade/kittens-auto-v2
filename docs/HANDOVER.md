# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-23 by /finish

## Next step (read ONLY this section when /next runs)
Goal: BACKLOG 1, **Fase 3b** (big): primeiro dividir em 2–4 subitens no BACKLOG e fazer só o primeiro (theology + priests no jogo do zero).
Route: planner (opus) para dividir; depois sonnet+quick
Read first: `docs/ARCHITECTURE.md` (seções "Políticas", "Armazéns", tabela de fases); em `docs/GAME_KNOWLEDGE.md`, grep `theology`, `manuscript`, `compendium`, `priest`; em `kittens-auto.js`, grep `TECHS`, `planReligion`, `planCulture`.
Do:
1. Dividir a 3b no BACKLOG, cada subitem com "done when".
2. Implementar o primeiro; `node tools/core/zeroprobe.js` e o teste rápido.
3. Pelo runner: `python tools/harness/seeds.py --seeds 20 --years 50` e `python tools/harness/gate.py`.
Done when: 0 mortes, `errors` vazio, zeroprobe OK e o "done when" do subitem.
Do NOT: afrouxar a segurança da comida; comprar Liberty, Autocracy, Republic, Liberalism ou Communism; chamar `updateCaches`; rodar várias seeds direto no chat.
Ask me before: mudar a arquitetura ou acrescentar parâmetros.

## After that
- BACKLOG 2 (Fase 3c: navios, Zebras; inclui Gold Ore e trocas).
- **Descontar o bônus dos compendiums no teto de science** quando ele for usado (ARCHITECTURE, "Armazéns").
- Rever a compra de religião quando o ouro tiver uso.
- Acrescentar `leaderTraits` à tabela do genoma em ARCHITECTURE.

## Now
- `kittens-auto.js` 0.8.0 (Fase 3a fechada): ferro, fundição e trocas. 20 seeds até o ano 50: média 34,3, 0 mortes, 0 erros. Não testada no jogo real.
- Fundição só liga enquanto falta ferro; sem ouro, não há Gold Ore nem trocas (ficam para a 3c).
- `gate.py` reprova só `late` (ano 200: 55 vs 62,5 do script antigo); esperado até a Fase 3 terminar (DECISIONS).
- Monarchy não é comprada. O portão da comida ignora os luxos (mudar a regra de segurança: só com o dono).
- Runner em `tools/runner/` (uso no CLAUDE.md); só aceita `python tools/harness/*.py`.

## Gotchas
- Política pede confirmação; no núcleo Node ela falha em silêncio (GAME_KNOWLEDGE, "Pegadinhas da API").
- `loader.user.js` ainda baixa o script antigo.
- Até 31/12 o jogo dá +10 de felicidade (Eldermass): não compare com medições de outras datas.

## Open questions
- <none>
