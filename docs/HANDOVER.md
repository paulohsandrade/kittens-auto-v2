# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-30

## Next step (read ONLY this section when /next runs)
Goal: BACKLOG item 10, primeira parte: medir como conseguir mais TT por ano extra (dono: TT vale mais que Metaphysics).
Route: sonnet+quick.
Read first: `docs/BACKLOG.md` item 10; `docs/TT_VALUE.md`; grep `cap|rule` em `tools/harness/ttvalue.js` e `campaign.js`.
Do: 1. medir TT x anos variando tamanho do reset e plano de fé, via runner (`bash tools/runner/run.sh NOME "python tools/harness/ttvalue.py ..."`), 2+ corridas por opção; 2. comprar TT/perks no placar se isso mudar o resultado; 3. levar a tabela ao dono.
Done when: tabela "TT ganho x anos extras" com pelo menos 3 opções.
Do NOT: sondas que mutam o jogo; mais de 1 job pesado por vez; tratar TT como valor 0.
Ask me before: escolher o teto de TT; usar o save do dono.

## After that (ordem do BACKLOG)
- Item 11: preços por recurso.
- Item 12: empregos por preço, com priests.
- Item 13/14 (condicionais, só se o item 7 mostrar perda): conversões por preço; bloco Comércio.
- Item 2: experimento do otimizador (adiado, depois dos passos 1 a 8).
- Item 3: campanha de Metaphysics completa.
- Item 5: ticks lentos no `fastcore.js` (só se virar gargalo).
- Item 4: segunda leva (F5, unicórnios, F6, F7).

## Now
- Feito em dev, sem push e sem PR (2026-12-30): itens 8a (`2692c97`), 8b (`3c38e69`), 1 (`3cdca93`), 7 (`4c1abe5`), 9 (`416399e`), 9b (`5f24a38`).
- Regra do TT decidida pelo dono (2026-12-30): TT vale mais que Metaphysics; a regra continua; item 10 mede mais TT antes de dar teto.
- Fila (BACKLOG): 10 → 11 → 12 → 13/14 → 2 → 3 → 5 → 4.
- Item 6 feito (`c6e1b6c`): partida nova chega a 130 no ano 390,0 (núcleo 378,5; mediana não registrada).
- Script embutido regenerado (inclui `e4c6d85` e a correção do planner); chega ao jogo real após merge na `main`.
- Achado aberto g00_y100: com `fullPlan` desligado, para em 62 gatinhos.
- Não provado no save real: ações novas, conversão, Moon, energia 3.8.0, promoção, Adore/Transcend, painel.

## Gotchas
- Trava `.claude/hooks/so_quick.py`: chat principal não lê nem roda runner; delegar ao `quick`.
- O jogo local é 1.6.1.11 e o script conhece 1.6.1.12: ações sem volta e novas ficam travadas; teste precisa setar `game.telemetry.version`.
- Teste que rebaixa prédios precisa limpar `kgAuto.planner.hold` e `.seen`.
- `phototest.py` "0 falhas" não olha valores: ver coluna "fora" em `docs/PHOTO_REPORT.md` (gerado; não editar; o gerador reescreve a tabela completa; versão completa em `docs/archive/PHOTO_REPORT-2026-12.md`).
- `tools/model/corpus/` é antigo (sem `racas`) e não vai para o git.
- Fora de `relGame`, o `E` do modelo é nulo: proteger leituras novas.
- `gen.js`: item em `CALC` perde os efeitos da tabela (repor em `efeitos`, `model.js`).
- `trocar` usa `stk[0]`: teste direto precisa setá-lo antes.
- O plano completo aceitou `em:`/`tr:` de raças ainda fechadas sem `ex:um` (provavelmente ignorados; não verificado).

## Open questions
- Ligar `fullPlan`? Só depois de medir o ganho.
- Quanto tempo extra o dono aceita por TT?
