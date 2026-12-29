# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-29

## Next step (read ONLY this section when /next runs)
Goal: passo 4.2b2 (BACKLOG, item 1): 7 pactos e necrocorns no modelo, atrás de `relGame`.
Route: sonnet+quick (toda leitura e busca pelo `quick`)
Read first (pedir ao `quick` só o resumo): `religion.js:180-395`, `2578-2880` do jogo e `calendar.js:511-516`; como o 4.2b1 pôs os itens `z:` (commit `9392e73`).
Do: 0. Se não couber num chat, quebrar no BACKLOG antes de mexer. 1. Pactos: preços, efeitos, pactsAvailable. 2. Necrocorns: produção, consumo diário, déficit e fratura; fator do Black Sky no marker (`corruptionBoostRatioChallenge`). 3. Pelo runner, um por vez: `phototest.py`, `modelparity.py`, `gate.py`, `resettest.py`.
Done when: 327 saves sem falha, nenhuma coluna "fora" acima de 0, modelparity 0%, resettest sem erro, gate PASS, 0 mortes.
Do NOT: mexer em `kittens-auto.js`; alterar o save do dono; começar o 4.2c.
Ask me before: deixar algum pacto ou mecânica de fora.

## After that
- Passos 4.2c e 4.2d (fecham o PR 2); blocos 5 a 7; campanha, otimizador, segunda leva.
- Bloco 7 inclui comprar data center (microchip) e converter prédios para o segundo estágio.

## Now
- Blocos 1, 2, 3, o PR 1 do bloco 4, o 4.2a (Cryptotheology) e o 4.2b1 (marker, unicornNecropolis, blackPyramid) prontos, atrás de `relGame`: 327 saves sem falha, nenhum valor fora, modelparity 0%, gate PASS, 0 mortes.
- 4.2b1: os três `z:` só abrem se o save já os tiver liberados; a corrupção deles só passa a ter efeito no 4.2b2.
- 4.2a: efeitos sem mecânica no modelo não mudam nada (refino de relíquias, sorrow, salto de tempo, pactos, paragon por milênio). Efeito dos itens já comprados não provado contra o jogo.
- Anachronomancy só carrega cristais e chronophysics pelo reset (`reset.js`, campo `guardado`); o modelo não os usa.
- O "0 falhas" do `phototest.py` não olha os valores: conferir a coluna "fora" do `PHOTO_REPORT.md`.
- Holy Genocide: ganho de XP fora (decisão do dono).
- Praise não é ação no modelo: a fé acima do limite vira worship.
- Segundo estágio: preços em `estagios` (`tables.js`); data center e espaçoporto não são compráveis no modelo.
- Velocidade em `saves/y200.txt` (`tools/harness/speed.py`): 50 anos 24-25 ms, 200 anos 60-61 ms, até 130 gatos 214-218 ms.
- 3.10.0: botão "Moon" (desligado) faz produção para a Lua e Electronics; desligado = 3.8.0.
- k130: 378,5 anos em 24 seeds, 0 mortes (comparar com isso).
- `kittens-auto.js` ainda embute o modelo antigo (`tools/embed_model.js`, manual).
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
- O limite de gatos do jogo que vale é `village.sim.maxKittens`, não `village.maxKittens`.

## Open questions
- Nenhuma.
