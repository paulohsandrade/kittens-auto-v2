# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-29

## Next step (read ONLY this section when /next runs)
Goal: Bloco 1 (BACKLOG 1), parte 1.4b: minérios, carvão, ouro, ferro (e a madeira do y150) iguais ao jogo.
Route: sonnet+quick
Read first: grep `rate:` em `docs/PHOTO_REPORT.md`; grep `mulM|smWood|deriveSnap|function mult|function crew` em `tools/model/model.js`; grep `FX =` em `tools/model/gen.js`; `calcResourcePerTick` no `game.js` do jogo.
Do: 1. `phototest.py --show rate:<nome>` mostra os saves fora. 2. Usar `mult` e `crew` (mineiro, geólogo) como na madeira; steamworks e fundidora sem insumo. 3. Só com `relGame`. 4. `phototest.py` e `modelparity.py` pelo runner.
Done when: `rate:minerals/coal/gold/iron/wood` ≤ 0,1% nos 327 saves; o que já está em 0 continua; modelparity passa; `kittens-auto.js` intacto.
Do NOT: usar `calibrar` para esconder erro; ler do jogo taxa já calculada; rodar `embed_model.js`; alterar o save do dono; rodar baterias fora do runner.
Ask me before: deixar de modelar um item da primeira leva por ser caro demais.

## After that
- 1.4c: catnip, manpower e unicórnios.
- Blocos 2 a 7 (energia e indústria primeiro).
- Placar da campanha, experimento do otimizador, F4b completa, segunda leva.

## Now
- Partes 1.1 a 1.4a prontas: tetos, moradia, preços, ofícios, luxos, ciência e fé iguais ao jogo (327 saves). Faltam 8 de 61 valores, todos taxas (madeira e ferro: só o y150).
- Velocidade com `relGame` não medida (`modelspeed.py` só mede o ano 0).
- 3.10.0: botão "Moon" (desligado) compra Electronics e produção para a Lua; `budget.py` estimou 236 anos até a Lua (teto 350). Desligado = 3.8.0.
- 3.8.0: depois dos 130 não deixa faltar energia.
- k130: 378,5 anos em 24 seeds, 0 mortes (comparar com isso).
- Não provado no save real: botão Moon, energia 3.8.0, promoção, Adore/Transcend, painel, replano em mais de 1 save.
- Modelo às vezes congela (g48 y45): replano falso.

## Gotchas
- Save carregado sem rodar tick mostra fundidoras no valor cheio, mesmo sem minério (y150: ferro 0,3; madeira 36% fora).
- `gen.js`: item em `CALC` perde todos os efeitos da tabela; repor à mão em `efeitos` (ex.: Liberty).
- Jogo novo em Node nasce em Iron Will: `gen.js` não pode copiar efeito que só vale nesse modo (os calculados ficam em `efeitos`, no `model.js`).
- Versão nova do jogo: se as regras não mudaram, atualizar `KNOWN_GAME` em `kittens-auto.js` (hoje 1.6.1.12).
- Medições: Eldermass de dezembro (`hap0=10`); após 31/12, ajustar.
- Interface em inglês. Testes das chaves precisam de `tap: 1`.
- `embed_model.js` leva o modelo ao script: conferir os replanos. Antes, o leitor do script precisa mandar o que o `reader.js` manda: líder (com nível), nagas, `oficios`, anarquia e ateísmo ativo.
- `follow.js` usa caminho fixo `D:/claude-projects/kittens-auto-v2/tools/core/`.
- plannerbrowser: o gancho guarda só o 1º setInterval; PASS exige todos os ciclos.
- Energia: `k130saves.py` gera os saves (`saves/local/k130/`) que `energylate.py`, `budget.py` e `moon.py` usam.
- `temporalFlux` segue o relógio do PC: deixar fora de comparações entre execuções.

## Open questions
- Nenhuma.
