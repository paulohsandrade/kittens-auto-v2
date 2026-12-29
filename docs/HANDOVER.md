# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-29; F4 planejada; próximo: F4.1 (energia segura e custo da Lua)

## Next step (read ONLY this section when /next runs)
Goal: F4.1 (BACKLOG 1): depois dos 130, o script nunca causa falta de energia, e entregar quantos anos a Lua custa.
Route: sonnet+quick
Read first: `docs/PLAN_F4.md` (seção F4.1); `kittens-auto.js` (grep `energySafe|detect|cycle`); `tools/core/corerun.js` (grep `STOP`); `tools/harness/scenarios/religion-rich.js`.
Do: 1. Fazer os passos 1 a 7 da F4.1 em `docs/PLAN_F4.md`. 2. Corridas só pelo runner (pedir ao dono para abrir `tools\runner\start_runner.bat`): 20 saves k130, cenário `energy-late` (10 seeds × 20 anos), `same_game.py`, `gate.py`. 3. Mostrar ao dono o orçamento (anos e gargalo).
Done when: 0 dias de déficit em 10 seeds × 20 anos; ≤1 troca por prédio por estação; `same_game.py` idêntico até k130; gate PASS; 0 mortes; orçamento entregue.
Do NOT: mudar o comportamento antes dos 130; começar F4.2 ou F4.3; alterar o jogo para medir; editar o modelo embutido; rodar baterias fora do runner.
Ask me before: seguir para a F4.2 e fixar o teto de anos.

## After that
- F4.2 (óleo e urânio) e F4.3 (Lua e Metaphysics), só se o dono decidir depois do orçamento.
- V4 F4b a F7 (`ARCHITECTURE_V4.md`, `ARCHITECTURE_V4_ENDGAME.md`).

## Now
- F4 age só depois dos 130 (até lá não há poços, óleo nem urânio nos saves vistos pelo planner); nada no código ainda.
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
- Lua já na 1ª partida ou só nas seguintes (com paragon)? Sugestão: só nas seguintes. (F4.2)
- Botão próprio para a Lua, desligado por padrão? Sugestão: sim. (F4.3)
