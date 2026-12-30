# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-30

## Next step (read ONLY this section when /next runs)
Goal: passo 7.3e (BACKLOG item 1): exploradores (destravar raças) como ação do plano, com `fullPlan`, ou registrar "não modelado".
Route: sonnet+quick
Read first: grep `explor|abertas|anoDescoberta` em `tools/model/model.js`; `tools/model/planner.js` (`embassies`, `mutate`); `tools/model/embassytest.js`; envio de exploradores em `../nuclear-unicorn/kittensgame/js/diplomacy.js`.
Do: 1. Conferir no jogo custo e quem é destravado (há sorteio?). 2. Se der para modelar sem sorteio, ação no plano (parse, `avancar`, `embassies`); senão, linha "não modelado" em `docs/GAME_KNOWLEDGE.md`. 3. Pelo runner: `embassytest.py`, `phototest.py`, `modelparity.py`.
Done when: a ação entra no plano quando reduz o custo, ou está em "não modelado"; com `fullPlan` desligado o plano é idêntico ao de hoje.
Do NOT: mudar o script embutido; editar `tables.js` à mão (é gerado).
Ask me before: mudar o que o script faz no jogo real.

## After that
- 7.4 planner entre todos os itens (fecha o PR1).
- PR2: script executa (7.5 a 7.8).

## Now
- Prontos atrás de `relGame`: blocos 1 a 6 e passos 7.1 e 7.2 (conversões de pasto, aqueduto, anfiteatro e biblioteca/data center; microchip). 327 saves sem falha, nenhum valor fora, modelparity 0%, 0 mortes.
- 7.3a-d: o modelo executa `em:raça`, `tr:<raça>` e `am:um` (um embaixador a mais); o planner, com `fullPlan`, insere as três (testes `embassytest.py`, `phototest.py`, `modelparity.py` passaram). O plano pode trazer embaixadas neutras (custo igual é aceito); o job fullPlan da cena de teste saiu vazio, então o planner ainda não escolheu troca sozinho. Embaixador não ganhou tempo em nenhum caso da cena. O retrato do script não leva as raças, então o jogo real não muda. O planner não converte nem envia exploradores; o cálculo de trocas ignora o bônus do emprego.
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
- O "0 falhas" do `phototest.py` não olha os valores: conferir a coluna "fora" do `PHOTO_REPORT.md` (gerado pelo teste; acima do limite de tamanho, não editar à mão).
- Fora de `relGame`, o `E` do modelo é nulo: proteger leituras novas.
- Filme contra o jogo: um por processo; falta de energia só aplica ao atualizar o cache (`cenas.assentar`). Cena nova de filme entra em `FILMS` (`phototest.py`); usar `semGatos`.
- Armazenamento da torre de transmissão só muda quando o jogo roda o tick.
- Script Node que abre o jogo: usar `process.stdout.write`. Save carregado mostra fundidoras cheias sem minério: `phototest.js` roda 1 tick na cópia.
- `gen.js`: item em `CALC` perde os efeitos da tabela (repor em `efeitos`, `model.js`); não copiar efeito só de Iron Will. Perks e reset também em `game.js`.
- Limite de gatos que vale: `village.sim.maxKittens`.
- `trocar` usa `stk[0]`: uma chamada de teste direta precisa setá-lo a partir de `r` antes; o ganho das trocas é a média, da estação atual.
- Raça amiga recebe metade do bônus de standing; `standingRatio` inclui caravanserai; `tradeRatio` dos entrepostos fora do `E`: somar `.015 * c[B.tradepost]`.

## Open questions
- Nenhuma.
