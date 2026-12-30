# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-30

## Next step (read ONLY this section when /next runs)
Goal: passo 7.5 (BACKLOG item 1, começa o PR2): o script compra em estágio 2 e converte pasto, aqueduto e anfiteatro.
Route: sonnet+quick.
Read first: `docs/BACKLOG.md` item 1; grep em `kittens-auto.js` por `stage`, `observeOnly` e a função de compra de prédios; grep em `tools/model/model.js` por `stages` (regras do 7.1).
Do: 1. Fazer o script executar compra em estágio 2 e a conversão (converter apaga os prédios atuais do tipo: só converter com comida e armazenamento suficientes). 2. Testar no jogo de teste (cópia descartável). 3. Pelo runner: `gate.py`. 4. `node tools/core/corerun.js --ticks 8000 --seed 1 --fast-core`.
Done when: no jogo de teste cada conversão acontece uma vez; não converte sem comida e armazenamento suficientes; gate PASS; 0 mortes.
Do NOT: usar o save do dono; sondas que mutam o jogo; ligar `fullPlan` por padrão; editar `tables.js` à mão.
Ask me before: qualquer ação nova além da conversão (já aprovada: converte sozinho, com as travas).

## After that
- 7.6 (executar os demais tipos; pede sua aprovação antes), 7.7 (embutir o modelo), 7.8 (seu save; pede sua aprovação antes).
- Depois: chegada aleatória dos anciões (BACKLOG item 2).

## Now
- PR1 (modelo e planner) fechado no 7.4b. Tudo atrás de `relGame`/`fullPlan`; o retrato do script não leva as raças, então o jogo real não muda.
- Com `fullPlan` os 2 saves g48 chegam a 130 gatinhos (410 e 282 anos). 327 saves sem falha, 0 fora, modelparity 0%; speed 130 gatinhos no ano 406,3 em 120,9 ms.
- k130: 378,5 anos em 24 seeds, 0 mortes (não remedido; o script não mudou). `kittens-auto.js` ainda embute o modelo antigo (`tools/embed_model.js`, manual).
- Não provado no save real: botão Moon, energia 3.8.0, promoção, Adore/Transcend, painel, replano em mais de 1 save. "Congelamento" g48 y45: não há save do ano 45; o travamento com `fullPlan` (já corrigido) é o suspeito, não confirmado.

## Gotchas
- Trava `.claude/hooks/so_quick.py`: o chat principal não busca, não lê arquivo grande e não roda o runner; delegar ao `quick`.
- `phototest.py` "0 falhas" não olha valores: conferir a coluna "fora" em `docs/PHOTO_REPORT.md` (gerado; não editar à mão; está um pouco acima do limite de palavras).
- Fora de `relGame`, o `E` do modelo é nulo: proteger leituras novas.
- `gen.js`: item em `CALC` perde os efeitos da tabela (repor em `efeitos`, `model.js`).
- `trocar` usa `stk[0]`: teste direto precisa setá-lo antes.

## Open questions
- Nenhuma.
