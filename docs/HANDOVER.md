# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-29

## Next step (read ONLY this section when /next runs)
Goal: Bloco 2 (BACKLOG 1): energia e indústria (steamworks, magneto, reactor, calciner, accelerator, óleo, urânio) iguais ao jogo.
Route: sonnet+quick
Read first: `docs/MODEL_ENGINE.md`; grep `energy|steamworks|magneto|reactor|calciner|accelerator|oil|uranium` em `tools/model/model.js` e `tools/model/phototest.js`; fórmulas em `buildings.js` e `game.js` do jogo.
Do: 1. Listar o que falta no modelo e na foto. 2. Item fora dos 327 saves: foto dupla em cópias descartáveis, com e sem falta de energia. 3. Modelar só com `relGame`. 4. Filme sem combustível. 5. `phototest.py` e `modelparity.py` pelo runner; medir a velocidade com `relGame`.
Done when: foto ≤ 0,1% com e sem falta de energia; filme sem combustível bate; modelparity passa; `kittens-auto.js` intacto.
Do NOT: usar `calibrar` para esconder erro; ler do jogo taxa já calculada; rodar `embed_model.js`; alterar o save do dono; rodar baterias fora do runner.
Ask me before: deixar de modelar um item da primeira leva por ser caro demais.

## After that
- Blocos 3 a 7 (resto da Terra primeiro).
- Campanha, otimizador, segunda leva.

## Now
- Bloco 1 pronto: 61/61 valores ≤ 0,1% em 327 saves; o que falta modelar está em `docs/PHOTO_REPORT.md` (roda `phototest.py`).
- Velocidade com `relGame` não medida (`modelspeed.py` só mede o ano 0).
- 3.10.0: botão "Moon" (desligado) faz produção para a Lua e Electronics; desligado = 3.8.0 (sem falta de energia após os 130).
- k130: 378,5 anos em 24 seeds, 0 mortes (comparar com isso).
- Não provado no save real: botão Moon, energia 3.8.0, promoção, Adore/Transcend, painel, replano em mais de 1 save.
- Modelo às vezes congela (g48 y45): replano falso.

## Gotchas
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
