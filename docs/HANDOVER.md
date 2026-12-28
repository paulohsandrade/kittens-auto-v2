# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-28 (F3.1 pronta: religião no modelo)

## Next step (read ONLY this section when /next runs)
Goal: F3.2 (BACKLOG 1): o script sabe fazer Adore e Transcend, com as duas chaves desligadas (desligadas = só sugere, com motivo e ganho). A F3 visa TT, não o tempo até 130.
Route: sonnet+quick
Read first: `docs/ARCHITECTURE_V4.md` seção 7 "Religião" e seção 8; `tools/model/model.js` (grep `religion|adore|transcend`); `kittens-auto.js` (grep `TOGGLES|praise|MODEL-BEGIN`).
Do:
1. Antes de codar, perguntar ao dono se o modelo novo pode entrar no script (`node tools/embed_model.js`).
2. Regras do TAP com as chaves; cópia do save antes de Adore/Transcend; sugestão no painel.
3. Teste em Node: saves de teste com Apocrypha/Transcendence (nenhum dos 300 tem); `python tools/harness/religiontest.py` e `gate.py` pelo runner.
Done when: chaves desligadas = 0 cliques; ligadas no teste = segue as regras da seção 7; paridade 0,0000%, gate PASS, 0 mortes.
Do NOT: ligar chave por padrão; alterar o jogo para medir; reabrir a F1.
Ask me before: mudar o que o script faz no jogo.

## After that
- BACKLOG 2 (outros defeitos do ano 109).
- F3.3 conselho "resetar agora ou esperar" (nunca clica); depois F4 a F7.

## Now
- F3.1: religião do jogo no modelo (só previsão); `religiontest.py` e paridade 0,0000%; previsão +50 p90 9,8%, mediana 1,6%, 0 mortes. NÃO está no `kittens-auto.js`.
- Script 3.4.0 (gate fresh 41,75, late 61,0): replanejamento ligado; filas por material, sobras e `LABOR` desligadas.
- Loader baixa o v2 da `main`.
- Não provado: cliques em mais de 1 save; painel e replanos no save real; Unic. Pasture com unicórnios.
- O modelo às vezes congela (g48 y45) e pode pedir replano falso.

## Gotchas
- Versão nova do jogo suspende políticas: se as regras não mudaram, atualizar `KNOWN_GAME` em `kittens-auto.js` (hoje 1.6.1.12).
- Medições usam o Eldermass de dezembro (`sim.h` assume `hap0=10`); depois de 31/12, ajustar.
- Interface do script em inglês; só Auto-Praise ligada por padrão.
- `embed_model.js` leva também `planner.js` ao script e muda replanos no jogo real: só com OK do dono.
- `follow.js` usa caminho fixo `D:/claude-projects/kittens-auto-v2/tools/core/`.
- `HOW_V2_WORKS.md` está em `docs/failed attempts/` (acima do tamanho).

## Open questions
- Colocar o modelo novo (F3.1) no script? Recomendação: só quando o planejador usar Adore/Transcend (F3.2).
- BACKLOG 2 antes da F3.2?
- Cumprida a meta e sem escolha nova, o script segue jogando e espera (mesmo com Auto-Reset ligado)?
