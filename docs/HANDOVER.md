# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-30

## Next step (read ONLY this section when /next runs)
Goal: BACKLOG item 8: igualar modelo e follower (siderúrgicas, exploradores, emergência) (DECISIONS_MAP passo 4).
Route: sonnet+quick.
Read first: `docs/BACKLOG.md` item 8; `docs/DECISIONS_MAP.md` regra 2 e passo 4; grep `siderur|explorador|emerg` em `tools/model/`.
Do: 1. Se não couber num chat, quebrar no BACKLOG e fazer só o primeiro. 2. Igualar modelo e follower e testar pelo runner.
Done when: paridade mantida; desvio previsto x jogo não piora.
Do NOT: sondas que mutam o jogo; mais de 1 job pesado por vez.
Ask me before: ligar `fullPlan` por padrão ou usar o save do dono.

## After that (ordem do BACKLOG)
- Item 1: placar da campanha (vários resets).
- Item 7: relatório de desperdício (só leitura).
- Item 9: tabela de anos e custo da regra do TT.
- Item 10: trocar a régua do planner.
- Item 11: preços por recurso.
- Item 12: empregos por preço, com priests.
- Item 13/14 (condicionais, só se o item 7 mostrar perda): conversões por preço; bloco Comércio.
- Item 2: experimento do otimizador (adiado, depois dos passos 1 a 8).
- Item 3: campanha de Metaphysics completa.
- Item 5: ticks lentos no `fastcore.js` (só se virar gargalo).
- Item 4: segunda leva (F5, unicórnios, F6, F7).

## Now
- Fila (BACKLOG): 8 → 1 → 7 → 9 → 10 → 11 → 12 → 13/14 → 2 → 3 → 5 → 4.
- Item 6 feito (`c6e1b6c`): partida nova chega a 130 no ano 390,0 (núcleo 378,5; mediana não registrada).
- Script embutido regenerado (inclui `e4c6d85` e a correção do planner); chega ao jogo real após merge na `main`.
- Achado aberto g00_y100: com `fullPlan` desligado, para em 62 gatinhos.
- Não provado no save real: ações novas, conversão, Moon, energia 3.8.0, promoção, Adore/Transcend, painel.

## Gotchas
- Trava `.claude/hooks/so_quick.py`: chat principal não lê nem roda runner; delegar ao `quick`.
- O jogo local é 1.6.1.11 e o script conhece 1.6.1.12: ações sem volta e novas ficam travadas; teste precisa setar `game.telemetry.version`.
- Teste que rebaixa prédios precisa limpar `kgAuto.planner.hold` e `.seen`.
- `phototest.py` "0 falhas" não olha valores: ver coluna "fora" em `docs/PHOTO_REPORT.md` (gerado; não editar).
- `tools/model/corpus/` é antigo (sem `racas`) e não vai para o git.
- Fora de `relGame`, o `E` do modelo é nulo: proteger leituras novas.
- `gen.js`: item em `CALC` perde os efeitos da tabela (repor em `efeitos`, `model.js`).
- `trocar` usa `stk[0]`: teste direto precisa setá-lo antes.
- O plano completo aceitou `em:`/`tr:` de raças ainda fechadas sem `ex:um` (provavelmente ignorados; não verificado).

## Open questions
- Ligar `fullPlan`? Só depois de medir o ganho.
