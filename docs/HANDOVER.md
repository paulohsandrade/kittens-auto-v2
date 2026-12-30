# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-29

## Next step (read ONLY this section when /next runs)
Goal: passo 6.4 (BACKLOG item 1): perks `ambassadors` e `treaties` e emprego de embaixador (limite, efeitos, consumo) no modelo.
Route: sonnet+quick (leitura e busca pelo `quick`)
Read first (pedir ao `quick`): em `..\nuclear-unicorn\kittensgame\js`: grep `ambassador`, `treaties`, `embassy`; em `tools/model`: `precoEmbaixada`, `comprarEmbaixada` (já feitos no 6.3) e o que lê o nível de embaixadores.
Do: modelar os dois perks e o emprego atrás de `relGame`; comparar no `phototest.js` (uma linha por item no relatório).
Done when: os dois perks compráveis no reset e o emprego com os números do jogo; foto 0 fora, modelparity 0%, gate PASS, 0 mortes.
Do NOT: mexer em `kittens-auto.js`.
Ask me before: deixar algo do 6.4 de fora.

## After that
- Bloco 6: passo 6.5 (leviatãs e anciões, troca e alimentação).
- Bloco 7: comprar data center (microchip), converter prédios para o segundo estágio, script executa.
- Depois: campanha, otimizador, segunda leva.

## Now
- Prontos atrás de `relGame`: blocos 1 a 5 e passos 6.1 a 6.3. 327 saves sem falha, nenhum valor fora, modelparity 0%, gate PASS, 0 mortes.
- 6.3: modelo calcula preço e compra de embaixada (desconto Big Stick fixo em 15%, pois as tabelas não trazem efeito de políticas nesse caso); o planejador ainda não compra embaixadas; `comprarEmbaixada` não tem teste próprio (só o preço e o nível são comparados).
- 6.2: `troca(raça, estação)` dá custo e ganho médio, mas o planejador não a usa. Recursos à venda seguem o que o save liberou; fora: trocas garantidas do jogo e ouro mais caro por poluição.
- 6.1: `descobrir` existe, mas o planejador não envia exploradores; no sorteio da primeira raça o modelo pega a primeira da lista; o que as zebras liberam vem só do save.
- 5.3: perks no reset conferidos só dentro do modelo, não contra o jogo.
- 5.2: filme de 10 anos (`lua10`) compara só urânio e unobtainium; madeira, ferro, aço e placa desviaram até 15%. Fora: botão desligar de prédio espacial e urânio do planetCracker.
- 5.1: outros bônus dos prédios espaciais comprados pelo modelo não conferidos. `sp:` de outros planetas não são compráveis.
- 4.2c sem efeito no modelo: limites de zebras, `navigationDiplomacy` nas trocas. 4.2d: ciclo fixo no valor do save.
- Os três `z:` e os pactos só abrem se o save permitir.
- Nenhum save guardado tem necrocorns nem pactos: conferir com cópia editada.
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
- Standing: raça amiga recebe metade do bônus; o efeito `standingRatio` inclui o caravanserai.
- O efeito `tradeRatio` dos entrepostos não está no `E`: somar `.015 * c[B.tradepost]`.

## Open questions
- Nenhuma.
