# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-29

## Next step (read ONLY this section when /next runs)
Goal: passo 5.2 (BACKLOG item 1, PR 1): produção do `moonOutpost` (urânio, unobtainium, estoque, energia) e bônus da `moonBase` no modelo.
Route: sonnet+quick (leitura e busca pelo `quick`)
Read first (pedir ao `quick`): `docs/PLAN.md` "Bloco 5"; `js/space.js` do jogo (linhas 24 e 332-412); em `tools/model/`: grep "moonOutpost", "moonBase", "Sp", "spFx".
Do: 1. Modelar produção e bônus, atrás de `relGame`. 2. Conferir com save editado em cópia. 3. `quick` roda `phototest.py`, `modelparity.py` e `gate.py` pelo runner, mais filme de 10 anos.
Done when: foto ≤ 0,1% (coluna "fora" = 0); filme de 10 anos de unobtainium ≤ 2%; gate PASS; 0 mortes.
Do NOT: mexer em `kittens-auto.js`; contar efeito de prédio espacial duas vezes (o save já entra por `s.fora`).
Ask me before: deixar algo de fora do 5.2.

## After that
- Passo 5.3 (PR 2, só os 11 perks iniciais); blocos 6 e 7; campanha, otimizador, segunda leva.
- Bloco 6: emprego de embaixador, embaixadas e tratados (perks `ambassadors` e `treaties`).
- Bloco 7: comprar data center (microchip) e converter prédios para o segundo estágio.

## Now
- Prontos atrás de `relGame`: blocos 1 a 4 e o passo 5.1: 327 saves sem falha, nenhum valor fora, modelparity 0%, gate PASS, 0 mortes.
- 5.1: preços e armazenamento iguais ao jogo; outros bônus dos prédios espaciais comprados pelo modelo não conferidos. `sp:` de outros planetas não são compráveis.
- 4.2c sem efeito no modelo: limites de zebras, `navigationDiplomacy`. 4.2d: ciclo fixo no valor do save.
- Os três `z:` e os pactos só abrem se o save permitir.
- Nenhum save guardado tem necrocorns nem pactos: conferir com cópia editada. Karma por milênio só comparado sem pactos.
- Fora de `relGame`, o `E` do modelo é nulo: proteger leituras novas.
- O "0 falhas" do `phototest.py` não olha os valores: conferir a coluna "fora" do `PHOTO_REPORT.md`.
- Holy Genocide: ganho de XP fora (decisão do dono). Praise não é ação no modelo.
- Data center e espaçoporto não são compráveis no modelo.
- 3.10.0: botão "Moon" (desligado) faz produção para a Lua e Electronics.
- k130: 378,5 anos em 24 seeds, 0 mortes (comparar com isso).
- `kittens-auto.js` ainda embute o modelo antigo (`tools/embed_model.js`, manual).
- Não provado no save real: botão Moon, energia 3.8.0, promoção, Adore/Transcend, painel, replano em mais de 1 save.
- Modelo às vezes congela (g48 y45): replano falso.
- Para o 5.3: em `avancar`, o laço pode parar antes de registrar a meta quando ela é a última compra.

## Gotchas
- Trava `.claude/hooks/so_quick.py`: o chat principal não busca, não lê arquivo grande nem roda o runner; delegar ao `quick`.
- Filme contra o jogo: um por processo. O jogo só aplica falta de energia ao atualizar o cache (`cenas.assentar`).
- Script Node que abre o jogo: usar `process.stdout.write`.
- Save carregado mostra fundidoras no valor cheio sem minério: `phototest.js` roda 1 tick na cópia.
- `gen.js`: item em `CALC` perde os efeitos da tabela; repor em `efeitos` (`model.js`).
- Jogo novo em Node nasce em Iron Will: `gen.js` não pode copiar efeito que só vale nesse modo.
- Perks e reset também estão em `game.js`.
- Limite de gatos que vale: `village.sim.maxKittens`.

## Open questions
- Nenhuma.
