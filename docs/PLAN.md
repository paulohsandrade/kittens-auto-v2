# Plano atual (única fonte; 2026-12-29)

Fatos do jogo: `GAME_KNOWLEDGE.md`. Fila: `BACKLOG.md`. `archive/` é só consulta: se discordar daqui, vale este. Versão completa anterior: `archive/PLAN-2026-12.md`.

## Meta da campanha
- Menor **tempo total de jogo, somando as partidas**, até comprar as Metaphysics iniciais com Renaissance (~1.375 paragon), com **0 mortes**.
- ~~**TT total ≥ número de resets**~~ (adiantado conta): **suspenso (2026-12-31)**. Nova regra: otimizar a chegada a X gatinhos e, ao mesmo tempo, maximizar o worship da partida para converter em TT no fim (ideal ~1 TT por partida, não fixo; aceita até 10% de tempo a mais por partida para 1 TT). Texto antigo: pode virar priest todo gatinho dispensável para a comida. Se ficar ruim demais, o dono recalibra.
- A 1ª partida pode passar de 130 gatinhos se render mais paragon ou TT depois. Da 2ª em diante: ir pelo menos até a Lua, pesquisar Metaphysics e gastar o paragon.
- T(130) é só marco e teste de regressão (378,5 anos, 24 seeds).

## Como o script funciona hoje (3.10.0)
- `kittens-auto.js` é o userscript; segue lista embutida (`champion.plan`) e replaneja em Web Worker. Começa desligado; "Observe only" no primeiro uso real.
- Evita falta de energia depois dos 130 e promove o líder. Não compra Lua, perks nem Apocrypha.

## Ordem de trabalho: modelar tudo antes de otimizar
Primeira leva (~12 PRs; o script do dono não muda até o bloco 7). Listas de itens: `archive/PLAN-2026-12.md`.
**Substituído (2026-12-31):** a numeração e a ordem atuais estão em `docs/BACKLOG.md` (passos 1 a 34); esta lista é só consulta.

1. **Motor geral e régua da foto** (2 PRs): erro ≤ 0,1%, sem autocorreção; relatório do que falta.
2. **Energia e indústria** (1): foto ≤ 0,1% com e sem falta de energia; filme sem combustível bate.
3. **Resto da Terra** (2): cada item em ≥ 1 foto dupla, ≤ 0,1%.
4. **Prestígio e religião** (2): foto ≤ 0,1%; estado após reset igual ao do jogo.
5. **Lua e Metaphysics** (2): foto ≤ 0,1%; filme de 10 anos de unobtainium ≤ 2%.
6. **Comércio e embaixadas**, raças do início (1): preços exatos; ganho médio ≤ 2%.
7. **Ligar tudo** (2): planner escolhe entre todos os itens e o script executa. Velocidade no limite; gate PASS; 0 mortes.

**Substituído (2026-12-31):** os itens (8) a (11) abaixo estão na ordem do `docs/BACKLOG.md` (passos 8 a 12 e 21 a 27 aqui valem só como referência). Depois: (8) **Placar da campanha** (valor de +10 paragon, +1 TT e custo da regra do TT; detalhes no archive). (9) **Experimento do otimizador**. (10) **Campanha completa**. (11) **Segunda leva** (~6-8 PRs): F5, F6, F7.

## Como conferir a paridade
- **Foto:** um save, jogo x modelo. **Filme:** 1-10 anos, jogo de teste.
- Sem autocorreção (`criar(snap, { calibrar: false })`); molde `tools/model/religiontest.js`. Copiar a fórmula geral, não item por item.
- Saves editados só em cópias descartáveis; nunca o save do dono.
- Sem T(130) por mecânica nos blocos 1-6. Sem paridade em 2 rodadas: marcar "não modelado" (o planner não pode rejeitar por isso) e seguir.

**Lacunas** (confirmar no bloco 1): 256 itens com preço, muitos sem efeito: 6/33 prédios, 55/98 upgrades, 42/61 políticas. Resto no archive.
**Pede estratégia:** perguntas no archive.

