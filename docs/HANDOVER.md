# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-29; F4.1 pronta (3.8.0); próximo: dono decidir a F4.2

## Next step (read ONLY this section when /next runs)
Goal: F4.2 (BACKLOG 1): o dono decide, com a conta da Lua, se a F4.2 vai adiante e qual teto de anos; se for, dividir em partes.
Route: sonnet+quick
Read first: `docs/PLAN_F4.md` (seções F4.2 e Perguntas ao dono).
Do: 1. Explicar ao dono: Lua em 236 anos com geólogos, brocas, 11 calcinadoras e oxidação (1.235 sem isso); pesam trabalho e ferro. 2. Perguntar se segue e qual teto. 3. Se seguir, dividir a F4.2 no BACKLOG (2 a 4 partes, com "pronto quando") antes de mexer no código, contando geólogos, calcinadoras e fábricas.
Done when: decisão do dono em DECISIONS e, se seguir, F4.2 dividida no BACKLOG.
Do NOT: mexer no script antes da decisão; mudar o comportamento antes dos 130; alterar o jogo para medir; rodar baterias fora do runner.
Ask me before: seguir para a F4.2 e fixar o teto de anos.

## After that
- F4.3 (Lua e Metaphysics), depois da F4.2.
- V4 F4b a F7 (`ARCHITECTURE_V4.md`, `ARCHITECTURE_V4_ENDGAME.md`).

## Now
- 3.8.0: depois dos 130 não deixa faltar energia (segura compras, desliga prédios, compra fonte sem combustível). Antes dos 130, igual ao 3.7.0.
- Lua (`budget.py`, estimativa): 1.235 anos como está, 236 com as alavancas; energia e fábricas não contadas; o limite de ciência (125 mil) não alcança a pesquisa de 185 mil.
- Geólogos já liberados aos 130; o script não usa.
- k130: 378,5 anos em 24 seeds, 0 mortes (comparar com isso). Variantes `engineer` +5,6 e sobras +0,7 desligadas.
- Painel só aconselha reset; Adore e Transcend desligados.
- Não provado no save real: energia 3.8.0 (religar nem nos cenários finais), promoção, Adore/Transcend, painel, replano em mais de 1 save.
- O modelo às vezes congela (g48 y45) e pode pedir replano falso.

## Gotchas
- Versão nova do jogo: se as regras não mudaram, atualizar `KNOWN_GAME` em `kittens-auto.js` (hoje 1.6.1.12).
- Medições: Eldermass de dezembro (`hap0=10`); após 31/12, ajustar.
- Interface em inglês. Testes das chaves precisam de `tap: 1`.
- `embed_model.js` leva o modelo ao script: conferir os replanos.
- `follow.js` usa caminho fixo `D:/claude-projects/kittens-auto-v2/tools/core/`.
- plannerbrowser: o gancho guarda só o 1º setInterval; PASS exige todos os ciclos. Flags: `--hidden`, `--check`, `--no-jump`, `--off`, `--trace`.
- `relax_script.py [n]`: antes (`saves/local/relax/before.js`) x atual, até k130.
- Energia: `k130saves.py` gera os saves (`saves/local/k130/`) que `energylate.py` e `budget.py` usam.

## Open questions
- Teto de anos da Lua e se a F4.2 segue (F4.2).
- Lua já na 1ª partida ou só nas seguintes (com paragon)? Sugestão: só nas seguintes.
- Botão próprio para a Lua, desligado por padrão? Sugestão: sim. (F4.3)
