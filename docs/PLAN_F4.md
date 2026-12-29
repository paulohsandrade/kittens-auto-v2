# Plano V4 F4 (energia e Lua) — 2026-12-29

Resumo: F4 é depois dos 130 (nos saves de 81 a 140 gatinhos, até o ano 750: 0 poços, 0 óleo, 0 urânio, sem Rocketry). Lista fixa de compras que só liga com 130 gatinhos, fora da busca do planejador; o modelo embutido (l.589-1409, gerado) não muda. `same_game` idêntico até k130 em todos os subitens. Linhas de `kittens-auto.js` 3.7.0; "~" = aproximada.

## F4.1 Energia segura + orçamento da Lua (M)
1. `tools/core/corerun.js` l.17-23 (STOP): somar os marcos `rocketry`, `outpost`, `metaphysics` (conferir se `same_game.py` os aceita).
2. Gerar 20 saves `--stop-when k130 --save-out` (seeds 301-320). O runner só aceita `python tools/harness/*.py`: script pequeno que chame o corerun. Conferir se todos chegam a 130 sem ajustar `--years`.
3. Orçamento, só lendo os saves: necessidade ÷ produção anual por material = anos e gargalo. Entregar ao dono para fixar o teto de anos.
4. `energySafe` (l.563-572): cobrir também upgrades (pumpjack = +1 W por poço já existente) e prédios espaciais, aplicar `getEnergyConsumptionRatio()`, manter consumo ≤ 95% de `energyWinterProd`; se faltar, exigir antes uma fonte (preferir reactor e hydro plant).
5. `shedEnergy()` nova, em `cycle()` (l.~2106), depois de `follow()` e antes de `pl.seen = look()` (l.~2138). Desliga se consumo > produção de inverno: automação do pumpjack, calciner, accelerator, factory, biolab, outpost por último. Religa só com ≤ 90%, máx. 1 mudança por prédio por estação. Respeitar `observeOnly` e `pl.hold`.
6. `detect` (l.~1673): isentar magneto e reactor, como o smelter (o jogo os desliga sozinho sem combustível).
7. Contador de dias em déficit no `state` e cenário `tools/harness/scenarios/energy-late.js` (estado montado antes de o script começar, como `religion-rich.js`).

Pronto: 0 dias de déficit em 10 seeds × 20 anos no cenário; ≤1 troca por prédio por estação; `same_game.py` idêntico até k130; gate PASS; 0 mortes; orçamento entregue.
Se `same_game` diferir: a regra nova agiu antes dos 130; corrigir, nunca aceitar.

## F4.2 Técnicas, óleo e urânio (G)
- Onde: função nova ao lado de `fallback()` (l.~366), `follow()` (l.~1820), `otherTrades` (l.~1802; incluir dragões).
- Electronics → Rocketry (175k ciência), Nuclear Fission (150k), Particle Physics (185k); teto de ciência ≥185k; ~36 poços (teto 55k óleo); 2 reactors (com 1, o teto de 500 urânio não enche); primeiros 25 urânio com dragões, resto com accelerator.
- Item acima do teto de estoque deve gerar compra de armazenamento (hoje é pulado). `fallback()` só compra técnica ≤50% do estoque: não serve.
- Gargalo provável: aço (poços custam +15% cada, ~50 mil só no preço direto).

Pronto: 20/20 saves k130 com Rocketry, teto de óleo ≥55k e 500 urânio dentro do teto de anos; 0 déficit; 0 mortes; `same_game` idêntico. Se não couber numa conversa: técnicas+ciência / óleo+urânio.

## F4.3 Lua e Metaphysics (M)
- Orbital Launch → Moon Mission (45k óleo) → viagem → 1 Lunar Outpost (55k óleo, 500 urânio, 5 W) → 5 unobtainium → técnica (55k ciência).
- Onde: tipos `sp` (missão) e `s` (prédio espacial) em `exists/done/open/prices` (l.~87-119), `buy` (l.~146), `look` (l.~1640), `snapshot` (l.500-535); reservar o unobtainium; linha no painel.

Pronto: Metaphysics em 20/20 saves k130 dentro do teto; 0 déficit; recarregar no meio da viagem funciona; `same_game` até k130; gate PASS; 0 mortes.

## Decisão do dono (2026-12-29)
Fazer só a F4.1 agora; F4.2 e F4.3 se decidem depois, com o orçamento em mãos.

## Perguntas ao dono (sem resposta)
2. Teto de anos das 20/20 (fixar após o orçamento; estimativa não medida: décadas a séculos sem paragon).
3. A técnica se perde no reset: Lua já na 1ª partida ou só nas seguintes? (sugestão: só nas seguintes)
4. Botão próprio para a Lua, desligado por padrão? (sugestão: sim)
