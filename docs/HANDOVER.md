# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-23 by /finish

## Next step (read ONLY this section when /next runs)
Goal: BACKLOG 1, **Fase 3c**: navios, Zebras e titânio.
Route: planner (opus) para dividir em subpassos; depois sonnet+quick
Read first: `docs/ARCHITECTURE.md` (grep `navio`, `Zebras`, `tradeReserve`); em `kittens-auto.js`, grep `planTrade`, `planCrafts`, `RAW`, `TRADE_RACES`, `ironWanted`; `ship` em `../nuclear-unicorn/kittensgame/js/workshop.js`; `zebras` e `titanium` em `js/diplomacy.js`.
Do:
1. A fase é "medium": se não couber num chat, dividir em subitens no BACKLOG e fazer só o primeiro.
2. Fabricar Ship, abrir Zebras, trocar por titânio e comprar Concrete Huts.
3. `node tools/core/zeroprobe.js` e o teste rápido; pelo runner: `python tools/harness/seeds.py --seeds 20 --years 500` e `python tools/harness/gate.py`.
Done when: 0 mortes, `errors` vazio; Zebras e titânio em todas; Concrete Huts em 18/20; goldOre e 1+ troca em 18/20; `late` do gate.py melhora.
Do NOT: afrouxar a segurança da comida; comprar Liberty, Autocracy, Republic, Liberalism ou Communism; chamar `updateCaches`; rodar várias seeds direto no chat.
Ask me before: ligar a fundição por ouro para algo além do 1º templo; mudar a arquitetura ou acrescentar parâmetros.

## After that
- BACKLOG 2 (3d: Monarchy, Factory, Fascism, T(130)).
- **Descontar o bônus dos compendiums no teto de science** quando ele for usado (ARCHITECTURE, "Armazéns").
- Acrescentar `leaderTraits` à tabela do genoma em ARCHITECTURE.

## Now
- `kittens-auto.js` 0.12.0 (Fase 3b-4 fechada): Navigation com 7 observatórios. 20 seeds até o ano 450: Navigation em 20/20 (anos 364 a 372), 45 gatinhos, 0 mortes, 0 erros. Não testada no jogo real.
- São ~210 anos entre Astronomy e Navigation, com a vila parada em 45 gatinhos.
- Ano 50: 24,9 gatinhos (antes ~34), aceito pelo dono.
- `gate.py` reprova `fresh` (24,25 vs 32,5) e `late` (55 vs 62,5); esperado até a Fase 3 terminar (DECISIONS).
- Entre Writing e Theology o script não compra Monarchy.
- Runner em `tools/runner/` (uso no CLAUDE.md); só aceita `python tools/harness/*.py`. `seeds.py --detail` mostra estoques e tetos.

## Gotchas
- Política pede confirmação; no núcleo Node ela falha em silêncio (GAME_KNOWLEDGE, "Pegadinhas da API").
- `loader.user.js` ainda baixa o script antigo.
- Até 31/12 o jogo dá +10 de felicidade (Eldermass): não compare com medições de outras datas.

## Open questions
- Nenhuma.
