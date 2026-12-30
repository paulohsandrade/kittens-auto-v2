# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-30

## Next step (read ONLY this section when /next runs)
Goal: BACKLOG item 10b.2: nas partidas 2+ a campanha pesquisa Metaphysics (physics → Lua → 5 unobtainium + 55000 ciência) e passa a comprar perks.
Route: planner (opus).
Read first: `docs/BACKLOG.md` 10b.2; `tools/harness/campaign.js`; `tools/model/model.js:1068-1082` (open) e `avancar` (~1141-1215); ciência `metaphysics`/`physics` em `../nuclear-unicorn/kittensgame/js/science.js`.
Do: 1. `quick` junta caminhos e linhas (cadeia de tecnologias, missões e prédios até unobtainium no modelo); 2. `planner` desenha a rota no plano das partidas 2+; 3. Sonnet implementa; 4. `node tools/core/corerun.js --ticks 8000 --seed 1 --fast-core`; 5. pelo `tools/runner/run.sh`: `python tools/harness/campaign.py --resets 6`, comparando com `--no-buy`.
Done when: o placar lista perks comprados em alguma partida, sem partida FALHOU (BACKLOG 10b.2).
Do NOT: sondas que mutam o jogo; só colocar `t:metaphysics` no topo do plano (trava a partida 2 em 77 gatinhos); mais de 1 job pesado; usar o save do dono.
Ask me before: mudar valores ou regras do modelo; escolher o teto de TT; mudar o script do dono.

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
- 10b.1 feito: `campaign.js` tem a ordem de compra, a queima ao fim da partida 4 e perks/queima no placar (`--no-buy` desliga).
- Nenhum perk é comprado ainda: o jogo exige Metaphysics pesquisada na partida, e o plano não vai à Lua.
- Medida (6 partidas, 130 gatinhos): 3348,5 anos, TT 6, 0 falhas, 198 de paragon queimado.
- Regra do TT (dono, 2026-12-30): TT vale mais que Metaphysics.
- ttx1 (TT x reset) INVÁLIDO: refazer em 10d.
- Achado aberto g00_y100: com `fullPlan` desligado, para em 62 gatinhos.
- Não provado no save real: ações novas, conversão, Moon, energia 3.8.0, promoção, Adore/Transcend, painel.

## Gotchas
- Trava `so_quick.py`: chat principal não lê nem roda runner; use `quick`.
- Jogo local 1.6.1.11, script 1.6.1.12: teste precisa setar `game.telemetry.version`.
- Teste que rebaixa prédios limpa `kgAuto.planner.hold` e `.seen`.
- `campaign.js` roda no runner por `tools/harness/campaign.py` (não há subcomando no `ka.py`).

## Open questions
- Tolerância do TT: ver BACKLOG.
