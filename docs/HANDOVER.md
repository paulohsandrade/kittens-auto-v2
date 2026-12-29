# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-29

## Next step (read ONLY this section when /next runs)
Goal: Bloco 1 (BACKLOG 1), parte 1.3: luxos e fundidoras ligadas/desligadas iguais ao jogo.
Route: sonnet+quick
Read first: `docs/MODEL_ENGINE.md`; em `docs/PHOTO_REPORT.md` grep `rate:furs`, `rate:ivory`, `rate:spice`, `rate:iron`; em `tools/model/model.js` grep `furs`, `ivory`, `spice`, `smelter`, `s.off`, `function derive`; `tools/model/reader.js`; em `tools/model/phototest.js` grep `rate`.
Do: 1. Achar no jogo a causa de cada erro (consumo de luxo, fundidoras com `on`). 2. Aplicar, só com `relGame`. 3. `python tools/harness/phototest.py` e `modelparity.py` pelo runner.
Done when: `rate:furs`, `rate:ivory`, `rate:spice`, `rate:iron` ≤ 0,1% em todos os saves (se o ferro depender de bônus da parte 1.4, dizer qual e deixar para lá); preços, ofícios, tetos e moradia continuam em 0; modelparity passa; `kittens-auto.js` intacto.
Do NOT: usar `calibrar` para esconder erro; ler do jogo taxa já calculada; rodar `embed_model.js`; alterar o save do dono; rodar baterias fora do runner.
Ask me before: deixar de modelar um item da primeira leva por ser caro demais.

## After that
- Parte 1.4 (produção por emprego e o resto).
- Blocos 2 a 7 (energia e indústria primeiro).
- Placar da campanha, experimento do otimizador, F4b completa, segunda leva.

## Now
- Partes 1.1 e 1.2 prontas: tetos, moradia, preços e ofícios (com líder) do modelo iguais ao jogo (327 saves). Faltam 13 de 61 valores, todos taxas de produção.
- Velocidade com `relGame` não medida (`modelspeed.py` só mede o ano 0).
- 3.10.0: botão "Moon" (`toggles.moon`, desligado): depois dos 130 compra Electronics (mediana 98,5 anos, pior 110) e a produção para a Lua; `budget.py` estimou 236 anos até a Lua (teto 350 apertado). Desligado = 3.8.0.
- 3.8.0: depois dos 130 não deixa faltar energia.
- k130: 378,5 anos em 24 seeds, 0 mortes (comparar com isso).
- Não provado no save real: botão Moon, energia 3.8.0, promoção, Adore/Transcend, painel, replano em mais de 1 save.
- Modelo às vezes congela (g48 y45): replano falso.

## Gotchas
- Jogo novo em Node nasce em Iron Will: `gen.js` não pode copiar efeito que só vale nesse modo (os calculados ficam em `efeitos`, no `model.js`).
- Versão nova do jogo: se as regras não mudaram, atualizar `KNOWN_GAME` em `kittens-auto.js` (hoje 1.6.1.12).
- Medições: Eldermass de dezembro (`hap0=10`); após 31/12, ajustar.
- Interface em inglês. Testes das chaves precisam de `tap: 1`.
- `embed_model.js` leva o modelo ao script: conferir os replanos. Antes, o leitor do script precisa mandar `village.leader` e `village.nagaEmbassies`.
- `follow.js` usa caminho fixo `D:/claude-projects/kittens-auto-v2/tools/core/`.
- plannerbrowser: o gancho guarda só o 1º setInterval; PASS exige todos os ciclos.
- Energia: `k130saves.py` gera os saves (`saves/local/k130/`) que `energylate.py`, `budget.py` e `moon.py` usam.
- `temporalFlux` segue o relógio do PC: deixar fora de comparações entre execuções.

## Open questions
- Nenhuma.
