# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-29

## Next step (read ONLY this section when /next runs)
Goal: Bloco 4, PR 1 de 2 (BACKLOG 1): prestígio e religião iguais ao jogo.
Route: sonnet+quick (delegar leituras ao `quick`)
Step now: só o passo 4.1a do BACKLOG (um passo por chat; o "Do" abaixo vale para o PR inteiro).
Read first: `docs/PLAN.md` (bloco 4); `docs/MODEL_ENGINE.md`; `docs/PHOTO_REPORT.md` ("O que falta no modelo"); grep `religion`, `perk`, `apocrypha` em `tools/model/model.js`; `religion.js` e `prestige.js` do jogo.
Do: 1. Listar perks e efeitos de religião sem efeito no modelo e dividir o que vai no PR 1 e no PR 2. 2. Modelar só com `relGame`, incluindo o bônus Holy Genocide nos engenheiros (`getHGScalingBonus`). 3. Cada item em foto dupla em cena do `cenas.js`. 4. `phototest.py` e `modelparity.py` pelo runner; velocidade com `node tools/model/speed.js tools/harness/saves/y200.txt`.
Done when: foto e cenas ≤ 0,1%; itens do PR 1 com efeito no modelo; modelparity passa; `kittens-auto.js` intacto.
Do NOT: usar `calibrar` para esconder erro; ler do jogo taxa já calculada; rodar `embed_model.js`; alterar o save do dono; rodar baterias fora do runner.
Ask me before: deixar de modelar um item por ser caro demais.

## After that
- Bloco 4 PR 2; blocos 5 a 7; campanha, otimizador, segunda leva.
- Bloco 7 inclui comprar data center (microchip) e converter prédios para o segundo estágio.

## Now
- Blocos 1, 2 e 3 prontos, atrás de `relGame`: 327 saves sem falha, valores ≤ 0,1%, cenas e filmes na meta, modelparity 0%.
- Segundo estágio: preços em `estagios` (`tables.js`); data center e espaçoporto não são compráveis no modelo.
- Velocidade em `saves/y200.txt`: 50 anos 24 ms, 200 anos 63 ms, até 130 gatos 223 ms.
- 3.10.0: botão "Moon" (desligado) faz produção para a Lua e Electronics; desligado = 3.8.0 (sem falta de energia após os 130).
- k130: 378,5 anos em 24 seeds, 0 mortes (comparar com isso).
- Não provado no save real: botão Moon, energia 3.8.0, promoção, Adore/Transcend, painel, replano em mais de 1 save.
- Modelo às vezes congela (g48 y45): replano falso.

## Gotchas
- Filme contra o jogo: um por processo (o `node_game` reaproveita o estado). O jogo só aplica a falta de energia ao atualizar o cache (`cenas.assentar`).
- Script Node que abre o jogo: `console.log` fica mudo, usar `process.stdout.write`.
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
