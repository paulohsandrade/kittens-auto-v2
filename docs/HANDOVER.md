# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-28 (F3.3b pronta: o modelo escolhe entre resetar e esperar)

## Next step (read ONLY this section when /next runs)
Goal: F3.3c (BACKLOG 1): mostrar o conselho de reset no painel do script, sem nunca clicar.
Route: sonnet+quick
Read first: `docs/plans/f3.3-reset.md`; `tools/model/reset.js`; `tools/embed_model.js`; `tools/model/taptest.js`; `tools/harness/taptest.py`; grep `Worker|replan|state.hint|transcend` em `kittens-auto.js`.
Do:
1. `embed_model.js` leva `reset.js`; Worker com mensagem `type:'reset'` em fatias; linha própria no painel (em inglês, sem usar `state.hint`); TT alvo ajustável (padrão 5); dizer o que falta comprar e quando fazer o "Adore de TT"; recalcular a cada 5 anos de jogo.
2. Casos novos no `taptest` (espiões em `reset`/`resetAutomatic`/`_resetInternal` = 0); replanos iguais.
3. Pelo runner: `python tools/harness/taptest.py` e `python tools/harness/gate.py`.
Done when: o painel mostra o conselho, 0 cliques de reset, 0 mortes, gate PASS.
Do NOT: resetar; comprar Apocrypha/Transcendence; alterar o jogo para medir; reabrir a F1.
Ask me before: mudar o que o script faz no jogo ou usar o modelo novo no replanejamento.

## After that
- BACKLOG 2 (outros defeitos do ano 109); depois F4 a F7.

## Now
- F3.3b: `advise()` em `tools/model/reset.js` (fora do script): 19/20 melhor que "sempre aos 130"; nos 20 saves do ano 300 nunca mandou "resetar agora" (esperar 18, tanto faz 1, sem conselho 1).
- Falta um caso em que o certo seja resetar; "sempre aos 130" quase nunca junta fé, então o critério é fraco.
- Com a regra de Adore do script, o TT fica em 0 na previsão; o conselho supõe o Adore à mão (decisão do dono). TT alvo suposto: 5.
- Script 3.5.0: Adore e Transcend com chaves desligadas (só sugere). Replanejamento ligado. Loader baixa o v2 da `main`.
- Não provado: Adore/Transcend e o painel no save real; cliques do replano em mais de 1 save; Unic. Pasture com unicórnios.
- O modelo às vezes congela (g48 y45) e pode pedir replano falso.

## Gotchas
- Versão nova do jogo suspende políticas: se as regras não mudaram, atualizar `KNOWN_GAME` em `kittens-auto.js` (hoje 1.6.1.12).
- Medições usam o Eldermass de dezembro (`sim.h` assume `hap0=10`); depois de 31/12, ajustar.
- Interface do script em inglês; só Auto-Praise ligada por padrão. Testes das chaves precisam de `tap: 1` nas settings.
- `embed_model.js` leva `model.js` e `planner.js` ao script: conferir se os replanos não mudam.
- `follow.js` usa caminho fixo `D:/claude-projects/kittens-auto-v2/tools/core/`.
- `HOW_V2_WORKS.md` está em `docs/failed attempts/`.

## Open questions
- BACKLOG 2 antes do resto da F3.3?
