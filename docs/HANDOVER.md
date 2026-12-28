# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-28; fome no inverno era erro do teste; próximo: food()

## Next step (read ONLY this section when /next runs)
Goal: corrigir `food()` do script para usar a produção real de catnip (BACKLOG 1).
Route: sonnet+quick
Read first: `kittens-auto.js` ~L210-285 (`food`, `farmers`, `houseUnsafe`) e grep `foodMargin|foodOK`; `calcResourcePerTick` em `../nuclear-unicorn/kittensgame/game.js` (~L3666); `tools/harness/plannerbrowser.py`.
Do: 1. Confirmar no jogo quais multiplicadores valem para campos e fazendeiros (suspeita: paragon, revolução solar, poluição). 2. Corrigir `base` e `perF`. 3. Com `--trace FROM-TO` (só leitura), conferir `cons` contra o consumo real nas 4 estações. 4. Testar aba escondida (script 1x a cada 60 s; falta a opção no teste). 5. Pelo runner: plannerbrowser com g08_y200 e g07_y100, `taptest.py`, `gate.py`, benchmark até k130.
Done when: `cons` bate com o jogo nas 4 estações, 0 mortes (também na aba escondida), gate PASS, benchmark não piora.
Do NOT: afrouxar o 0 mortes; alterar o jogo para medir.
Ask me before: mudar a estratégia do jogo além da segurança de catnip.

## After that
- BACKLOG 2 (defeitos do ano 109); BACKLOG 3 (F4 a F7).

## Now
- F3 concluída. Script 3.6.0: o painel mostra o conselho de reset (chave `resetAdvice`, TT alvo `resetTT` 5; desde 71 gatinhos, a cada 5 anos) e nunca reseta.
- O conselho supõe o Adore à mão (decisão do dono): com a regra de Adore do script o TT fica em 0.
- 20 saves do ano 300: nunca "resetar agora"; falta um caso em que o certo seja resetar.
- Adore e Transcend com chaves desligadas (só sugere).
- Não provado: Adore/Transcend e o painel no save real; cliques do replano em mais de 1 save.
- O modelo às vezes congela (g48 y45) e pode pedir replano falso.
- Fome no g08_y200 era erro do teste (plannerbrowser.py): 0 mortes no g08 (60 min e 120 min sem salto) e no g07. Testes de navegador antigos (inclusive F3.3c) só cobriam uns 20 ciclos do script; maior bloqueio agora 17-21 ms.
- food() subestima a produção (usa 28.3 onde o real é ~76.6 no g08); nenhuma morte vista, menor estoque 1494.

## Gotchas
- Versão nova do jogo: se as regras não mudaram, atualizar `KNOWN_GAME` em `kittens-auto.js` (hoje 1.6.1.12).
- Medições: Eldermass de dezembro (`hap0=10`); após 31/12, ajustar.
- Interface em inglês. Testes das chaves precisam de `tap: 1`.
- `embed_model.js` leva o modelo ao script: conferir os replanos.
- `follow.js` usa caminho fixo `D:/claude-projects/kittens-auto-v2/tools/core/`.
- plannerbrowser: o gancho guarda só o 1º setInterval; PASS exige todos os ciclos do script. Flags de diagnóstico: --no-jump, --off, --trace.

## Open questions
- BACKLOG 2 antes do BACKLOG 3 (F4)?
