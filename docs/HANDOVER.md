# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-30

## Next step (read ONLY this section when /next runs)
Goal: BACKLOG 10b.3: conferir ordem e momentos das compras de perks na campanha (junto com 10c).
Route: sonnet+quick
Read first: `docs/BACKLOG.md` 10b.3 e 10c; `tools/harness/campaign.js` (SCHEDULE, MOON, goal).
Do: 1. comparar o que cada partida compra com o calendário (runner: `python tools/harness/campaign.py --resets 6`); 2. ajustar só campaign.js; 3. comparar anos totais e TT com 3645,2 / TT 6.
Done when: BACKLOG 10b.3: "cada perk é comprado na partida de DECISIONS 2026-12-30 ou o desvio está explicado."
Do NOT: sondas que mutam o jogo; mais de 1 job pesado; usar o save do dono.
Ask me before: mudar valores ou regras do modelo; escolher o teto de TT; mudar a ordem de compra decidida em 2026-12-30; mudar o script do dono.

## After that (ordem do BACKLOG)
- Item 10b.3: conferir ordem e momentos das compras (junto com 10c).
- Item 10c: tamanho de reset cresce por partida (130/170/220/320).
- Item 10d: refazer TT x anos e levar ao dono o teto de TT.
- Item 11: preços por recurso.
- Item 12: empregos por preço, com priests.
- Item 13/14 (só se o item 7 mostrar perda): conversões; bloco Comércio.
- Item 2: experimento do otimizador (adiado).
- Item 3: campanha de Metaphysics completa.
- Item 5: ticks lentos no `fastcore.js` (só se virar gargalo).
- Item 4: segunda leva (F5, unicórnios, F6, F7).

## Now
- 10b.2 feito: nas partidas 2+ a campanha vai à Lua e pesquisa Metaphysics (desiste após 800 anos). Só com 130 gatinhos.
- Medida (6 partidas): 3645,2 anos vs 3304,0 com `--no-buy`; TT 6; 0 falhas; 6 perks comprados.
- Perks: engeneering, diplomacy, goldenRatio (partida 2); divineProportion, chronomancy (4); astromancy (5). vitruvianFeline e renaissance não compradas. Queima 9.
- Dono aceitou partidas longas na Lua. Script do dono não mudou; `gate.py` não foi rodado.
- 10b.1 feito: ordem de compra, queima ao fim da partida 4, perks/queima no placar (`--no-buy` desliga).
- Regra do TT (dono, 2026-12-30): TT vale mais que Metaphysics.
- ttx1 (TT x reset) INVÁLIDO: refazer em 10d.
- Achado aberto g00_y100: com `fullPlan` desligado, para em 62 gatinhos.
- Não provado no save real: ações novas, conversão, Moon, energia 3.8.0, promoção, Adore/Transcend, painel.

## Gotchas
- Trava `so_quick.py`: chat principal não lê nem roda runner; use `quick`.
- Jogo local 1.6.1.11, script 1.6.1.12: teste precisa setar `game.telemetry.version`.
- Teste que rebaixa prédios limpa `kgAuto.planner.hold` e `.seen`.
- `campaign.js` roda no runner por `tools/harness/campaign.py` (não há subcomando no `ka.py`).
- Partida nova no modelo não tem spBase/spFx/cicloLua: campaign.js cria; o modelo embutido do script pode ter a mesma falha (não verificado).

## Open questions
- Tolerância do TT: ver BACKLOG.
