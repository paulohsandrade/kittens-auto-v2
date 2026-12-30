# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-30

## Next step (read ONLY this section when /next runs)
Goal: passo 7.6 (BACKLOG item 1): o script executa espaço, embaixadas, trocas, embaixadores e exploradores.
Route: sonnet+quick.
Read first: `docs/BACKLOG.md` item 1; grep em `kittens-auto.js` por `purchase`, `convert`, `parsePlan`; grep em `tools/model/model.js` por `em:`, `tr:`, `am:`, `ex:`.
Do: 1. Pedir a aprovação do dono. 2. Executar os tipos novos (se não couber, separar espaço de comércio). 3. Um teste de clique por tipo (modelo: `tools/harness/probes/convert75.js`). 4. Pelo runner: `gate.py`. 5. `node tools/core/corerun.js --ticks 8000 --seed 1 --fast-core`.
Done when: um teste de clique por tipo passa; tipo desconhecido é pulado com aviso, nunca vira "craft"; itens do "Moon" bloqueados; gate PASS; 0 mortes.
Do NOT: usar o save do dono; sondas que mutam o jogo; ligar `fullPlan` por padrão; editar `tables.js` à mão.
Ask me before: começar (gasta recursos em ações novas).

## After that
- 7.7 (embutir o modelo), 7.8 (seu save; pede sua aprovação antes).
- Depois: chegada aleatória dos anciões (BACKLOG item 2).

## Now
- 7.5 feito: o script converte pasto, aqueduto e anfiteatro e compra o estágio 2 (`convert`/`buyTower`). Pasto e aqueduto só convertem com falta de energia. Teste em jogo descartável: 1 conversão cada, nenhuma sem comida ou armazenamento.
- PR1 (modelo e planner) fechado no 7.4b. `fullPlan` continua desligado; `kittens-auto.js` ainda embute o modelo antigo (`tools/embed_model.js`, manual).
- k130: 378,5 anos em 24 seeds, 0 mortes (não remedido desde o 7.5).
- Não provado no save real: conversão, botão Moon, energia 3.8.0, promoção, Adore/Transcend, painel, replano em mais de 1 save. "Congelamento" g48 y45: suspeita, não confirmada.

## Gotchas
- Trava `.claude/hooks/so_quick.py`: o chat principal não busca, não lê arquivo grande e não roda o runner; delegar ao `quick`.
- O jogo local é 1.6.1.11 e o script conhece 1.6.1.12: ações sem volta ficam travadas; teste precisa setar `game.telemetry.version`.
- Teste que rebaixa prédios precisa limpar `kgAuto.planner.hold` e `.seen` (parece venda do jogador).
- `phototest.py` "0 falhas" não olha valores: conferir a coluna "fora" em `docs/PHOTO_REPORT.md` (gerado; não editar à mão; está um pouco acima do limite de palavras).
- Fora de `relGame`, o `E` do modelo é nulo: proteger leituras novas.
- `gen.js`: item em `CALC` perde os efeitos da tabela (repor em `efeitos`, `model.js`).
- `trocar` usa `stk[0]`: teste direto precisa setá-lo antes.

## Open questions
- Nenhuma.
