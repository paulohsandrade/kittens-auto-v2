# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-29; backlog reorganizado (modelar tudo antes de otimizar); próximo: Bloco 1

## Next step (read ONLY this section when /next runs)
Goal: Bloco 1 (BACKLOG 1), PR 1 de 2: régua da foto. Comparar jogo x modelo nos saves atuais, sem autocorreção, para o que o modelo já tem, e listar o que falta.
Route: sonnet+quick.
Read first: `docs/PLAN_MODEL.md`; `tools/model/religiontest.js` (molde da foto); em `tools/model/model.js` grep `calibrar`; `tools/model/reader.js` (`lerSnapshot`); `tools/model/genrun.js` (gera saves); `tools/core/loadgame.js`.
Do: 1. Teste novo: carrega cada save no jogo (só leitura) e no modelo com `calibrar: false`; compara produção, tetos, preços, felicidade e moradia. 2. Relatório: erro por item e lista do que não tem efeito no modelo (conferir as contagens do PLAN_MODEL). 3. Rodar pelo runner. 4. O PR 2 (motor geral de efeitos) parte desse relatório.
Done when: relatório com o erro de cada valor nos saves atuais e a lista do que falta; meta de erro ≤ 0,1% nos itens já modelados (pode fechar só no PR 2); `kittens-auto.js` intacto.
Do NOT: embutir o modelo no script (`embed_model.js`) antes do bloco 7; alterar o save do dono; rodar T(130) para validar mecânica; rodar baterias fora do runner.
Ask me before: deixar de modelar um item da primeira leva por ser caro demais.

## After that
- Bloco 1, PR 2 (motor geral) e blocos 2 a 7 (`docs/PLAN_MODEL.md`).
- Placar da campanha, experimento do otimizador, F4b completa, segunda leva.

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
