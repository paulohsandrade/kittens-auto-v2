# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-26 (F1 encerrada pelo dono; próximo: planejar F3 a F7)

## Next step (read ONLY this section when /next runs)
Objetivo da F3 (dono): recursos de longo prazo, principalmente TT; não é reduzir o tempo até 130.
Goal: F3.1: religião no modelo igual à do jogo (Solar Revolution com TT, epifania, Adore, Transcend).
Route: planner (opus)
Read first: `docs/ARCHITECTURE_V4.md` (seção 7, "Religião"); `tools/model/model.js` (grep `solar|faith|worship`); `../nuclear-unicorn/kittensgame/js/religion.js` 1549-1691.
Do:
1. Fórmulas no modelo (só no modo previsão, sem quebrar a paridade com `sim.h`).
2. Teste que compara com o jogo em Node, só leitura.
3. Depois: F3.2 chaves Adore/Transcend (desligadas); F3.3 conselho "resetar agora ou esperar" (nunca clica).
Done when: fórmulas com erro <= 0,5%, paridade 0,0000%, 0 mortes.
Do NOT: reabrir a F1; o script clicar em Adore/Transcend nesta entrega.

## Now
- F1: encerrada com p90 9,8% (a 3.3.2 piorou a validação e foi revertida).
- Script 3.4.0: compra Unic. Pasture quando dá (não verificado com unicórnios; fora do modelo), painel com ordem de compra e tema. Filas por material/sobras desligadas (`settings.params.side`/`surplus`); tempo no máximo no jogo do ano 200: ferro 38%, ciência 25%, minerais 15%.
- Desde a 3.3.1 o modelo (previsão e planner) considera a liberação de estoque e conta repetidos da janela como o seguidor. Previsão nos 90 saves: p90 13,9% -> 9,8%, mediana 1,6%.
- `predict.js` joga com o `kittens-auto.js` atual, trocando só o plano do save.
- Loader baixa o v2 da `main`. Replanejamento ligado por padrão; quem já salvou a opção desligada no navegador precisa marcar "Replan in the background" uma vez.
- `plannervalue` 18/20, 0 mortes; gate 3.4.0 fresh 41,75, late 61,0.
- Não provado: cliques em mais de 1 save; painel e frequência dos replanos no save real; `plannervalue` replaneja sem passar tempo de jogo (otimista).
- Problema conhecido: o modelo às vezes congela (g48 y45: k37 por 600 anos) e pode pedir replano falso.
- Jogo que o seguidor mesmo construiu (progresso salvo) não ganha plano novo ao abrir, só nas revisões periódicas.

## Gotchas
- Versão nova do jogo suspende políticas ("game version differs"): comparar o código do site com o local e, se as regras não mudaram, atualizar `KNOWN_GAME` em `kittens-auto.js` (hoje 1.6.1.12; fonte local ainda 1.6.1.11).
- Medições usam o bônus de Eldermass de dezembro (+10 felicidade); `follow.js` aplica pela data real e `sim.h` assume (`hap0=10`). Depois de 31/12, ajustar.
- Interface do script 100% em inglês com os nomes do jogo; só Auto-Praise ligada por padrão.
- Trocar o plano no script: `node tools/embed_plan.js <plano>`.
- `follow.js` usa o núcleo por caminho fixo `D:/claude-projects/kittens-auto-v2/tools/core/` e grava `.log` ao lado do plano.
- O plano lista `fascism` mas não a `factory` que ele exige.
- C++: `C:\msys64\ucrt64\bin\g++.exe` (o `fase1.py` compila sozinho).
- `HOW_V2_WORKS.md` está em `docs/failed attempts/` (acima do tamanho); o Mapa do CLAUDE.md aponta o caminho antigo.

## Open questions
- Cumprida a meta e sem escolha nova, o script segue jogando e espera (mesmo com Auto-Reset ligado)?
