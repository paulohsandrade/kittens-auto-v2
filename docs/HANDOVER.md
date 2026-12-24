# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-23 by /finish

## Next step (read ONLY this section when /next runs)
Goal: BACKLOG 1, **Fase 3c-2**: 1º navio, Zebras e 1º titânio.
Route: sonnet+quick (planner só se falhar)
Read first: em `kittens-auto.js`, grep `planTemple`, `planCrafts`, `ironWanted`, `planTrade`, `TRADE_RACES`, `observe`; `ship` em `../nuclear-unicorn/kittensgame/js/workshop.js`; `zebras` e `titanium` em `js/diplomacy.js`; `docs/ARCHITECTURE.md` (grep `navio`, `tradeReserve`).
Do:
1. `planShip` no molde de `planTemple` (plate de ferro, scaffold de beam); somar as plates do navio em `ironWanted`; meta: 1 navio.
2. Zebras só aparecem explorando com 1+ navio: mover o "explore" para antes do retorno por ouro < 15 em `planTrade`.
3. Regra própria de troca para as Zebras (titânio não tem preço em trabalho).
4. `modules.observe` ligado por padrão (starcharts) e medir de novo a base.
5. `node tools/core/zeroprobe.js` e o teste rápido; pelo runner: `python tools/harness/seeds.py --seeds 20 --years 500 --detail`, o mesmo com `--years 50`, e `python tools/harness/gate.py`.
Done when: 500 anos, 0 mortes, `errors` vazio; Zebras e titânio em 20/20; goldOre e 1+ troca em 18/20; ano 50 >= 24,9; gate `late` >= 55.
Do NOT: afrouxar a segurança da comida; comprar Liberty, Autocracy, Republic, Liberalism ou Communism; chamar `updateCaches`; rodar várias seeds direto no chat.
Ask me before: mudar a arquitetura ou acrescentar parâmetros. Fundição por ouro para as trocas já está autorizada, depois de medir que o ouro do ferro não basta.

## After that
- BACKLOG: 3c-3 (aço, Ironwood Huts), 3c-4 (lotes de Ship), depois 2 (3d: Monarchy, Factory, Fascism, T(130)).
- **Descontar o bônus dos compendiums no teto de science** quando ele for usado (ARCHITECTURE, "Armazéns").
- Acrescentar `leaderTraits` à tabela do genoma em ARCHITECTURE.

## Now
- `kittens-auto.js` 0.13.0 (Fase 3c-1 fechada): minas, serrarias e fundições extras depois de theology. 20 seeds até o ano 450: Navigation em 20/20 (mediana 197), 47 gatinhos, 0 mortes, 0 erros. Não testada no jogo real.
- Ano 50: 24,9 gatinhos, aceito pelo dono.
- `gate.py` reprova `fresh` (24,25 vs 32,5) e `late` (55 vs 62,5); esperado até a Fase 3 terminar (DECISIONS).
- Entre Writing e Theology o script não compra Monarchy.
- Runner em `tools/runner/` (uso no CLAUDE.md); só aceita `python tools/harness/*.py`. `seeds.py --detail` mostra estoques e tetos.

## Gotchas
- Política pede confirmação; no núcleo Node ela falha em silêncio (GAME_KNOWLEDGE, "Pegadinhas da API").
- `loader.user.js` ainda baixa o script antigo.
- Até 31/12 o jogo dá +10 de felicidade (Eldermass): não compare com medições de outras datas.

## Open questions
- Nenhuma.
