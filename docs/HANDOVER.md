# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-29

## Next step (read ONLY this section when /next runs)
Goal: passo 4.1f (BACKLOG): rodar `phototest.py`, `modelparity.py` e medir a velocidade do modelo; fechar o PR 1 do bloco 4.
Route: sonnet+quick (toda leitura e busca pelo `quick`)
Read first (pedir ao `quick` só o resumo): critério do bloco 4 PR 1 em `docs/PLAN.md`; como rodar `modelparity.py` e medir velocidade (grep em `tools/harness/`).
Do: 1. Pelo runner, um por vez: `phototest.py`, `modelparity.py`, `resettest.py formula`, `gate.py`. 2. Velocidade em `saves/y200.txt` (50 e 200 anos, até 130 gatos). 3. Comparar com os números de "Now"; corrigir o que sair da meta.
Done when: 327 saves sem falha, nenhuma coluna "fora" acima de 0, modelparity 0%, velocidade sem piora relevante, gate PASS, 0 mortes.
Do NOT: mexer em `kittens-auto.js`; alterar o save do dono; começar o 4.2a.
Ask me before: aceitar piora de velocidade ou item fora da meta.

## After that
- Passos 4.2a a 4.2d; blocos 5 a 7; campanha, otimizador, segunda leva.
- Bloco 7 inclui comprar data center (microchip) e converter prédios para o segundo estágio.

## Now
- Blocos 1, 2 e 3 prontos, atrás de `relGame`: 327 saves sem falha, valores ≤ 0,1%, cenas e filmes na meta, modelparity 0%.
- Bloco 4: lista (4.1a), religião (4.1b), Holy Genocide (4.1c), perks de nascimento/codex (4.1d) e chrono/astro/anachronomancy (4.1e) feitos.
- Anachronomancy só carrega cristais e chronophysics pelo reset (`reset.js`, campo `guardado`); o modelo não os usa.
- O "0 falhas" do `phototest.py` não olha os valores: conferir a coluna "fora" do `PHOTO_REPORT.md` (o erro do 4.1c passou assim).
- Holy Genocide: produção, caça das zebras, engenheiros, moradia reduzida e superlotação. Ganho de XP fora (decisão do dono).
- Praise não é ação no modelo: a fé acima do limite vira worship.
- Segundo estágio: preços em `estagios` (`tables.js`); data center e espaçoporto não são compráveis no modelo.
- Velocidade em `saves/y200.txt`: 50 anos 24 ms, 200 anos 63 ms, até 130 gatos 223 ms.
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
