# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-25 (V3.5 verificada; vai para a main com replanejamento desligado)

## Next step (read ONLY this section when /next runs)
Goal: pôr o v2 no jogo real do dono em "Observe only" (BACKLOG 1).
Route: sonnet+quick
Read first: `loader.user.js`; `kittens-auto.js` (grep `DEFAULTS =|observeOnly`); `tools/harness/observetest.py`.
Do:
1. Ver o que o loader baixa hoje e como o v2 começa num navegador sem configuração (script desligado).
2. Apontar o loader para `kittens-auto.js` do v2 na `main`; `replan` segue desligado.
3. `observetest.py` e o teste rápido pelo runner; escrever ao dono, em português, os passos no Tampermonkey.
Done when: o loader baixa o v2, `observetest.py` dá 0 ações e o dono confirma o painel no jogo.
Do NOT: ligar replanejamento ou ações por padrão; rodar 2 jobs pesados juntos.
Ask me before: mudar o loader (e pedir que o dono guarde uma cópia do save antes).

## After that
- F2 (BACKLOG 2): fechar 80% de ganho do replanejamento antes de ligar por padrão. F1 (BACKLOG 3): p90 da previsão. Depois F3.

## Now
- F0 e F1/F2 parciais (`9d8547c`): 0 mortes; gate late 61,5; replanejamento pronto mas desligado.
- Veredito V3.5: replan ganha em 15/20 (meta 80%), extra mediano -4,1%; previsão +50 p90 7,7% (meta 6%); fallback 2,1-3,2 ms; navegador 60 min ok.
- Não provado: cliques em mais de 1 save; painel visto por uma pessoa; fallback sem Worker quase só mantém o plano atual; o modelo ignora política bloqueada; `plannervalue` replaneja sem passar tempo de jogo (otimista).
- Jogo que o seguidor mesmo construiu (progresso salvo) não ganha plano novo ao abrir, só nas revisões periódicas.

## Gotchas
- Medições usam o bônus de Eldermass de dezembro (+10 felicidade); `follow.js` aplica pela data real e `sim.h` assume (`hap0=10`). Depois de 31/12, ajustar.
- Interface do script (painel, alertas, motivos) 100% em inglês com os nomes visíveis no jogo; só Auto-Praise ligada por padrão.
- Trocar o plano no script: `node tools/embed_plan.js <plano>`.
- `follow.js` usa o núcleo por caminho fixo `D:/claude-projects/kittens-auto-v2/tools/core/` e grava `.log` ao lado do plano.
- O plano lista `fascism` mas não a `factory` que ele exige.
- C++: `C:\msys64\ucrt64\bin\g++.exe` (o `fase1.py` compila sozinho).
- `HOW_V2_WORKS.md` está em `docs/failed attempts/` (acima do tamanho); o Mapa do CLAUDE.md aponta o caminho antigo.

## Open questions
- Cumprida a meta e sem escolha nova, o script segue jogando e espera (mesmo com Auto-Reset ligado)?
- "Metaphysics Target" pode vir pré-selecionado no começo, esperando só o OK?
- O dono tem saves de meio e fim de jogo para testes?