## Experimento do otimizador (fora do script do dono)
**Substituído (2026-12-31):** o otimizador não é adiado. Ordem e critérios em `docs/BACKLOG.md`: passos 21 a 27; decisão pelo passo 25. Os números abaixo são antigos.
- A (planner atual) contra B e C (otimizadores), com mesmo tempo de cálculo. Definições no archive.
- Prova 1: 12 saves novos, até 130. Prova 2: 12 saves aos 130, até Apocrypha e Transcendence. Jogo de teste: 6 saves por prova, mesmas seeds.
- Aprova: Prova 1 até 3% mais lenta na mediana e 8% no p90; Prova 2 ≥ 5% mais rápida em 9/12 (modelo) e 4/6 (jogo); 0 mortes; ≤ 2 minutos.
- Desiste após 2 rodadas: mediana > 8% pior, sem ganho na Prova 2 ou morte. Se só a Prova 1 falhar: lista até 130, otimizador depois.

## Regras de desenho
- Planejar só lê o jogo. A guarda de segurança tem a palavra final e funciona sem planner.
- Tempo medido em ticks, não no calendário (Shatter o adianta). Prestígio, políticas e desafios entram como dados.
- O script nunca troca de meta sozinho: recomenda e o dono escolhe.
- Compra do jogador prevista no plano: absorver. Atraso ≥ 0,5 ano, venda ou compras estranhas: conferir. Reset, desafio, save carregado, morte, meta nova: recalcular. Trocar de plano só com ganho > 1 ano e 2%; não refazer o que o jogador vendeu.
- Painel em inglês, com os nomes do jogo. Aba em segundo plano atrasa o script (risco de fome): pulso pelo Worker. Jogo atualizado ou outro script: pausar o que é sem volta.

## Chaves das ações sem volta
- Ligada só **Auto-Praise**. Desligadas: Adore, Transcend, Metaphysics, Burn Paragon (queimar não é gastar), Shatter, Refine TC, Sacrifice, Cryptotheology, Pacts, Feed Leviathans, políticas fora do plano, Reclaim Reserves, Reset, Start Challenge, Moon.
- Desligada: painel só sugere, com motivo e ganho. Antes de 130, reset só se sugere.
- Antes de ação sem volta (menos Praise), copiar o save. Testes ligam chaves de fora, sem mudar o padrão.

## Reset, religião e Metaphysics
- Reset dá `gatinhos - 70` de paragon (130 → 60; 170 → 100; 220 → 150), gastável só na partida seguinte.
- Metaphysics exige a tecnologia na partida (55 mil de science, 5 unobtainium do Lunar Outpost). Renaissance 750 (obrigatória); demais custos no archive.
- Adore: Worship/1e6 × (TT+1)² × 1,01. Regra atual: no meio da partida só se a fé recuperar ≥ 90% do bônus solar em 1 ano, máximo 1/ano. Transcend só com epiphany ≥ 1,5x o custo ou no fim. Antes do reset: Praise, Transcend, Adore. (Substituído 2026-12-31: vale o `docs/BACKLOG.md` passo 3: Praise, Transcend se já der, Adore, Transcend de novo.) Sem Apocrypha o reset leva 0 de worship.
- Conselho de reset só sugere, usando "Adore quando pagar o próximo TT" (meta padrão TT 5).

## Energia e Lua (medidas)
- Falta de energia não mata, mas corta produção (piso 25%). Consumo ≤ 95% da produção de inverno.
- Cadeia até a Lua (~36 poços; Moon Mission com 45 mil de óleo) no archive. Aço é o gargalo provável.
- Saves de 130 não têm óleo nem Rocketry. Até a Lua: 1.235 anos sem mexer, 236 com geólogos, brocas e calcinadoras. Electronics em 98,5 anos (mediana). Teto do dono: 350 anos após os 130.

## Bloco 6: o que falta (2026-12-29)
Já há: troca com zebras, entreposto, parte das políticas. Falta: raças, outras trocas, standing por raça, embaixadas, embaixador, `ambassadors`, `treaties`, leviatãs (diplomacy.js, village.js:163, prestige.js:191).

