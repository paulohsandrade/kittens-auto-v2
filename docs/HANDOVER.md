# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-30

## Next step (read ONLY this section when /next runs)
Goal: BACKLOG item 10b: a campanha compra as Metaphysics iniciais a cada partida; o placar lista os perks comprados por partida.
Route: sonnet+quick.
Read first: `docs/BACKLOG.md` 10b; `grep -n -A14 "2026-12-30" docs/DECISIONS.md` (ordem de compra, queima, mínimos por run); `tools/harness/campaign.js` (`grep -n "perks"`; default vazio, linha 11); `tools/model/gen.js:67-74`.
Do: 1. `quick` lista os perks, o que `--perks` faz, os pré-requisitos no fonte (prestige.js) e se o modelo tem burnedParagon; 2. Sonnet liga compra e queima por partida no campaign.js, na ordem de DECISIONS; 3. placar imprime os perks por partida; 4. teste rápido `node tools/core/corerun.js --ticks 8000 --seed 1 --fast-core`; 5. campanha pelo `tools/runner/run.sh`, 1 job por vez.
Done when: o placar lista os perks comprados (e a queima) por partida (BACKLOG 10b).
Do NOT: sondas que mutam o jogo; mexer no teto de TT; mais de 1 job pesado; usar o save do dono.
Ask me before: mudar valores do modelo; escolher o teto de TT; mudar o script do dono.

## After that (ordem do BACKLOG)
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
- Plano de Metaphysics do dono em DECISIONS 2026-12-30 (mergeado pelo PR deste /finish). 10 medido; 10a conferido, sem divergência.
- ttx1 (TT x reset) INVÁLIDO (sem Metaphysics, reset fixo): refazer em 10d, com o teto de TT.
- Regra do TT (dono, 2026-12-30): TT vale mais que Metaphysics.
- Progressão do dono: ~130, ~170, ~220, ~320 gatinhos por partida.
- Achado aberto g00_y100: com `fullPlan` desligado, para em 62 gatinhos.
- Não provado no save real: ações novas, conversão, Moon, energia 3.8.0, promoção, Adore/Transcend, painel.

## Gotchas
- Trava `so_quick.py`: chat principal não lê nem roda runner; use `quick`.
- Jogo local 1.6.1.11, script 1.6.1.12: teste precisa setar `game.telemetry.version`.
- Teste que rebaixa prédios limpa `kgAuto.planner.hold` e `.seen`.
- Fora de `relGame`, o `E` do modelo é nulo: proteger leituras novas.
- `gen.js`: item em `CALC` perde os efeitos (repor em `efeitos`, `model.js`).
- `trocar` usa `stk[0]`: teste direto precisa setá-lo antes.

## Open questions
- Ligar `fullPlan`? Só depois de medir o ganho.
- Quanto tempo extra o dono aceita por TT?
