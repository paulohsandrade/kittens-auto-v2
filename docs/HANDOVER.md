# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-30

## Next step (read ONLY this section when /next runs)
Goal: passo 7.7 (BACKLOG item 1): embutir o modelo novo no script e ligar no jogo de teste.
Route: sonnet+quick.
Read first: `docs/BACKLOG.md` item 1; `tools/embed_model.js`; grep em `kittens-auto.js` por `adaptSnapshot`, `planText`, `fullPlan`, `'sp:'`, `'s:'`.
Do: 1. Embutir o modelo (`tools/embed_model.js`). 2. Conferir o retrato: script usa `sp:` para missões e `s:` para construções no espaço, o modelo usa `sm:` e `sp:`; levar as raças. 3. Tirar o filtro `btuprx` em `planText`. 4. Pelo runner: `gate.py`, `tools/harness/probes/newkinds76.js` e k130 em 24 seeds.
Done when: gate PASS; mediana de k130 em 24 seeds sem piora contra o 7.4; 0 mortes; página sem travar.
Do NOT: usar o save do dono; sondas que mutam o jogo; editar `tables.js` à mão.
Ask me before: ligar `fullPlan` por padrão.

## After that
- 7.8 (seu save em `observeOnly`; pede sua aprovação antes).
- Depois: chegada aleatória dos anciões (BACKLOG item 2).

## Now
- 7.6 feito (`d09af4f`): o script executa `sm:`, `sp:`, `em:`, `tr:`, `am:um`, `ex:um`. Só chegam ao plano depois do 7.7. Itens do planeta Lua bloqueados. Testado só em jogo descartável.
- 7.5 feito: conversão de pasto, aqueduto e anfiteatro (estágio 2).
- PR1 (modelo e planner) fechado no 7.4b. `fullPlan` desligado; `kittens-auto.js` ainda embute o modelo antigo.
- k130: 378,5 anos em 24 seeds, 0 mortes (não remedido desde o 7.5).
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