Depois da Lua: F5.

## Fases posteriores
- **F5 (espaço):** foguetes com preço, viagem, requisito; óleo +5% por unidade. Pronto: Helios em 20/20 seeds, p90 ≤ 8%.
- **F6 (desafios):** 9 desafios (lista no archive; Post-Apocalypse por último). Começar um reseta o jogo; medir retorno em 10 e 20 partidas. Pronto: cada um vencido em 10/10 seeds.
- **F7:** detalhar com saves reais; contas em `archive/ARCHITECTURE_V4_ENDGAME.md`.

## Riscos
- Velocidade no navegador (~250 itens): medir a cada bloco; até 1,5x seguir, acima de 2x acelerar antes.
- Não simulado: TT 5 possível, TT 6 arriscado, TT 7+ inviável com bônus atuais; 10 resets pedem ~208 gatinhos por partida; acima de ~170 nada foi validado.

## A revisitar
- Nunca testado no jogo real: Moon, energia, líder, Adore/Transcend, painel de reset, replano em mais de 1 save, pasto de unicórnios.
- Modelo às vezes congela (g48 y45): replano falso. Conselho nunca mandou "resetar agora" (teste fraco).
- Medir sem o bônus de dezembro. Acelerar `fastcore.js`, com jogo idêntico (`same_game.py`).

## Não tentar de novo (sem motivo novo)
Pesos do script guloso antigo; ordem fixa à mão; motor em C++/Rust/WASM ou GPU/RL; pular ticks (wake); filas por material; variantes de líder e comércio além da promoção. Motivos no archive.

## Bloco 4: o que falta de religião e perks (4.1a, 2026-12-29)
PR 1 = muda a campanha até as Metaphysics iniciais. PR 2 = resto (nada foi descartado). Caminhos: jogo em `js/`, salvo `game.js`. Efeitos completos da tabela original: `archive/PLAN-2026-12.md`.

PR 1:
- Praise (pronto): worship += faith × (1+apocrypha), religion.js:1600
- sunAltar, basilica (prontos): buildings.js:1999, 2010
- fé por tick e Adore no reset (pronto): religion.js:630; game.js:5613
- holyGenocide: `getHGScalingBonus` na produção e nos engenheiros, religion.js:1558; game.js:3694
- willenfluff, pawgan (nascimento +75% / +150%): prestige.js:281-301
- codexVox, codexLogos, codexAgrum (bônus de craft): prestige.js:19-59
- chronomancy, astromancy (eventos ×1,1; estrelas ×2): calendar.js:262-265
- anachronomancy (time crystals e chronophysics no reset): game.js:5510, 5649

PR 2:
- diplomacy, navigationDiplomacy, ambassadors, treaties (usado no bloco 6): diplomacy.js:588, 669
- zebraDiplomacy, zebraCovenant: calendar.js:644
- unicornmancy, alicornmancy: calendar.js:500; religion.js:763
- numerology, numeromancy: calendar.js:323, 342
- voidOrder (fé extra com Apocrypha/4): religion.js:629
- megalomania, blackCodex, codexLeviathanianus, carnivals, adjustmentBureau, ascoh (só liberam itens ou telas): prestige.js
- Cryptotheology (pedem relics): blackObelisk, blackNexus, blackCore, blackLibrary, blackRadiance, blazar, mausoleum, holyGenocide (compra), darkParacosm: religion.js:1259-1461
- ziggurats fora do modelo: marker, unicornNecropolis, blackPyramid (religion.js:879-967); 7 pactos e necrocorns (religion.js:2578-2880)
- ziggurats no modelo (conferir): ivoryMeteorRatio, tcRefineRatio, alicornPerTick, limites de desafio: religion.js:636-870

4.1b (2026-12-29): as 4 primeiras já estavam no modelo; religiontest 0,0000% em 300 saves (job p41b_relig), fé por tick pior 0,00216% em 179 saves (PHOTO_REPORT). Praise não é ação no modelo: a fé que passa do limite vira worship. A conversão do voidOrder é PR 2.
