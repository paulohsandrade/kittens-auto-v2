# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-23 by /finish

## Next step (read ONLY this section when /next runs)
Goal: BACKLOG 1, **Fase 3** (big): primeiro dividir em 2–4 subitens no BACKLOG e fazer só o primeiro (trocas).
Route: planner (opus) para dividir; depois sonnet+quick
Read first: `docs/ARCHITECTURE.md` (seções "Políticas", "Navios", "Armazéns", tabela de fases); em `docs/GAME_KNOWLEDGE.md`, grep `trade`, `ship`, `titanium`; em `kittens-auto.js`, grep `planejar`.
Do:
1. Dividir a Fase 3 no BACKLOG, cada subitem com "done when".
2. Implementar o primeiro; `node tools/core/zeroprobe.js` e o teste rápido.
3. Pelo runner: `python tools/harness/seeds.py --seeds 20 --years 50` e `python tools/harness/gate.py`.
Done when: 0 mortes, `errors` vazio, zeroprobe OK e o "done when" do subitem.
Do NOT: afrouxar a segurança da comida; comprar Liberty, Autocracy, Republic, Liberalism ou Communism; chamar `updateCaches`; rodar várias seeds direto no chat.
Ask me before: mudar a arquitetura ou acrescentar parâmetros.

## After that
- BACKLOG 2 (Fase 4).
- Theology precisa entrar na lista de tecnologias (sem ela não há priests no jogo do zero).
- Com as trocas, rever a compra de religião (ouro passa a ter outro uso).
- **Descontar o bônus dos compendiums no teto de science** quando ele for usado (ARCHITECTURE, "Armazéns").
- Acrescentar `leaderTraits` à tabela do genoma em ARCHITECTURE.

## Now
- `kittens-auto.js` 0.7.0 (Fase 2c fechada): priests e upgrades de religião. 20 seeds até o ano 50: média 33,5, 0 mortes, 0 erros. Não testada no jogo real.
- `gate.py` reprova só `late` (ano 200: 55 vs 62,5 do script antigo), igual à 0.6.0; esperado até a Fase 3 (DECISIONS).
- Monarchy não é comprada. O portão da comida ignora os luxos (mudar a regra de segurança: só com o dono).
- Runner em `tools/runner/` (uso no CLAUDE.md); só aceita `python tools/harness/*.py`.

## Gotchas
- Política pede confirmação; no núcleo Node ela falha em silêncio (GAME_KNOWLEDGE, "Pegadinhas da API").
- `loader.user.js` ainda baixa o script antigo.
- Até 31/12 o jogo dá +10 de felicidade (Eldermass): não compare com medições de outras datas.

## Open questions
- <none>
