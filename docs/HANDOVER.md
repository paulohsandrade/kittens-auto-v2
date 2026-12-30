# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-30

## Next step (read ONLY this section when /next runs)
Goal: BACKLOG item 1: placar da campanha (medida do tempo total somando vários resets).
Route: planner (opus) para definir o placar, depois sonnet+quick.
Read first: `docs/BACKLOG.md` item 1; em `docs/PLAN.md` grep `placar|campanha|meta`.
Do: 1. Se não couber num chat, quebrar em passos no BACKLOG e fazer só o primeiro. 2. Definir o que o placar mede e como é calculado. 3. Implementar e testar pelo runner.
Done when: um número único e reproduzível de campanha, com 0 mortes.
Do NOT: sondas que mutam o jogo; mais de 1 job pesado por vez.
Ask me before: ligar `fullPlan` por padrão ou usar o save do dono.

## After that
- Experimento do otimizador (BACKLOG item 2).
- Campanha de Metaphysics completa (BACKLOG item 3).

## Now
- Chegada dos anciões no modelo (`e4c6d85`): 3,5%/ano por Pirâmide Negra (+10% por marcador), acumulada em vez de sorteada; comércio encurta a visita. Paridade 0%, foto 0 fora, 0 mortes.
- Comércio/embaixadas entram no plano completo (7.8); dono aprovou em "Observe only".
- O modelo do 7.7 está na `main`; o loader o entrega ao jogo real. `observeOnly` vem desligado.
- `fullPlan` desligado no script; não medido se ligá-lo deixa o jogo mais rápido.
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
