# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-29

## Next step (read ONLY this section when /next runs)
Goal: Bloco 3, PR 1 (BACKLOG 1): upgrades, techs e segundo estágio da Terra iguais ao jogo.
Route: sonnet+quick
Read first: `docs/MODEL_ENGINE.md`; `docs/PHOTO_REPORT.md` ("O que falta no modelo"); `tools/model/cenas.js`; grep os nomes que faltam em `tools/model/model.js` e `gen.js`; fórmulas em `workshop.js`, `science.js`, `buildings.js` e `game.js` do jogo.
Do: 1. Separar os upgrades e techs sem efeito: o que é da Terra entra, o resto fica para o bloco dele. 2. Modelar só com `relGame` (`node tools/model/gen.js` se mudar a tabela). 3. Cada item em ≥ 1 foto dupla (com e sem), em cena nova do `cenas.js`. 4. `phototest.py` e `modelparity.py` pelo runner; medir a velocidade com `relGame`.
Done when: foto e cenas ≤ 0,1%; todo upgrade/tech da Terra com efeito no modelo; modelparity passa; `kittens-auto.js` intacto.
Do NOT: usar `calibrar` para esconder erro; ler do jogo taxa já calculada; rodar `embed_model.js`; alterar o save do dono; rodar baterias fora do runner.
Ask me before: deixar de modelar um item da primeira leva por ser caro demais.

## After that
- Bloco 3, PR 2: políticas, poluição, líder, engenheiros.
- Blocos 4 a 7; campanha, otimizador, segunda leva.

## Now
- Blocos 1 e 2 prontos, atrás de `relGame`: 327 saves sem falha, 63 valores ≤ 0,1%, 8 cenas e 2 filmes de energia/indústria na meta; o que falta está em `docs/PHOTO_REPORT.md`.
- Velocidade com `relGame` igual (50 anos: 14,9 ms num save).
- 3.10.0: botão "Moon" (desligado) faz produção para a Lua e Electronics; desligado = 3.8.0 (sem falta de energia após os 130).
- k130: 378,5 anos em 24 seeds, 0 mortes (comparar com isso).
- Não provado no save real: botão Moon, energia 3.8.0, promoção, Adore/Transcend, painel, replano em mais de 1 save.
- Modelo às vezes congela (g48 y45): replano falso.

## Gotchas
- Filme contra o jogo: um por processo (o `node_game` reaproveita o estado). O jogo só aplica a falta de energia ao atualizar o cache (`cenas.assentar`).
- `modelspeed.py` sem save mede o ano 0 (`relGame` falso).
- Save carregado mostra fundidoras no valor cheio, mesmo sem minério: `phototest.js` roda 1 tick na cópia; `settleLoad` depois desfaz.
- `gen.js`: item em `CALC` perde todos os efeitos da tabela; repor à mão em `efeitos` (ex.: Liberty).
- Jogo novo em Node nasce em Iron Will: `gen.js` não pode copiar efeito que só vale nesse modo (os calculados ficam em `efeitos`, no `model.js`).
- Versão nova do jogo: se as regras não mudaram, atualizar `KNOWN_GAME` em `kittens-auto.js` (hoje 1.6.1.12).
- Medições: Eldermass de dezembro (`hap0=10`); após 31/12, ajustar.
- Interface em inglês. Testes das chaves precisam de `tap: 1`.
- `embed_model.js` leva o modelo ao script: conferir os replanos. Antes, o leitor do script precisa mandar o que o `reader.js` manda: líder (com nível), nagas, `oficios`, anarquia, ateísmo ativo, zebras e poluição.
- `follow.js` usa caminho fixo `D:/claude-projects/kittens-auto-v2/tools/core/`.
- plannerbrowser: o gancho guarda só o 1º setInterval; PASS exige todos os ciclos.
- Energia: `k130saves.py` gera os saves (`saves/local/k130/`) que `energylate.py`, `budget.py` e `moon.py` usam.
- `temporalFlux` segue o relógio do PC: deixar fora de comparações entre execuções.

## Open questions
- Nenhuma.
