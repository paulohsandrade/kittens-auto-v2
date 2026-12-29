# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-29

## Next step (read ONLY this section when /next runs)
Goal: passo 4.2d (BACKLOG, item 1): unicórnios, ciclos, voidOrder e os perks que só liberam; fecha o PR 2.
Route: sonnet+quick (toda leitura e busca pelo `quick`)
Read first (pedir ao `quick` só o resumo): `docs/PLAN.md` (fim, lista "PR 2" do bloco 4); unicornmancy, alicornmancy, numerology, numeromancy, voidOrder em `calendar.js`/`religion.js`/`prestige.js` do jogo; commit `bfa521b` (perk).
Do: 1. Listar o que falta e o efeito de cada um (inclusive os "conferir" dos zigurates). 2. Modelar e conferir com save de teste editado, só em cópia no scratchpad (`phototest.js`). 3. Pelo runner, um por vez: `phototest.py`, `modelparity.py`, `gate.py`, `resettest.py` (formula, noise, worship, cases).
Done when: save com os itens bate (≤0,1%), 327 saves sem falha, coluna "fora" 0, modelparity 0%, resettest sem erro, gate PASS, 0 mortes.
Do NOT: mexer em `kittens-auto.js`; alterar o save do dono; começar o bloco 5.
Ask me before: deixar algum efeito de fora.

## After that
- Blocos 5 a 7; campanha, otimizador, segunda leva.
- Bloco 6: emprego de embaixador, embaixadas e tratados (perks `ambassadors` e `treaties`).
- Bloco 7 inclui comprar data center (microchip) e converter prédios para o segundo estágio.

## Now
- Prontos atrás de `relGame`: blocos 1, 2, 3, PR 1 do bloco 4, 4.2a, 4.2b e 4.2c (perk `diplomacy` na chance de troca com as zebras): 327 saves sem falha, nenhum valor fora, modelparity 0%, gate PASS, 0 mortes.
- 4.2c sem efeito no modelo: limites de zebras (o jogo já aplica ao número lido do save), `navigationDiplomacy` (só quando as raças aparecem).
- Os três `z:` e os pactos só abrem se o save permitir (liberados ou mausoléu/radicalXenophobia).
- Nenhum save guardado tem necrocorns nem pactos: conferir sempre com cópia editada.
- Karma por milênio só comparado com o jogo sem pactos comprados.
- Fora de `relGame`, o `E` do modelo é nulo: proteger leituras novas (o `modelparity.py` quebra).
- 4.2a: efeitos sem mecânica no modelo não mudam nada. Itens já comprados não provados contra o jogo.
- Anachronomancy só carrega cristais e chronophysics pelo reset (`reset.js`, `guardado`); o modelo não os usa.
- O "0 falhas" do `phototest.py` não olha os valores: conferir a coluna "fora" do `PHOTO_REPORT.md`.
- Holy Genocide: ganho de XP fora (decisão do dono). Praise não é ação no modelo.
- Data center e espaçoporto não são compráveis no modelo (preços em `estagios`, `tables.js`).
- 3.10.0: botão "Moon" (desligado) faz produção para a Lua e Electronics; desligado = 3.8.0.
- k130: 378,5 anos em 24 seeds, 0 mortes (comparar com isso).
- `kittens-auto.js` ainda embute o modelo antigo (`tools/embed_model.js`, manual).
- Não provado no save real: botão Moon, energia 3.8.0, promoção, Adore/Transcend, painel, replano em mais de 1 save.
- Modelo às vezes congela (g48 y45): replano falso.

## Gotchas
- Trava `.claude/hooks/so_quick.py`: o chat principal não busca, não lê arquivo grande nem roda o runner; delegar ao `quick`.
- Filme contra o jogo: um por processo (`node_game` reaproveita o estado). O jogo só aplica falta de energia ao atualizar o cache (`cenas.assentar`).
- Script Node que abre o jogo: `console.log` fica mudo, usar `process.stdout.write`.
- Save carregado mostra fundidoras no valor cheio mesmo sem minério: `phototest.js` roda 1 tick na cópia.
- `gen.js`: item em `CALC` perde os efeitos da tabela; repor em `efeitos` (`model.js`).
- Jogo novo em Node nasce em Iron Will: `gen.js` não pode copiar efeito que só vale nesse modo.
- Perks e reset também estão em `game.js` (raiz do jogo).
- Limite de gatos que vale: `village.sim.maxKittens`.

## Open questions
- Nenhuma.
