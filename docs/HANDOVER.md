# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-29

## Next step (read ONLY this section when /next runs)
Goal: passo 6.1 (BACKLOG item 1): raças, standing e falha de troca no modelo.
Route: sonnet+quick (leitura e busca pelo `quick`)
Read first (pedir ao `quick`): `js/diplomacy.js` do jogo (475, 582-604, 813-836, 1111-1116); em `tools/model/model.js`: 427, 599, 773-776, 1091.
Do: modelar atrás de `relGame` e ler o estado das raças do save.
Done when: critério do 6.1 no BACKLOG; foto 0 fora, modelparity 0%, gate PASS, 0 mortes.
Do NOT: mexer em `kittens-auto.js`.
Ask me before: deixar algo do 6.1 de fora.

## After that
- Bloco 7; campanha, otimizador, segunda leva.
- Bloco 6: emprego de embaixador, embaixadas e tratados (perks `ambassadors` e `treaties`).
- Bloco 7: comprar data center (microchip) e converter prédios para o segundo estágio.

## Now
- Prontos atrás de `relGame`: blocos 1 a 5: 327 saves sem falha, nenhum valor fora, modelparity 0%, gate PASS, 0 mortes.
- 5.3: perks no reset conferidos só dentro do modelo, não contra o jogo. `adjustmentBureau` e `anachronomancy` não têm outro efeito além do já modelado no reset.
- 5.2: filme de 10 anos (`lua10`) compara só urânio e unobtainium; madeira, ferro, aço e placa desviaram até 15%. Fora: botão desligar de prédio espacial e urânio do planetCracker.
- 5.1: outros bônus dos prédios espaciais comprados pelo modelo não conferidos. `sp:` de outros planetas não são compráveis.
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
