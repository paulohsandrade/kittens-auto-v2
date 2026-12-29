# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-29

## Next step (read ONLY this section when /next runs)
Goal: passo 4.1c (BACKLOG): Holy Genocide (`getHGScalingBonus`) na produção e nos engenheiros do modelo, só atrás de `relGame`.
Route: sonnet+quick (toda leitura e busca pelo `quick`)
Read first (pedir ao `quick` só o resumo): grep `getHGScalingBonus` em `religion.js` (~1558) e `game.js` (~3694) do jogo; grep `relGame`, `genocide`, `engenheiros` em `tools/model/model.js`; como `religiontest.js` compara.
Do: 1. Conferir no jogo onde o bônus entra. 2. Ver se o modelo já faz; modelar o que faltar. 3. Cena ou checagem contra o jogo. 4. `node tools/core/corerun.js --ticks 8000 --seed 1 --fast-core`; baterias pelo runner.
Done when: efeito ≤ 0,1% do jogo (ou provado que já acerta), 0 mortes.
Do NOT: mexer em `kittens-auto.js`; alterar o save do dono; fazer perks (4.1d em diante) nem a compra do Holy Genocide (PR 2).
Ask me before: deixar de modelar um item por ser caro demais.

## After that
- Passos 4.1d a 4.1f e 4.2a a 4.2d; blocos 5 a 7; campanha, otimizador, segunda leva.
- Bloco 7 inclui comprar data center (microchip) e converter prédios para o segundo estágio.

## Now
- Blocos 1, 2 e 3 prontos, atrás de `relGame`: 327 saves sem falha, valores ≤ 0,1%, cenas e filmes na meta, modelparity 0%.
- Bloco 4: lista (4.1a) e religião (4.1b) feitas; 15 de 40 perks já no modelo.
- Praise não é ação no modelo: a fé acima do limite vira worship.
- Segundo estágio: preços em `estagios` (`tables.js`); data center e espaçoporto não são compráveis no modelo.
- Velocidade em `saves/y200.txt`: 50 anos 24 ms, 200 anos 63 ms, até 130 gatos 223 ms.
- 3.10.0: botão "Moon" (desligado) faz produção para a Lua e Electronics; desligado = 3.8.0.
- k130: 378,5 anos em 24 seeds, 0 mortes (comparar com isso).
- Não provado no save real: botão Moon, energia 3.8.0, promoção, Adore/Transcend, painel, replano em mais de 1 save.
- Modelo às vezes congela (g48 y45): replano falso.

## Gotchas
- Trava `.claude/hooks/so_quick.py`: o chat principal não busca, não lê arquivo grande nem roda o runner; delegar ao `quick`.
- Filme contra o jogo: um por processo (o `node_game` reaproveita o estado). O jogo só aplica a falta de energia ao atualizar o cache (`cenas.assentar`).
- Script Node que abre o jogo: `console.log` fica mudo, usar `process.stdout.write`.
- Save carregado mostra fundidoras no valor cheio, mesmo sem minério: `phototest.js` roda 1 tick na cópia; `settleLoad` depois desfaz.
- `gen.js`: item em `CALC` perde todos os efeitos da tabela; repor à mão em `efeitos` (ex.: Liberty).
- Jogo novo em Node nasce em Iron Will: `gen.js` não pode copiar efeito que só vale nesse modo (os calculados ficam em `efeitos`, no `model.js`).
- Perks e reset também estão em `game.js` (raiz do jogo), não só em `js/`.
- Versão nova do jogo: se as regras não mudaram, atualizar `KNOWN_GAME` em `kittens-auto.js` (hoje 1.6.1.12).

## Open questions
- Nenhuma.
