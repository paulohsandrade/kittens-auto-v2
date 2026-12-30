# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-30

## Next step (read ONLY this section when /next runs)
Goal: passo do BACKLOG item 1: chegada aleatória dos anciões (leviatãs) no modelo, com chance e duração iguais às do jogo.
Route: sonnet+quick.
Read first: `docs/BACKLOG.md` item 1; em `tools/model/model.js` grep `ancia|leviat`; em `../nuclear-unicorn/kittensgame/js/diplomacy.js` grep `leviathan|duration`.
Do: 1. Confirmar no jogo a regra de chegada e duração. 2. Implementar no modelo, atrás de `relGame`. 3. Testar (paridade, foto, teste rápido) pelo runner.
Done when: chance e duração da visita iguais às do jogo; 0 mortes.
Do NOT: sondas que mutam o jogo; editar `tables.js` à mão; usar sorteio no modelo sem decidir como manter o resultado reprodutível.
Ask me before: ligar `fullPlan` por padrão ou usar o save do dono.

## After that
- Placar da campanha (BACKLOG item 2).
- Experimento do otimizador (BACKLOG item 3).

## Now
- 7.8 concluído: comércio/embaixadas entram no plano completo (`tools/harness/embassysnap.py`, save com 3 raças); dono revisou em "Observe only" e aprovou.
- O modelo do 7.7 está na `main`; o loader o entrega ao jogo real. `observeOnly` vem desligado.
- `fullPlan` desligado no script (nada o liga); não medido se ligá-lo deixa o jogo mais rápido.
- 7.6: o script executa `sm:`, `sp:`, `em:`, `tr:`, `am:um`, `ex:um`; Lua bloqueada; testado só em jogo descartável.
- k130: 378,5 anos em 24 seeds, 0 mortes; não mede o modelo novo.
- Não provado no save real: ações novas, conversão, botão Moon, energia 3.8.0, promoção, Adore/Transcend, painel. "Congelamento" g48 y45: suspeita.

## Gotchas
- Trava `.claude/hooks/so_quick.py`: o chat principal não busca, não lê arquivo grande e não roda o runner; delegar ao `quick`.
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
