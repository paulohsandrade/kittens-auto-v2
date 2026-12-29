# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-29; 3.7.0 com a promoção do líder ligada; próximo: V4 F4 (energia e Lua)

## Next step (read ONLY this section when /next runs)
Goal: planejar a V4 F4 (energia e Lua) e dividir em subitens antes de mexer no código (BACKLOG 1, grande).
Route: planner (opus), com `quick` antes para juntar arquivos e linhas
Read first: `docs/ARCHITECTURE_V4.md` (grep `F4|Energia|Metaphysics`); `kittens-auto.js` e `tools/core/` (grep `energy|oil|uranium|moon|metaphysics`).
Do: 1. `quick` lista o que já existe de energia, óleo, urânio, espaço e Metaphysics. 2. `planner` divide a F4 em 2 a 4 subitens, cada um com tamanho e "pronto". 3. Gravar no `BACKLOG.md` e mostrar a divisão ao dono em até 5 linhas.
Done when: subitens no BACKLOG, com o primeiro pronto para o próximo `/next`; nada no código.
Do NOT: implementar nesta conversa; alterar o jogo para medir; juntar a F4b (campanha de Metaphysics) na F4.
Ask me before: mudar a ordem ou o alvo da F4.

## After that
- V4 F4b a F7 (`ARCHITECTURE_V4.md`, `ARCHITECTURE_V4_ENDGAME.md`).

## Now
- Script 3.7.0: promoção do líder ligada por padrão, com as duas correções de ouro; `settings.params.promote: false` volta ao 3.6.1.
- k130: 378,5 anos em 24 seeds (sem promoção 396,1), 24/24, 0 mortes, gate PASS. Comparar novas medições com 378,5.
- Outras variantes desligadas: líder `engineer` +5,6 e sobras +0,7 (medidos sem a promoção); trocas e armazéns sem ganho.
- O painel mostra o conselho de reset (`resetAdvice`, TT alvo `resetTT` 5; desde 71 gatinhos, a cada 5 anos) e nunca reseta; supõe o Adore à mão (decisão do dono).
- Adore e Transcend com chaves desligadas (só sugere).
- Não provado no save real: promoção, Adore/Transcend, o painel; cliques do replano em mais de 1 save.
- O modelo às vezes congela (g48 y45) e pode pedir replano falso.

## Gotchas
- Versão nova do jogo: se as regras não mudaram, atualizar `KNOWN_GAME` em `kittens-auto.js` (hoje 1.6.1.12).
- Medições: Eldermass de dezembro (`hap0=10`); após 31/12, ajustar.
- Interface em inglês. Testes das chaves precisam de `tap: 1`.
- `embed_model.js` leva o modelo ao script: conferir os replanos.
- `follow.js` usa caminho fixo `D:/claude-projects/kittens-auto-v2/tools/core/`.
- plannerbrowser: o gancho guarda só o 1º setInterval; PASS exige todos os ciclos. Flags: `--hidden`, `--check`, `--no-jump`, `--off`, `--trace`.
- `relax_script.py [n]`: antes (`saves/local/relax/before.js`) x atual, até k130.

## Open questions
- <none>
