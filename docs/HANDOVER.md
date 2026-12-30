# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-30

## Next step (read ONLY this section when /next runs)
Goal: quebrar o bloco 7 (BACKLOG item 1: planner escolhe e script executa tudo) em passos que caibam num chat, sem código.
Route: planner (opus), com os caminhos levantados antes pelo `quick`
Read first (pedir ao `quick`): `docs/PLAN.md` bloco 7; em `tools/model`: `planner.js`, `comprarEmbaixada`, data center, segundo estágio; em `kittens-auto.js`: onde o planner é usado; `tools/embed_model.js`.
Do: 1. `quick` levanta arquivos e linhas. 2. `planner` propõe passos 7.1, 7.2... (2 PRs), cada um com "pronto quando". 3. Gravar no BACKLOG.
Done when: BACKLOG com os passos do bloco 7 e critérios.
Do NOT: escrever código; ligar o botão "Moon".
Ask me before: mudar o que o script faz no jogo real.

## After that
- Bloco 7: comprar data center (microchip), converter prédios para o segundo estágio, script executa.
- Depois: campanha, otimizador, segunda leva.

## Now
- Prontos atrás de `relGame`: blocos 1 a 6. 327 saves sem falha, nenhum valor fora, modelparity 0%, gate PASS, 0 mortes.
- O planejador ainda não compra embaixadas, não troca com as raças novas, não envia exploradores nem coloca embaixadores; o cálculo de trocas dele ignora o bônus do emprego. `comprarEmbaixada` sem teste próprio.
- 6.4: emprego de embaixador conferido em cópia descartável (cena `embaixadores` em `cenas.js`).
- 6.5: troca e anciões conferidos em cópia descartável (cena `anciaos`); a chegada aleatória dos anciões não é modelada (só a visita que está no save).
- 6.2: fora as trocas garantidas do jogo e ouro mais caro por poluição. 6.1: o que as zebras liberam vem só do save.
- 5.3: perks no reset conferidos só dentro do modelo. 5.2: filme `lua10` compara só urânio e unobtainium (outros desviaram até 15%); fora botão desligar de prédio espacial e urânio do planetCracker. 5.1: outros bônus espaciais não conferidos; `sp:` de outros planetas não compráveis.
- 4.2: limites de zebras e `navigationDiplomacy` sem efeito; ciclo fixo no save; `z:` e pactos só abrem se o save permitir (nenhum save guardado tem: usar cópia editada). Ganho de XP do Holy Genocide fora (dono). Praise não é ação.
- Data center e espaçoporto não são compráveis no modelo.
- k130: 378,5 anos em 24 seeds, 0 mortes (não remedido depois dos itens `k:` novos).
- `kittens-auto.js` ainda embute o modelo antigo (`tools/embed_model.js`, manual). 3.10.0: botão "Moon" (desligado).
- Não provado no save real: botão Moon, energia 3.8.0, promoção, Adore/Transcend, painel, replano em mais de 1 save. Modelo às vezes congela (g48 y45).

## Gotchas
- Trava `.claude/hooks/so_quick.py`: o chat principal não busca, não lê arquivo grande nem roda o runner; delegar ao `quick`.
- O "0 falhas" do `phototest.py` não olha os valores: conferir a coluna "fora" do `PHOTO_REPORT.md`.
- Fora de `relGame`, o `E` do modelo é nulo: proteger leituras novas.
- Filme contra o jogo: um por processo; falta de energia só aplica ao atualizar o cache (`cenas.assentar`).
- Script Node que abre o jogo: usar `process.stdout.write`. Save carregado mostra fundidoras cheias sem minério: `phototest.js` roda 1 tick na cópia.
- `gen.js`: item em `CALC` perde os efeitos da tabela (repor em `efeitos`, `model.js`); não copiar efeito só de Iron Will. Perks e reset também em `game.js`.
- Limite de gatos que vale: `village.sim.maxKittens`.
- Raça amiga recebe metade do bônus de standing; `standingRatio` inclui caravanserai; `tradeRatio` dos entrepostos fora do `E`: somar `.015 * c[B.tradepost]`.

## Open questions
- Posso deixar a chegada aleatória dos anciões fora do modelo (bloco 6 dado por pronto)?
