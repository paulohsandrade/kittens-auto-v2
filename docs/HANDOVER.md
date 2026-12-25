# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-25 (v2 no jogo real do dono em "Observe only")

## Next step (read ONLY this section when /next runs)
Goal: F2: o replanejamento ganhar em 80% dos saves antes de ligar por padrão (BACKLOG 1).
Route: planner (opus)
Read first: `docs/ARCHITECTURE_V4.md` (grep `F2`, seção 9); `docs/CHANGELOG.md` (linha `9d8547c`); `kittens-auto.js` (grep `adopt|replan`).
Do:
1. Achar por que o replan perde 1-3 gatinhos em jogos travados perto de 57.
2. Corrigir e rodar `plannervalue` e `plannerclicks.py` pelo runner, 1 job por vez.
Done when: replan ganha em >= 16/20 saves com 0 mortes.
Do NOT: ligar replanejamento por padrão antes da meta; rodar 2 jobs pesados juntos.
Ask me before: ligar o replanejamento ou qualquer ação por padrão.

## After that
- F1 (BACKLOG 2): p90 da previsão (7,7%, meta 6%). Depois F3 a F7 (BACKLOG 3).

## Now
- Loader baixa o v2 da `main`; o dono viu o painel no jogo (usar "Observe only"; replan desligado).
- F0 e F1/F2 parciais (`9d8547c`): 0 mortes; gate late 61,5.
- Veredito V3.5: replan ganha em 15/20 (meta 80%), extra mediano -4,1%; previsão +50 p90 7,7%; fallback 2,1-3,2 ms; navegador 60 min ok.
- Não provado: cliques em mais de 1 save; o que o painel mostra no save real; fallback sem Worker quase só mantém o plano atual; o modelo ignora política bloqueada; `plannervalue` replaneja sem passar tempo de jogo (otimista).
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
