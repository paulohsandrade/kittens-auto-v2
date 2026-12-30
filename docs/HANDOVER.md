# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-30

## Next step (read ONLY this section when /next runs)
Goal: passo 7.8 (BACKLOG item 1): o dono revisa o plano do modelo novo no save dele em `observeOnly`.
Route: sonnet+quick.
Read first: `docs/BACKLOG.md` item 1; grep em `kittens-auto.js` por `observeOnly`, `planText`, `fullPlan`; `tools/harness/plannerbrowser.py`.
Do: 1. Em jogo descartável, mostrar o texto do plano no navegador e conferir se `sm:`, `sp:`, `em:`, `tr:`, `am:`, `ex:` aparecem (não conferido no 7.7) e se há itens desconhecidos. 2. Replanejar em 3+ saves de teste. 3. `gate.py` pelo runner. 4. Só então pedir o dono para revisar em `observeOnly`.
Done when: dono revisa o plano; 0 itens desconhecidos; replanejamento ok em 3+ saves; gate PASS.
Do NOT: liberar o script para agir antes da revisão; sondas que mutam o jogo; editar `tables.js` à mão.
Ask me before: usar o save do dono (muda o jogo real) e ligar `fullPlan` por padrão.

## After that
- Chegada aleatória dos anciões (BACKLOG item 2).
- Placar da campanha (BACKLOG item 3).

## Now
- 7.7 feito (`5f3688d`): `kittens-auto.js` embute o modelo novo; o retrato do planner vem de `tools/model/reader.js`. `fullPlan` desligado.
- 7.6: o script executa `sm:`, `sp:`, `em:`, `tr:`, `am:um`, `ex:um`; planeta Lua bloqueado; testado só em jogo descartável.
- 7.5: conversão de pasto, aqueduto e anfiteatro (estágio 2).
- k130: 378,5 anos em 24 seeds, 0 mortes; o teste roda sem o planner, então não mede o modelo novo.
- Não provado no save real: ações novas, conversão, botão Moon, energia 3.8.0, promoção, Adore/Transcend, painel, replano em mais de 1 save. "Congelamento" g48 y45: suspeita, não confirmada.

## Gotchas
- Trava `.claude/hooks/so_quick.py`: o chat principal não busca, não lê arquivo grande e não roda o runner; delegar ao `quick`.
- O jogo local é 1.6.1.11 e o script conhece 1.6.1.12: ações sem volta e ações novas ficam travadas; teste precisa setar `game.telemetry.version`.
- Teste que rebaixa prédios precisa limpar `kgAuto.planner.hold` e `.seen` (parece venda do jogador).
- `phototest.py` "0 falhas" não olha valores: conferir a coluna "fora" em `docs/PHOTO_REPORT.md` (gerado; não editar à mão; um pouco acima do limite de palavras).
- Fora de `relGame`, o `E` do modelo é nulo: proteger leituras novas.
- `gen.js`: item em `CALC` perde os efeitos da tabela (repor em `efeitos`, `model.js`).
- `trocar` usa `stk[0]`: teste direto precisa setá-lo antes.

## Open questions
- Nenhuma.
