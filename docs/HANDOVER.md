# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-29

## Next step (read ONLY this section when /next runs)
Goal: Bloco 1 (BACKLOG 1), parte 1.4: produção por emprego e o resto, igual ao jogo.
Route: sonnet+quick (item grande: dividir no BACKLOG antes e fazer só a primeira subparte)
Read first: `docs/MODEL_ENGINE.md`; grep `rate:` em `docs/PHOTO_REPORT.md`, `rate` em `tools/model/phototest.js`, `mulW|derive` em `tools/model/model.js`; `tools/model/reader.js`.
Do: 1. Dividir a 1.4. 2. `phototest.py --show rate:<nome>` mostra os saves fora. 3. Aplicar a causa, só com `relGame`. 4. `phototest.py` e `modelparity.py` pelo runner.
Done when: taxas da subparte ≤ 0,1% em todos os saves; o que já está em 0 continua; modelparity passa; `kittens-auto.js` intacto.
Do NOT: usar `calibrar` para esconder erro; ler do jogo taxa já calculada; rodar `embed_model.js`; alterar o save do dono; rodar baterias fora do runner.
Ask me before: deixar de modelar um item da primeira leva por ser caro demais.

## After that
- Blocos 2 a 7 (energia e indústria primeiro).
- Placar da campanha, experimento do otimizador, F4b completa, segunda leva.

## Now
- Partes 1.1 a 1.3 prontas: tetos, moradia, preços, ofícios e luxos do modelo iguais ao jogo (327 saves). Faltam 10 de 61 valores, todos taxas de produção (ferro: só o y150).
- Velocidade com `relGame` não medida (`modelspeed.py` só mede o ano 0).
- 3.10.0: botão "Moon" (desligado) compra Electronics e produção para a Lua; `budget.py` estimou 236 anos até a Lua (teto 350). Desligado = 3.8.0.
- 3.8.0: depois dos 130 não deixa faltar energia.
- k130: 378,5 anos em 24 seeds, 0 mortes (comparar com isso).
- Não provado no save real: botão Moon, energia 3.8.0, promoção, Adore/Transcend, painel, replano em mais de 1 save.
- Modelo às vezes congela (g48 y45): replano falso.

## Gotchas
- Save carregado sem rodar tick mostra fundidoras no valor cheio (y150: ferro 0,3).
- Jogo novo em Node nasce em Iron Will: `gen.js` não pode copiar efeito que só vale nesse modo (os calculados ficam em `efeitos`, no `model.js`).
- Versão nova do jogo: se as regras não mudaram, atualizar `KNOWN_GAME` em `kittens-auto.js` (hoje 1.6.1.12).
- Medições: Eldermass de dezembro (`hap0=10`); após 31/12, ajustar.
- Interface em inglês. Testes das chaves precisam de `tap: 1`.
- `embed_model.js` leva o modelo ao script: conferir os replanos. Antes, o leitor do script precisa mandar `village.leader` (com o nível) e `village.nagaEmbassies`.
- `follow.js` usa caminho fixo `D:/claude-projects/kittens-auto-v2/tools/core/`.
- plannerbrowser: o gancho guarda só o 1º setInterval; PASS exige todos os ciclos.
- Energia: `k130saves.py` gera os saves (`saves/local/k130/`) que `energylate.py`, `budget.py` e `moon.py` usam.
- `temporalFlux` segue o relógio do PC: deixar fora de comparações entre execuções.

## Open questions
- Nenhuma.
