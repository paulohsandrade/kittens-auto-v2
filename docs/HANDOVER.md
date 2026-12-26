# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-25 (3.3.0: liberar estoque segurado)

## Next step (read ONLY this section when /next runs)
Goal: F1: a previsão de +50 anos chegar a p90 <= 6% (hoje 7,7%; BACKLOG 1).
Route: planner (opus)
Read first: `docs/ARCHITECTURE_V4.md` (grep `F1|socorro`, seção 9); `docs/CHANGELOG.md` (linhas `07e5dfc` e `9d8547c`); `tools/model/` (grep `socorro|bad`).
Do:
1. Achar o que causa o erro da faixa `bad` (11,1%) e ver se a regra `socorro` ajuda (sem calibrar o p90 foi 6,2%).
2. Corrigir e medir a previsão nos 90 saves pelo runner, 1 job por vez.
Done when: mediana <= 3% e p90 <= 6%, paridade mantida, 0 mortes.
Do NOT: mexer no jogo para medir; rodar 2 jobs pesados juntos.
Ask me before: mudar outra ação padrão.

## After that
- F3 a F7 (BACKLOG 2).
- Regra de liberar estoque no modelo do planner (BACKLOG 3).

## Now
- Script 3.3.0: item em espera libera metade do que será reposto (130 gatinhos: 392,8 contra 408,8, 8 seeds). O planner ainda não considera essa regra.
- Loader baixa o v2 da `main`. Replanejamento ligado por padrão; quem já salvou a opção desligada no navegador precisa marcar "Replan in the background" uma vez.
- `plannervalue` 18/20, 0 mortes; gate fresh 40,5, late 62,5.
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
