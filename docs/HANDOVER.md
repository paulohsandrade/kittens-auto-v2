# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-28 (F3.2 pronta: Adore e Transcend no script, chaves desligadas)

## Next step (read ONLY this section when /next runs)
Goal: F3.3 (BACKLOG 1): o script aconselha "resetar agora ou esperar" (nunca clica). A F3 visa TT, não o tempo até 130.
Route: planner (opus) para o desenho; depois sonnet+quick
Read first: `docs/ARCHITECTURE_V4.md` seções 4, 7 (Religião e reset) e 10 "F3"; `tools/model/model.js` (grep `resetEpiphany|religion`); `tools/model/planner.js` (grep `score|AS_BEFORE`).
Do:
1. Desenhar a conta: valor de resetar agora x esperar (paragon, epifania, TT), em 2 partidas no modelo. Medir antes o ruído do modelo: na F3.2 ele foi maior que a diferença a medir.
2. Sugestão no painel com motivo e ganho; nenhum clique.
3. Teste em Node; `taptest.py` e `gate.py` pelo runner.
Done when: sequência de 2 partidas no modelo melhor que "resetar sempre aos 130" em ≥ 80% de 20 casos; 0 cliques, 0 mortes, gate PASS.
Do NOT: resetar; alterar o jogo para medir; reabrir a F1.
Ask me before: mudar o que o script faz no jogo ou usar o modelo novo no replanejamento.

## After that
- BACKLOG 2 (outros defeitos do ano 109).
- Depois F4 a F7.

## Now
- Script 3.5.0: Adore e Transcend com chaves desligadas (só sugere no painel); com as duas e Praise ligadas, faz Transcend → Adore → Praise, com cópia do save antes. `taptest.py` 10/10, religião 0,0000%, gate PASS (fresh 41,75, late 61,0), 0 mortes.
- Adore: no máximo 1 por ano; ganho calculado pelas fórmulas de religião (a simulação completa oscilava mais que a diferença).
- Replanejamento ligado e igual ao de antes (`AS_BEFORE` em `planner.js`); filas por material, sobras e `LABOR` desligadas.
- Loader baixa o v2 da `main`.
- Não provado: Adore/Transcend e o painel no save real; cliques do replano em mais de 1 save; Unic. Pasture com unicórnios.
- O modelo às vezes congela (g48 y45) e pode pedir replano falso.

## Gotchas
- Versão nova do jogo suspende políticas: se as regras não mudaram, atualizar `KNOWN_GAME` em `kittens-auto.js` (hoje 1.6.1.12).
- Medições usam o Eldermass de dezembro (`sim.h` assume `hap0=10`); depois de 31/12, ajustar.
- Interface do script em inglês; só Auto-Praise ligada por padrão. Testes das chaves precisam de `tap: 1` nas settings.
- `embed_model.js` leva `model.js` e `planner.js` ao script: conferir se os replanos não mudam.
- `follow.js` usa caminho fixo `D:/claude-projects/kittens-auto-v2/tools/core/`.
- `HOW_V2_WORKS.md` está em `docs/failed attempts/` (acima do tamanho).

## Open questions
- BACKLOG 2 antes da F3.3?
- Cumprida a meta e sem escolha nova, o script segue jogando e espera (mesmo com Auto-Reset ligado)?
