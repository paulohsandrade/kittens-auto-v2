# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-26 (divisão de trabalho testada, sem ganho; F3 planejada)

## Next step (read ONLY this section when /next runs)
Goal: F3.1 (BACKLOG 1): religião no modelo igual à do jogo (Solar Revolution com TT, epifania, Adore, Transcend). A F3 visa recursos de longo prazo (TT), não o tempo até 130.
Route: planner (opus)
Read first: `docs/ARCHITECTURE_V4.md` (seção 7, "Religião"); `tools/model/model.js` (grep `solar|faith|worship`); `../nuclear-unicorn/kittensgame/js/religion.js` 1549-1691.
Do:
1. Fórmulas no modelo, só no modo previsão.
2. Teste que compara com o jogo em Node, só leitura.
Done when: erro <= 0,5%, paridade com `sim.h` 0,0000%, 0 mortes.
Do NOT: reabrir a F1; o script clicar em Adore/Transcend nesta entrega.
Ask me before: mudar o que o script faz no jogo.

## After that
- BACKLOG 2 (outros defeitos do ano 109).
- F3.2 chaves Adore/Transcend (desligadas); F3.3 conselho "resetar agora ou esperar" (nunca clica); depois F4 a F7.

## Now
- F1 encerrada com previsão p90 9,8% (mediana 1,6%, 90 saves).
- Script 3.4.0: compra Unic. Pasture quando dá (não verificado com unicórnios; fora do modelo); filas por material, sobras e regras de trabalho (`LABOR`) desligadas, sem ganho.
- `laborplan.py` compara versões do script com replanejamento; use 24+ partidas (varia muito).
- Loader baixa o v2 da `main`. Replanejamento ligado por padrão.
- `plannervalue` 18/20, gate 3.4.0 fresh 41,75, late 61,0, 0 mortes.
- Não provado: cliques em mais de 1 save; painel e replanos no save real; `plannervalue` é otimista.
- Problema conhecido: o modelo às vezes congela (g48 y45) e pode pedir replano falso.
- Progresso salvo não ganha plano novo ao abrir, só nas revisões periódicas.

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
- BACKLOG 2 antes da F3?
- Cumprida a meta e sem escolha nova, o script segue jogando e espera (mesmo com Auto-Reset ligado)?
