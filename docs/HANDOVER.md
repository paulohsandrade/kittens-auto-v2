# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-30

## Next step (read ONLY this section when /next runs)
Goal: passo 7.4 (BACKLOG item 1): planner escolhe entre todos os itens no tempo limite; achar o congelamento (g48 y45). Este passo abre o PR1.
Route: sonnet+quick; planner (opus) só se o congelamento não sair em 2 rodadas.
Read first: `tools/model/speed.js`, `tools/model/plannertime.js`, `tools/model/planner.js` (`fullPlan`, `adapt`, `variants`); `docs/PLAN.md` linha 82 (g48 y45).
Do: 1. quick: `grep -n "congel\|tempo\|timeLimit" tools/model/planner*.js tools/model/speed.js`. 2. Achar o congelamento em g48 y45 (`tools/harness/speed.py`, pelo runner). 3. Todo tipo de item vira candidato com `fullPlan`; o que não couber vai para "não modelado" em `docs/GAME_KNOWLEDGE.md`. 4. Pelo runner: `embassytest.py`, `phototest.py`, `modelparity.py`, k130 em 24 seeds (`ka.py`, ver `--help`).
Done when: todo tipo é candidato ou "não modelado"; `speed.js` no limite sem congelar; k130 em 24 seeds não pior que 378,5 anos; 0 mortes; com `fullPlan` desligado o plano é igual ao de hoje.
Do NOT: mudar o script embutido (`kittens-auto.js`); editar `tables.js` à mão (é gerado); ligar `fullPlan` por padrão.
Ask me before: mudar o que o script faz no jogo real.

## After that
- 7.5 a 7.8 (PR2, script executa). 7.6 e 7.8 pedem sua aprovação antes.
- Depois: chegada aleatória dos anciões (BACKLOG item 2).

## Now
- Prontos atrás de `relGame`: blocos 1 a 6 e passos 7.1 e 7.2. 327 saves sem falha, 101 valores sem fora, modelparity 0%, 0 mortes.
- 7.3a-e: o modelo executa `em:raça`, `tr:<raça>`, `am:um` e `ex:um`; o planner, com `fullPlan`, insere embaixadas, trocas e embaixadores. O planner não converte; envia exploradores (`ex:um`) só quando a raça é certa (nagas/zebras/spiders/dragons pela condição, ou a última das três), só com fullPlan; o que as zebras liberam não é modelado. Embaixador não ganhou tempo na cena; o retrato do script não leva as raças, então o jogo real não muda.
- k130: 378,5 anos em 24 seeds, 0 mortes (não remedido). `kittens-auto.js` ainda embute o modelo antigo (`tools/embed_model.js`, manual).
- Não provado no save real: botão Moon, energia 3.8.0, promoção, Adore/Transcend, painel, replano em mais de 1 save. Modelo às vezes congela (g48 y45).

## Gotchas
- Trava `.claude/hooks/so_quick.py`: o chat principal não busca, não lê arquivo grande e não roda o runner; delegar ao `quick`.
- `phototest.py` "0 falhas" não olha valores: conferir a coluna "fora" em `docs/PHOTO_REPORT.md` (gerado; não editar à mão).
- Fora de `relGame`, o `E` do modelo é nulo: proteger leituras novas.
- `gen.js`: item em `CALC` perde os efeitos da tabela (repor em `efeitos`, `model.js`).
- `trocar` usa `stk[0]`: teste direto precisa setá-lo antes.

## Open questions
- Nenhuma.
