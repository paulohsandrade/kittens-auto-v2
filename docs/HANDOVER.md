# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-30

## Next step (read ONLY this section when /next runs)
Goal: passo 7.3b (BACKLOG item 1): o planner, com `fullPlan`, escolhe embaixadas (`em:raça`).
Route: sonnet+quick (quebrar antes se não couber num chat)
Read first: `tools/model/planner.js` (`adaptSnapshot`, `AS_BEFORE`, `variants`, `mutate`, `evaluation`); grep `racas` em `tools/model/reader.js` e no script (retrato do save não leva as raças); `tools/model/model.js` entrada `em:` em `avancar`.
Do: 1. Opção `fullPlan` (desligada); ligada, simular com `relGame` e levar raças no retrato. 2. `mutate` insere `['em:'+raça,1]` das raças abertas. 3. Teste próprio; pelo runner: `embassytest.py`, `phototest.py`, `modelparity.py`.
Done when: a embaixada entra no plano quando reduz o custo; com `fullPlan` desligado o plano é idêntico ao de hoje.
Do NOT: mudar o script embutido; editar `tables.js` à mão (é gerado); esquecer que código que lê itens do plano por índice não aceita `em:`.
Ask me before: mudar o que o script faz no jogo real.

## After that
- 7.3c trocas e embaixadores; 7.3d exploradores.
- 7.4 planner entre todos os itens (fecha o PR1).
- PR2: script executa (7.5 a 7.8).

## Now
- Prontos atrás de `relGame`: blocos 1 a 6 e passos 7.1 e 7.2 (conversões de pasto, aqueduto, anfiteatro e biblioteca/data center; microchip). 327 saves sem falha, nenhum valor fora, modelparity 0%, 0 mortes.
- 7.3a: o modelo executa `em:raça` no plano (espera a cultura e compra; ignora sem `relGame`), teste `embassytest.py`. O planner ainda não a propõe, não converte, não troca com as raças novas, não envia exploradores nem coloca embaixadores; o cálculo de trocas ignora o bônus do emprego.
- 6.4/6.5 conferidos em cópia descartável (cenas `embaixadores`, `anciaos`); a chegada aleatória dos anciões não é modelada.
- 6.1: o que as zebras liberam vem só do save. 6.2: fora as trocas garantidas e ouro mais caro por poluição.
- 5.3: perks no reset conferidos só no modelo. 5.2: filme `lua10` compara só urânio e unobtainium; fora botão desligar de prédio espacial e urânio do planetCracker. `sp:` de outros planetas não compráveis.
- 4.2: limites de zebras e `navigationDiplomacy` sem efeito; `z:` e pactos só abrem se o save permitir (usar cópia editada). Praise não é ação.
- Espaçoporto não é comprável no modelo.
- k130: 378,5 anos em 24 seeds, 0 mortes (não remedido).
- `kittens-auto.js` ainda embute o modelo antigo (`tools/embed_model.js`, manual). 3.10.0: botão "Moon" (desligado).
- Não provado no save real: botão Moon, energia 3.8.0, promoção, Adore/Transcend, painel, replano em mais de 1 save. Modelo às vezes congela (g48 y45).

## Gotchas
- Trava `.claude/hooks/so_quick.py`: o chat principal não busca, não lê arquivo grande nem roda o runner; delegar ao `quick`.
- O "0 falhas" do `phototest.py` não olha os valores: conferir a coluna "fora" do `PHOTO_REPORT.md`.
- Fora de `relGame`, o `E` do modelo é nulo: proteger leituras novas.
- Filme contra o jogo: um por processo; falta de energia só aplica ao atualizar o cache (`cenas.assentar`). Cena nova de filme entra em `FILMS` (`phototest.py`); usar `semGatos`.
- Armazenamento da torre de transmissão só muda quando o jogo roda o tick.
- Script Node que abre o jogo: usar `process.stdout.write`. Save carregado mostra fundidoras cheias sem minério: `phototest.js` roda 1 tick na cópia.
- `gen.js`: item em `CALC` perde os efeitos da tabela (repor em `efeitos`, `model.js`); não copiar efeito só de Iron Will. Perks e reset também em `game.js`.
- Limite de gatos que vale: `village.sim.maxKittens`.
- Raça amiga recebe metade do bônus de standing; `standingRatio` inclui caravanserai; `tradeRatio` dos entrepostos fora do `E`: somar `.015 * c[B.tradepost]`.

## Open questions
- Nenhuma.
