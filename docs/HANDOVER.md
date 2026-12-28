# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-28 (F3.3b pronta: o modelo escolhe entre resetar e esperar)

## Next step (read ONLY this section when /next runs)
Goal: achar por que os gatinhos morrem de fome no save de 99 gatinhos (`g08_y200`), antes do resto do backlog (decisão do dono, 2026-12-28).
Route: planner (bug sem causa conhecida), com `quick` antes para juntar arquivos/linhas.
Fatos: `plannerbrowser.py --save tools/model/corpus/g08_y200.txt` dá 1a morte no inverno do ano 202 (k86, catnip 0); script 3.5.0: 70 mortes (`--script` = controle); 3.6.0: 60. Resultados: `tools/runner/results/f33c_ctrl_old.txt` e `f33c_browser3.txt`. Ainda não se sabe se é o script ou o teste (ex.: salto de 2 anos no ciclo 100, 20 ticks por ciclo).
Do: 1. Separar teste de script (rodar sem o salto e com o script desligado). 2. Se for o script, corrigir a segurança de catnip. 3. Pelo runner: o mesmo teste, `taptest.py` e `gate.py`.
Done when: causa explicada e 0 mortes no teste com `g08_y200`, gate PASS.
Do NOT: afrouxar o critério de 0 mortes; alterar o jogo para medir.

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
