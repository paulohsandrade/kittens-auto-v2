# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-30

## Next step (read ONLY this section when /next runs)
Goal: passo 7.4b (BACKLOG item 1): com `fullPlan`, o plano campeão volta a chegar a 130 gatinhos nos saves g48. Fecha o PR1.
Route: planner (opus).
Read first: `tools/model/stall.js`, `tools/model/planner.js` (`withRequirements`, `items`, `adapt`), `tools/model/model.js` (`open`, `feasible`, `avancar`; grep).
Do: 1. Rodar `bash tools/runner/run.sh p74b-stall "python tools/harness/stall.py" 170 40` (stall.js agora só faz o diagnóstico: onde o plano trava). 2. Achar por que, com relGame, k para em 61 (g48_y25) e 84 (g48_y200): basílica e silos inviáveis; strenghtenBuild, titaniumWarehouses, concreteWarehouses, metalurgy, alloySaw, crossbow, mansion bloqueados. 3. Corrigir. 4. Pelo runner: `embassytest.py`, `phototest.py`, `modelparity.py`, `speed.py`, k130 em 24 seeds (ver `ka.py bench --help`; comando exato a confirmar).
Done when: o plano adaptado chega a 130 nos saves g48 com `fullPlan`; k130 em 24 seeds não pior que 378,5 anos; 0 mortes; sem `fullPlan` o plano não muda.
Do NOT: mudar `kittens-auto.js`; editar `tables.js` à mão; ligar `fullPlan` por padrão.
Ask me before: mudar o que o script faz no jogo real.

## After that
- 7.5 a 7.8 (PR2, script executa). 7.6 e 7.8 pedem sua aprovação antes.
- Depois: chegada aleatória dos anciões (BACKLOG item 2).

## Now
- Prontos atrás de `relGame`: blocos 1 a 6 e passos 7.1 e 7.2. 327 saves sem falha, 101 valores sem fora, modelparity 0%, 0 mortes.
- 7.3a-e: o modelo executa `em:raça`, `tr:<raça>`, `am:um` e `ex:um`; o planner, com `fullPlan`, insere embaixadas, trocas, embaixadores e exploradores. O retrato do script não leva as raças, então o jogo real não muda.
- 7.4a: com `fullPlan` o planner insere qualquer tipo de item com o pré-requisito junto. speed: 130 gatinhos no ano 406,3 em 121,5 ms.
- k130: 378,5 anos em 24 seeds, 0 mortes (não remedido). `kittens-auto.js` ainda embute o modelo antigo (`tools/embed_model.js`, manual).
- Não provado no save real: botão Moon, energia 3.8.0, promoção, Adore/Transcend, painel, replano em mais de 1 save. "Congelamento" g48 y45: não há save do ano 45; o travamento com `fullPlan` é o suspeito, não confirmado.

## Gotchas
- Trava `.claude/hooks/so_quick.py`: o chat principal não busca, não lê arquivo grande e não roda o runner; delegar ao `quick`.
- `phototest.py` "0 falhas" não olha valores: conferir a coluna "fora" em `docs/PHOTO_REPORT.md` (gerado; não editar à mão; está um pouco acima do limite de palavras).
- Fora de `relGame`, o `E` do modelo é nulo: proteger leituras novas.
- `gen.js`: item em `CALC` perde os efeitos da tabela (repor em `efeitos`, `model.js`).
- `trocar` usa `stk[0]`: teste direto precisa setá-lo antes.

## Open questions
- Nenhuma.
