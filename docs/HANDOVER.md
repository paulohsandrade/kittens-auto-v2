# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-29

## Next step (read ONLY this section when /next runs)
Goal: quebrar o bloco 5 (BACKLOG item 1: espaço até a Lua e Metaphysics, 2 PRs) em passos de um chat, com a lista do que falta; sem código ainda.
Route: sonnet+quick (toda leitura e busca pelo `quick`)
Read first (pedir ao `quick` só o resumo): `docs/PLAN.md` (bloco 5 ou o plano do bloco; se não houver, `docs/archive/PLAN-2026-12.md`, grep "Bloco 5"); `space.js`, `prestige.js` do jogo; grep "sp:" em `tools/model/gen.js` e `model.js`.
Do: 1. Listar o que o modelo já tem e o que falta para a Lua e Metaphysics. 2. Gravar os passos no `BACKLOG.md` (cada um com "pronto quando") e a lista no `PLAN.md`. 3. Commit.
Done when: BACKLOG com sub-passos do bloco 5 e a lista do que falta no PLAN (PLAN ≤1500 palavras).
Do NOT: mexer em `kittens-auto.js`; começar a modelar.
Ask me before: deixar algo de fora do bloco 5.

## After that
- Passos do bloco 5; blocos 6 e 7; campanha, otimizador, segunda leva.
- Bloco 6: emprego de embaixador, embaixadas e tratados (perks `ambassadors` e `treaties`).
- Bloco 7 inclui comprar data center (microchip) e converter prédios para o segundo estágio.

## Now
- Prontos atrás de `relGame`: blocos 1, 2, 3 e o 4 inteiro (PR 1 e PR 2, até 4.2d): 327 saves sem falha, nenhum valor fora, modelparity 0%, gate PASS, 0 mortes.
- 4.2c sem efeito no modelo: limites de zebras (o jogo já aplica ao número lido do save), `navigationDiplomacy` (só quando as raças aparecem).
- 4.2d: o modelo fixa o ciclo no valor do momento do save.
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
- Dono ainda não aprovou deixar fora do modelo: refino de lágrimas em cristais do tempo; regras dos desafios de unicórnio e pacifismo; ciclos sobre produção no espaço, entangler e elevador; carnavais mais longos; ciclo mudando com o tempo.
