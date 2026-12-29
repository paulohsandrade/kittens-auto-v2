# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-29

## Next step (read ONLY this section when /next runs)
Goal: passo 4.2b2b (BACKLOG, item 1): os 6 pactos no modelo, atrás de `relGame`.
Route: sonnet+quick (toda leitura e busca pelo `quick`)
Read first (pedir ao `quick` só o resumo): `religion.js:2443-2510`, `2578-2717`, `1001-1038` e `1366-1429` do jogo, `resources.js:950-957`; commits `9392e73` e `0c6df5f`.
Do: 1. Pactos: preços, efeitos, vagas (`pactsAvailable`: mausoléu, radicalXenophobia), leitura do save. 2. Save de teste editado, só em cópia no scratchpad, com pactos: rodar `phototest.js` nele. 3. Pelo runner, um por vez: `phototest.py`, `modelparity.py`, `gate.py`, `resettest.py` (os 4 modos).
Done when: save com pactos bate (≤0,1%), 327 saves sem falha, coluna "fora" 0, modelparity 0%, resettest sem erro, gate PASS, 0 mortes.
Do NOT: mexer em `kittens-auto.js`; alterar o save do dono; começar o 4.2b2c (consumo e dívida).
Ask me before: deixar algum pacto ou efeito de fora.

## After that
- Passos 4.2b2c, 4.2c e 4.2d (fecham o PR 2); blocos 5 a 7; campanha, otimizador, segunda leva.
- Bloco 7 inclui comprar data center (microchip) e converter prédios para o segundo estágio.

## Now
- Blocos 1, 2, 3, o PR 1 do bloco 4, o 4.2a (Cryptotheology) e o 4.2b1 (marker, unicornNecropolis, blackPyramid) prontos, atrás de `relGame`: 327 saves sem falha, nenhum valor fora, modelparity 0%, gate PASS, 0 mortes.
- 4.2b1: os três `z:` só abrem se o save já os tiver liberados.
- 4.2b2a: corrupção de alicórnios vira necrocorns (`corromper`, `model.js`); o progresso zera no reset; nenhum save guardado tem necrocorns, conferir sempre com cópia editada.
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
