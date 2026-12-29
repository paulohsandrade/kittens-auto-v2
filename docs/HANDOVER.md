# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-29; F4.2b1 pronta (3.10.0); próximo: F4.2b2

## Next step (read ONLY this section when /next runs)
Goal: F4.2b2 (BACKLOG 1): botão "Moon" compra Nuclear Fission e Rocketry (teto de ciência ≥166k com o desconto do cientista).
Route: sonnet+quick.
Read first: `docs/PLAN_F4.md` (l.17-23); em `kittens-auto.js` grep `function moonList`, `sagePrices`, `function follow`; `tools/harness/moon.py` (`TECHS`) e `scenarios/moon-watch.js`; `tools/harness/budget.js` grep `sciMax`.
Do: 1. Medir num save k130 (só leitura) a cultura/ano depois da lista Moon (gargalo dos blueprints). 2. Acrescentar as técnicas em `MOON.techs`, com o que sobe o teto e a compra de armazém quando um preço passa do teto. 3. `moon.py` e `moon-watch.js` exigem as técnicas novas; no runner: `moon.py --years 350`, `same_game.py --ref e40ea5e`, `gate.py`.
Medido (save s301): teto 125k (biblioteca 31k, observatório 60k, academia 25k, templo 8k); observatório dá ~+1,85k e custa 34k de ferro e 45k de ciência (no 40º); compêndios guardados contam no teto (estoque×10); as 3 técnicas pedem 430 blueprints (92 em estoque), ~2,4M de cultura (~96 anos a 25k/ano); Electronics libera a torre de transmissão (cultura). Estimativa do total ~330 anos, contra o teto de 350: apertado.
Done when: 20/20 saves k130 com o botão ligado têm Electronics, Nuclear Fission e Rocketry em até 350 anos depois dos 130; desligado igual; `same_game` idêntico até k130; 0 déficit; 0 mortes; gate PASS.
Do NOT: mudar o comportamento antes dos 130 ou com o botão desligado; editar o modelo embutido (gerado); alterar o jogo para medir; rodar baterias fora do runner.
Ask me before: passar do teto de 350 anos ou ligar o botão por padrão.

## After that
- F4.2b3 (Particle Physics, teto ≥176k).
- F4.2c (óleo e urânio; 20/20 em até 350 anos).
- F4.3 (Lua e Metaphysics), atrás do mesmo botão.
- V4 F4b a F7 (`ARCHITECTURE_V4.md`, `ARCHITECTURE_V4_ENDGAME.md`).

## Now
- 3.10.0: botão "Moon" (`toggles.moon`, desligado): depois dos 130 compra Electronics (mediana 98,5 anos, pior 110) e 2 brocas, oxidação, 11 calcinadoras, 5 fábricas, ~23 poços e 5 magnetos. Desligado = 3.8.0.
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
