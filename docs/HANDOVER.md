# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-28; food() corrigido (script 3.6.1); próximo: medir os defeitos do ano 109

## Next step (read ONLY this section when /next runs)
Goal: medir quantos anos até k130 cada defeito do ano 109 custa, antes de corrigir (BACKLOG 1).
Route: sonnet+quick
Read first: `kittens-auto.js` (grep `trade|leader|promot|barn|warehouse|HOUSES`); `tools/harness/relax_script.py`; `tools/harness/queuevalue.py` (início).
Do: 1. Para cada defeito (recursos parados no limite, trocas só com zebras, líder nunca promovido, poucos armazéns/casas), confirmar no código se ainda acontece. 2. Fazer uma variante por defeito sem mudar o padrão. 3. Pelo runner, comparar até k130 com 8 seeds; repetir com 24 as que ganharem.
Done when: tabela com anos ganhos por defeito e 0 mortes em todas as partidas.
Do NOT: ligar nada por padrão; alterar o jogo para medir; reusar `before.js` velho (recriar com `git show main:kittens-auto.js`).
Ask me before: ligar qualquer variante; incluir outro defeito.

## After that
- BACKLOG 2 (F4 a F7).

## Now
- F3 concluída. Script 3.6.1: `food()` usa os multiplicadores e o consumo do próprio jogo; `cons` bate 0,00% nas 4 estações, também com aba escondida, 0 mortes.
- Até k130 (24 seeds): 396,1 anos contra 394,0 do 3.6.0 (dentro do ruído).
- O painel mostra o conselho de reset (`resetAdvice`, TT alvo `resetTT` 5; desde 71 gatinhos, a cada 5 anos) e nunca reseta.
- O conselho supõe o Adore à mão (decisão do dono): com a regra de Adore do script o TT fica em 0.
- 20 saves do ano 300: nunca "resetar agora"; falta um caso em que o certo seja resetar.
- Adore e Transcend com chaves desligadas (só sugere).
- Não provado: Adore/Transcend e o painel no save real; cliques do replano em mais de 1 save.
- O modelo às vezes congela (g48 y45) e pode pedir replano falso.

## Gotchas
- Versão nova do jogo: se as regras não mudaram, atualizar `KNOWN_GAME` em `kittens-auto.js` (hoje 1.6.1.12).
- Medições: Eldermass de dezembro (`hap0=10`); após 31/12, ajustar.
- Interface em inglês. Testes das chaves precisam de `tap: 1`.
- `embed_model.js` leva o modelo ao script: conferir os replanos.
- `follow.js` usa caminho fixo `D:/claude-projects/kittens-auto-v2/tools/core/`.
- plannerbrowser: o gancho guarda só o 1º setInterval; PASS exige todos os ciclos. Flags: `--hidden`, `--check`, `--no-jump`, `--off`, `--trace`.
- `relax_script.py [n]`: antes (`saves/local/relax/before.js`) x atual, até k130.

## Open questions
- BACKLOG 1 antes do BACKLOG 2 (F4)?
