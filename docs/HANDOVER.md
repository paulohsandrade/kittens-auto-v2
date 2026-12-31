# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-31

## Next step (read ONLY this section when /next runs)
Goal: descobrir por que a partida 2 no jogo real demora 775,6 anos contra 636 do modelo (10c.E).
Route: sonnet+quick
Read first: `docs/NIGHT_LOG.md`; `tools/harness/planrun.js` (--trace).
Do: 1) rodar pelo runner `python tools/harness/planrun.py --games 2 --trace` (conferir a opção em --help); 2) comparar compra a compra com o modelo até a primeira diferença que persiste; 3) ver por que segurar ouro nas trocas piora a partida 2.
Done when: uma causa nomeada com evidência e um conserto proposto (ou o que foi descartado).
Do NOT: mudar o modelo ou os planos para fechar a diferença; rodar job pesado fora do runner; aplicar a reserva de ouro já rejeitada.
Ask me before: adding dependencies.

## After that
- Consertar script x modelo e repetir 10c.E (partidas 2 e 3) antes de qualquer otimização.
- 10c.C: partida 4 chegar a 320 gatinhos (parou em 260).
- 10c.F: embutir as ordens no userscript; `gate.py` passa; T(130) no máximo 3% pior.
- 11 preços por recurso (aberto, não passou); 12 parado; depois 2, 3, 5, 4.

## Now
- Uma ordem de compra por partida (`docs/plans/camp*`, `campaign.js --plans`): partida 2 = 170 em 636 anos, partida 3 = 220 em 399 (só modelo).
- Campanha até Renaissance (modelo, planos g2+g3): 6340 anos, 10 partidas, TT 8; ordem fixa 12622. TT ≥ resets não atingido.
- Jogo real não confirma o modelo: g2 775,6 anos; g3 196/200. Conserto do ouro nas trocas testado e rejeitado; script do dono não mudou.
- 0 mortes.

## Gotchas
- Trava `so_quick.py`: chat principal não lê nem roda runner; use `quick`.
- Jogo local 1.6.1.11, script 1.6.1.12: teste precisa setar `game.telemetry.version` (planrun já faz).
- `planrun` não compra perks no meio da partida: partida 3 acima de 200 não se compara.
- `campaign.js` roda no runner por `tools/harness/campaign.py`.

## Open questions
- A última partida (que compra Renaissance) conta como reset?
- A partida 2 pode pular a Lua (-359 anos no modelo)?
- Que teto de TT? Item 11: teste novo ou abandonar?
