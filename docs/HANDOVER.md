# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-29; F4.2 aprovada e dividida; próximo: F4.2a (código)

## Next step (read ONLY this section when /next runs)
Goal: F4.2a (BACKLOG 1): botão "Moon" (desligado por padrão) e, ligado e com 130 gatinhos, produção: geólogos, 2 brocas, oxidação, calcinadoras (~11) e fábricas.
Route: sonnet+quick
Read first: `docs/PLAN_F4.md` (resumo, F4.2); `tools/harness/budget.js` (l.55-80); em `kittens-auto.js` grep `function fallback`, `function follow`, `function energySafe`, `function shedEnergy`, `promote`.
Do: 1. Botão "Moon" no painel, no padrão das chaves (testes usam `tap: 1`). 2. Lista fixa ao lado de `fallback()`, fora do planejador: upgrades `geodesy`, `miningDrill`, `oxidation`, calcinadoras, fábricas; empregar geólogos; respeitar energia e `observeOnly`/`pl.hold`. 3. Teste nos saves k130 (`k130saves.py`) pelo runner: compras, ferro/carvão/trabalho por ano contra `budget.py`; `same_game` e `gate.py`.
Done when: 20/20 saves k130 com o botão ligado têm as compras e usam geólogos, com ferro, carvão e trabalho por ano medidos; desligado = 3.8.0; `same_game` idêntico até k130; 0 déficit; 0 mortes; gate PASS.
Do NOT: mudar o comportamento antes dos 130 ou com o botão desligado; editar o modelo embutido (gerado); alterar o jogo para medir; rodar baterias fora do runner.
Ask me before: passar do teto de 350 anos ou ligar o botão por padrão.

## After that
- F4.2b (teto de ciência, armazenamento, Rocketry/Fission/Particle Physics), F4.2c (óleo e urânio; 20/20 em até 350 anos).
- F4.3 (Lua e Metaphysics), atrás do mesmo botão.
- V4 F4b a F7 (`ARCHITECTURE_V4.md`, `ARCHITECTURE_V4_ENDGAME.md`).

## Now
- 3.8.0: depois dos 130 não deixa faltar energia (segura compras, desliga prédios, compra fonte sem combustível). Antes dos 130, igual ao 3.7.0.
- Lua (`budget.py`, estimativa): 1.235 anos como está, 236 com as alavancas; energia, fábricas e o aumento do teto de ciência (125 mil; a pesquisa maior pede 185 mil) não contados.
- Geólogos já liberados aos 130; o script não usa.
- k130: 378,5 anos em 24 seeds, 0 mortes (comparar com isso).
- Não provado no save real: energia 3.8.0 (religar nem nos cenários finais), promoção, Adore/Transcend, painel, replano em mais de 1 save.
- O modelo às vezes congela (g48 y45): replano falso.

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
- Nenhuma.
