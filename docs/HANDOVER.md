# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-28 (F3.3a pronta: fórmulas do reset no modelo)

## Next step (read ONLY this section when /next runs)
Goal: F3.3b (BACKLOG 1): escolher no modelo entre "resetar agora" e "esperar" e provar em 20 casos.
Route: sonnet+quick
Read first: `docs/plans/f3.3-reset.md`; `tools/model/reset.js`; `tools/model/resettest.js`; `tools/harness/resettest.py`.
Do:
1. `advise()` em `reset.js` e modo `cases` nos dois testes, como no desenho (conta, critérios C1/C2, janelas 20/24/26 para escolher e 22/30 para julgar).
2. Rodar pelo runner: `python tools/harness/resettest.py cases`.
Done when: E (fé acumulada, TT incluído) maior que "sempre resetar aos 130" em >= 16/20 (congelado conta como falha); 0 mortes.
Do NOT: resetar; alterar o jogo para medir; pôr no script (é a F3.3c); reabrir a F1.
Ask me before: mudar o que o script faz no jogo ou usar o modelo novo no replanejamento.

## After that
- F3.3c: painel e testes (0 cliques, 0 mortes, gate PASS).
- BACKLOG 2 (outros defeitos do ano 109); depois F4 a F7.

## Now
- F3.3a: `tools/model/reset.js` (fora do script): karma/paragon iguais ao jogo (9644 comparações), Worship 200→300 erro mediano 4,5%, ruído mediano 12 anos (máx. 226), resposta clara em 14/20.
- Com a regra de Adore do script, o TT fica em 0 na previsão; o conselho supõe o Adore à mão (decisão do dono). TT alvo suposto: 5.
- Script 3.5.0: Adore e Transcend com chaves desligadas (só sugere). Replanejamento ligado e igual ao de antes. Loader baixa o v2 da `main`.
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
- Cumprida a meta e sem escolha nova, o script segue jogando e espera (mesmo com Auto-Reset ligado)?
