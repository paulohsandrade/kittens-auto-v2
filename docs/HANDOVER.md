# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-26 (3.4.0: pastagem, ordem de compra, tema; F1 segue aberta)

## Next step (read ONLY this section when /next runs)
Goal: F1 (BACKLOG 1): previsão de +50 anos com p90 <= 6% (hoje 9,8% na validação).
Route: planner (opus)
Read first: `tools/model/model.js` (grep `dedup|release|need`); `tools/model/predict.js`; `tools/harness/modelpredict.py`; `docs/EXPERIMENTS.md` (topo).
Do:
1. Só com saves de treino, achar por que vilas antigas de prestígio param com estoques cheios (g20_y200: modelo 69, jogo 86; ver se é o congelamento do g48).
2. Uma correção por vez, cada uma com causa comprovada; separar uma parte do treino para conferir antes de olhar a validação.
3. `python tools/harness/modelpredict.py --split train` e, só no fim, `--split val`; `modelparity.py`; `tools/embed_model.js`; `gate.py`.
Done when: mediana <= 3% e p90 <= 6% na validação, paridade 0,0000%, 0 mortes.
Do NOT: reaplicar as 4 correções da 3.3.2 em bloco; ajustar olhando a validação; mudar o modelo fora do modo previsão (quebra a paridade com `sim.h`); rodar 2 jobs pesados juntos.
Ask me before: mudar a meta ou como ela é medida (vilas com 10-15 gatinhos: 1 gatinho = 9% de erro).

## After that
- F3 a F7 (BACKLOG 2).

## Now
- F1: a 3.3.2 melhorou o treino (p90 7,7%) e piorou a validação (10,7%); revertida.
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
