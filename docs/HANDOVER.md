# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-29

## Next step (read ONLY this section when /next runs)
Goal: quebrar o Bloco 6 (BACKLOG item 1: comércio e embaixadas) em passos de um chat.
Route: sonnet+quick (leitura e busca pelo `quick`)
Read first (pedir ao `quick`): `docs/PLAN.md` (grep "bloco 6"); `js/diplomacy.js` do jogo; em `tools/model/`: grep "embass", "ambassador", "treat", "trade", "stand".
Do: 1. Listar o que falta no modelo (comércio, embaixadas, tratados, emprego de embaixador). 2. Quebrar em passos 6.x no BACKLOG, cada um com "pronto quando". 3. Fazer só o primeiro se couber.
Done when: passos 6.x no BACKLOG e lista do que falta no PLAN.
Do NOT: mexer em `kittens-auto.js`; estourar o limite de palavras do PLAN.md (1477/1500).
Ask me before: deixar algo do bloco 6 de fora.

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
