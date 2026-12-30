# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-30

## Next step (read ONLY this section when /next runs)
Goal: BACKLOG item 10a: conferir os bônus do modelo (paragon, Solar Revolution incl. o termo .05*tt*obelisks, atheism, demais bônus globais) contra o fonte do jogo.
Route: sonnet+quick.
Read first: `docs/BACKLOG.md` 10a; `tools/model/model.js:70-80` e `870-945`; fonte `../nuclear-unicorn/kittensgame` (`js/religion.js:1268-1271` e `1549`).
Do: 1. `quick` lê cada bônus no modelo e no fonte; 2. tabela bônus x conferido/divergente; 3. sem mudar código; divergências ao dono.
Done when: cada bônus tem teste ou conferência com o fonte (BACKLOG 10a).
Do NOT: sondas que mutam o jogo; mexer no teto de TT; mais de 1 job pesado por vez; usar o save do dono.
Ask me before: mudar valores do modelo; escolher o teto de TT.

## After that (ordem do BACKLOG)
- Item 10b: campanha compra Metaphysics a cada partida.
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
- PR dev→`main` aberto, não mergeado (2026-12-30): itens 8a, 8b, 1, 7, 9, 9b feitos; item 10 medido, sem mudança.
- ttx1 (TT x reset) INVÁLIDO (sem Metaphysics, reset fixo): refazer em 10d, com o teto de TT.
- Regra do TT (dono, 2026-12-30): TT vale mais que Metaphysics; a regra continua.
- Progressão do dono por partida: ~130, ~170, ~220, ~320 gatinhos.
- Achado aberto g00_y100: com `fullPlan` desligado, para em 62 gatinhos.
- Não provado no save real: ações novas, conversão, Moon, energia 3.8.0, promoção, Adore/Transcend, painel.

## Gotchas
- Trava `so_quick.py`: chat principal não lê nem roda runner; use `quick`.
- O jogo local é 1.6.1.11 e o script conhece 1.6.1.12: ações sem volta e novas ficam travadas; teste precisa setar `game.telemetry.version`.
- Teste que rebaixa prédios limpa `kgAuto.planner.hold` e `.seen`.
- `phototest.py` "0 falhas" não olha valores: ver `docs/PHOTO_REPORT.md` (gerado; não editar).
- Fora de `relGame`, o `E` do modelo é nulo: proteger leituras novas.
- `gen.js`: item em `CALC` perde os efeitos da tabela (repor em `efeitos`, `model.js`).
- `trocar` usa `stk[0]`: teste direto precisa setá-lo antes.

## Open questions
- Ligar `fullPlan`? Só depois de medir o ganho.
- Quanto tempo extra o dono aceita por TT?
