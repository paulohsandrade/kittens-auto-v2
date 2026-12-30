# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-30

## Next step (read ONLY this section when /next runs)
Goal: passo 7.8 (BACKLOG item 1): provar comércio/embaixadas do plano completo com um save atual e fazer o dono revisar em `observeOnly`.
Route: sonnet+quick.
Read first: `docs/BACKLOG.md` item 7.8; `tools/model/reader.js` linhas 48-62 (`racas`); `kittens-auto.js` 2258-2266 (`embassies`) e 2314-2337 (`mutate`); `tools/model/embassytest.js`; `tools/harness/plannerbrowser.py` (`--full-plan`).
Do: 1. Em jogo descartável, ler o snapshot de `tools/harness/saves/pc-s2-y300.txt` pelo reader e rodar `embassies(snap)`: deve sair `tr:` (3 raças abertas). 2. Se sair, rodar o job com `fullPlan` nesse snapshot e contar se `em:`/`tr:` foram testados e aceitos ou não. 3. Explicar ao dono e pedir a revisão com "Observe only" marcado.
Done when: comércio/embaixadas testados (ou a falha explicada); dono revisa o plano.
Do NOT: sondas que mutam o jogo; editar `tables.js` à mão; concluir "funciona" só porque nenhum erro apareceu.
Ask me before: usar o save do dono (muda o jogo real) e ligar `fullPlan` por padrão.

## After that
- Chegada aleatória dos anciões (BACKLOG item 2).
- Placar da campanha (BACKLOG item 3).

## Now
- 7.8 parcial: gate PASS; 4 saves replanejaram com 0 erros e 0 itens desconhecidos, com e sem `fullPlan` (teste `--full-plan`). Falta a revisão do dono.
- O modelo do 7.7 JÁ está na `main`: o loader o entrega ao jogo real. `observeOnly` vem desligado; o dono deve marcar "Observe only (no actions)" para revisar.
- `fullPlan` desligado no script (nada o liga). Em Node, itens de espaço entraram em alguns planos; embaixadas vieram vazias porque o corpus é anterior aos campos de raças. No navegador, nenhum `sm:`/`sp:`/`em:`/`tr:` no plano: motivo não conhecido.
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

## Open questions
- Nenhuma.
