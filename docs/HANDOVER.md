# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-29; F4.2a pronta (3.9.0); próximo: F4.2b

## Next step (read ONLY this section when /next runs)
Goal: F4.2b (BACKLOG 1): botão "Moon" ligado e com 130 gatinhos: teto de ciência ≥185k, armazenamento quando o preço passa do teto, Electronics → Rocketry, Nuclear Fission e Particle Physics.
Route: sonnet+quick
Read first: `docs/PLAN_F4.md` (l.17-23); em `kittens-auto.js` grep `function moonList`, `oilKept`, `function follow`, `function fallback`; em `tools/harness/budget.js` grep `sciMax`; `tools/harness/moon.py` e `scenarios/moon-watch.js`.
Do: 1. Só leitura num save k130: o que sobe o teto de ciência e o preço de cada técnica. 2. Estender a lista Moon (teto, armazéns, técnicas em ordem). 3. `moon.py` passa a exigir as 3 técnicas; no runner: `moon.py --years 350`, `same_game.py --ref 609d3fe`, `gate.py`.
Done when: 20/20 saves k130 com o botão ligado têm as 3 técnicas em até 350 anos depois dos 130; desligado = 3.8.0; `same_game` idêntico até k130; 0 déficit; 0 mortes; gate PASS.
Do NOT: mudar o comportamento antes dos 130 ou com o botão desligado; editar o modelo embutido (gerado); alterar o jogo para medir; rodar baterias fora do runner.
Ask me before: passar do teto de 350 anos ou ligar o botão por padrão.

## After that
- F4.2c (óleo e urânio; 20/20 em até 350 anos).
- F4.3 (Lua e Metaphysics), atrás do mesmo botão.
- V4 F4b a F7 (`ARCHITECTURE_V4.md`, `ARCHITECTURE_V4_ENDGAME.md`).

## Now
- 3.9.0: botão "Moon" (`toggles.moon`, desligado): depois dos 130 compra 2 brocas, oxidação, 11 calcinadoras, 5 fábricas, ~23 poços e 5 magnetos. Desligado = 3.8.0.
- A lista leva mediana de 97 anos (pior 109); com ela pronta os geólogos voltam a 0 (carvão cheio). `budget.py` estimou 236 anos até a Lua com alavancas: o teto de 350 está apertado.
- 3.8.0: depois dos 130 não deixa faltar energia.
- k130: 378,5 anos em 24 seeds, 0 mortes (comparar com isso).
- Não provado no save real: botão Moon, energia 3.8.0, promoção, Adore/Transcend, painel, replano em mais de 1 save.
- O modelo às vezes congela (g48 y45): replano falso.

## Gotchas
- Versão nova do jogo: se as regras não mudaram, atualizar `KNOWN_GAME` em `kittens-auto.js` (hoje 1.6.1.12).
- Medições: Eldermass de dezembro (`hap0=10`); após 31/12, ajustar.
- Interface em inglês. Testes das chaves precisam de `tap: 1`.
- `embed_model.js` leva o modelo ao script: conferir os replanos.
- `follow.js` usa caminho fixo `D:/claude-projects/kittens-auto-v2/tools/core/`.
- plannerbrowser: o gancho guarda só o 1º setInterval; PASS exige todos os ciclos. Flags: `--hidden`, `--check`, `--no-jump`, `--off`, `--trace`.
- `relax_script.py [n]`: antes (`saves/local/relax/before.js`) x atual, até k130.
- Energia: `k130saves.py` gera os saves (`saves/local/k130/`) que `energylate.py`, `budget.py` e `moon.py` usam.
- `temporalFlux` segue o relógio do PC: deixar fora de comparações entre execuções.

## Open questions
- Nenhuma.
