# Plano atual (única fonte; 2026-12-29)

Fatos do jogo: `GAME_KNOWLEDGE.md`. Fila: `BACKLOG.md`. `archive/` é só consulta: se discordar daqui, vale este.

## Meta da campanha
- Menor **tempo total de jogo, somando as partidas**, até comprar as Metaphysics iniciais com Renaissance (~1.375 paragon), com **0 mortes**.
- **TT total ≥ número de resets** (adiantado conta). Pode virar priest todo gatinho dispensável para a comida. Se ficar ruim demais, o dono recalibra com menos TT.
- A 1ª partida pode passar de 130 gatinhos se render mais paragon ou TT depois.
- Da 2ª em diante: ir pelo menos até a Lua, pesquisar Metaphysics e gastar o paragon.
- T(130) é só marco e teste de regressão (378,5 anos, 24 seeds).

## Como o script funciona hoje (3.10.0)
- `kittens-auto.js` é o userscript; `loader.user.js` baixa o da `main`.
- Segue uma lista embutida (`prototipo-plano-rapido/fase2/champion.plan`, via `tools/embed_plan.js`) e replaneja em Web Worker.
- Modelo em `tools/model/`, embutido por `tools/embed_model.js`. Simulador em `tools/core/`; testes em `tools/harness/`, pelo `tools/runner/`.
- Começa desligado; painel em inglês; "Observe only" no primeiro uso real.
- Já evita falta de energia depois dos 130, promove o líder e, com o botão "Moon" (desligado), faz a produção para a Lua e Electronics. Não compra Lua, perks nem Apocrypha.

## Ordem de trabalho: modelar tudo antes de otimizar
Primeira leva (~12 PRs; o script do dono não muda até o bloco 7):

1. **Motor geral e régua da foto** (2 PRs): itens já modelados com erro ≤ 0,1% nos saves atuais, sem autocorreção; relatório do que falta.
2. **Energia e indústria** (1): steamworks, magneto, reactor, calciner, accelerator, óleo, urânio. Foto ≤ 0,1% com e sem falta de energia; filme sem combustível bate.
3. **Resto da Terra** (2): upgrades, segundo estágio, poluição, políticas, brewery, engenheiros, líder. Cada item em ≥ 1 foto dupla, ≤ 0,1%.
4. **Prestígio e religião** (2): 40 perks, gastar paragon, Apocrypha, Transcendence, priests. Foto ≤ 0,1%; estado após reset igual ao do jogo.
5. **Lua e Metaphysics** (2): foto ≤ 0,1%; filme de 10 anos de unobtainium ≤ 2%.
6. **Comércio e embaixadas**, raças do início (1): preços exatos; ganho médio ≤ 2%.
7. **Ligar tudo** (2): planner escolhe entre todos os itens e o script executa. Nada da leva fora; velocidade no limite; gate PASS; 0 mortes.

Depois: (8) **Placar da campanha**: encadear partidas; quando resetar; valor em anos de +10 paragon, de +1 TT e custo da regra do TT. (9) **Experimento do otimizador**. (10) **Campanha completa**. (11) **Segunda leva** (~6-8 PRs): F5, F6, F7.

Mecânica pronta = o modelo simula, o planner escolhe (hoje ~96 itens, só os das listas) e o script executa.

## Como conferir a paridade
- **Foto:** um save, jogo x modelo (produção, tetos, preços, felicidade, moradia, energia, bônus). **Foto dupla:** com e sem o item (efeito, próximo preço, o que libera).
- **Filme** (1-10 anos, jogo de teste): gatinhos, estações, luxos, falta de combustível, comércio, caça. Sorteios só batem na média.
- Sem autocorreção (`criar(snap, { calibrar: false })`); molde `tools/model/religiontest.js`.
- Copiar a fórmula geral do jogo, não item por item.
- Saves editados só em cópias descartáveis; nunca o save do dono.
- Sem T(130) por mecânica nos blocos 1-6.
- Sem paridade em 2 rodadas: marcar "não modelado" (o planner não pode rejeitar por isso) e seguir.

**Lacunas** (confirmar no bloco 1): 256 itens com preço, muitos sem efeito: 6/33 prédios, 55/98 upgrades, 42/61 políticas. Fora da tabela: energia, poluição, segundo estágio, engenheiros, líder real, embaixadas, desafios, espaço, ziggurat, cryptotheology, time, pactos. Comércio só com zebras.

**Pede estratégia:** políticas sem volta, o que desligar sem energia, empregos, líder, festivais, comércio, hora de Adore/Transcend/priests/reset, ordem dos perks.

## Experimento do otimizador (fora do script do dono)
- A: planner atual. B: otimizador puro, "moeda única" (preço do recurso = anos poupados com um pouco mais dele). C: híbrido (janela de ~100 compras entre todos os itens, até o próximo marco). Mesmo tempo de cálculo.
- Prova 1: 12 saves novos, tempo até 130. Prova 2: 12 saves aos 130, tempo até Apocrypha e Transcendence. Melhor de B/C contra A no jogo de teste (6 saves por prova, mesmas seeds).
- Aprova: Prova 1 até 3% mais lenta na mediana e 8% no p90; Prova 2 ≥ 5% mais rápida em 9/12 (modelo) e 4/6 (jogo); 0 mortes; ≤ 2 minutos.
- Desiste após 2 rodadas: mediana > 8% pior, sem ganho na Prova 2 ou morte. Se só a Prova 1 falhar: lista até 130, otimizador depois.

## Regras de desenho
- Planejar só lê o jogo. A guarda de segurança tem a palavra final e funciona sem planner.
- O tempo é medido em ticks, não no calendário (Shatter o adianta).
- Prestígio, políticas e desafios entram como dados.
- O script nunca troca de meta sozinho: recomenda e o dono escolhe.
- Compra do jogador prevista no plano: absorver. Atraso ≥ 0,5 ano, venda ou compras estranhas: conferir. Reset, desafio, save carregado, morte, meta nova: recalcular. Trocar de plano só com ganho > 1 ano e 2%; não refazer por 10 anos o que o jogador vendeu.
- Painel em inglês, com os nomes do jogo.
- Aba em segundo plano atrasa o script (risco de fome): pulso pelo Worker. Jogo atualizado ou outro script: pausar o que é sem volta.

## Chaves das ações sem volta
- Ligada só **Auto-Praise**. Desligadas: Adore, Transcend, Metaphysics, Burn Paragon (queimar não é gastar), Shatter, Refine TC, Sacrifice, Cryptotheology, Pacts, Feed Leviathans, políticas fora do plano, Reclaim Reserves, Reset, Start Challenge, Moon.
- Desligada: o painel sugere, com motivo e ganho. Antes de 130, reset só se sugere.
- Antes de ação sem volta (menos Praise), copiar o save. Testes ligam chaves de fora, sem mudar o padrão.

## Reset, religião e Metaphysics
- Reset dá `gatinhos - 70` de paragon (130 → 60; 170 → 100; 220 → 150), gastável só na partida seguinte. Paragon: +1% de produção (decrescente até 200%) e +0,1% de armazém.
- Metaphysics exige a tecnologia na partida (55 mil de science, 5 unobtainium do Lunar Outpost). Custos: Diplomacy, Enlightenment, Adjustment Bureau 5; Megalomania 10; Chronomancy 25; Golden Ratio, Astromancy 50; Divine Proportion 100; Anachronomancy 125; Vitruvian Feline 250; Renaissance 750 (obrigatória). Compra quando o plano quiser.
- Adore: Worship/1e6 × (TT+1)² × 1,01. Regra atual: no meio da partida só se a fé recuperar ≥ 90% do bônus solar em 1 ano, máximo 1/ano. Transcend só com epiphany ≥ 1,5x o custo ou no fim. Antes do reset: Praise, Transcend, Adore. Sem Apocrypha o reset leva 0 de worship.
- Conselho de reset só sugere, usando "Adore quando pagar o próximo TT" (meta padrão TT 5). Até TT 4, esperar sempre valeu.

## Energia e Lua (medidas)
- Falta de energia não mata, mas corta produção (piso 25%). Consumo ≤ 95% da produção de inverno.
- Cadeia: Electronics, Rocketry, Nuclear Fission, Particle Physics (teto de science ≥ 185 mil); ~36 poços; 2 reactors (1 não enche urânio); primeiro urânio por dragões; Orbital Launch, Moon Mission (45 mil de óleo), Lunar Outpost. Aço é o gargalo provável.
- Saves de 130 não têm óleo nem Rocketry. Até a Lua: 1.235 anos sem mexer, 236 com geólogos, brocas e calcinadoras. Electronics em 98,5 anos (mediana). Teto do dono: 350 anos após os 130.

## Fases posteriores
- **F5 (espaço):** foguetes com preço, viagem, requisito; óleo +5% por unidade. Pronto: Helios em 20/20 seeds, p90 ≤ 8%.
- **F6 (desafios):** Winter, Anarchy, Energy, Atheism, Black Sky, Pacifism, 1000 Years, Unicorn Tears, Post-Apocalypse (último). Começar um reseta o jogo; medir retorno em 10 e 20 partidas. Pronto: cada um vencido em 10/10 seeds.
- **F7:** unicórnios até Sunspire, TC/Shatter/Void (TC só passa o reset com Anachronomancy), leviathans, relics, ciclos finais; pactos só alerta. Detalhar ao chegar, com saves reais; contas em `archive/ARCHITECTURE_V4_ENDGAME.md`.

## Riscos
- Velocidade no navegador (~250 itens): medir a cada bloco; até 1,5x seguir, acima de 2x acelerar antes.
- Não simulado: TT 5 possível, TT 6 arriscado, TT 7+ inviável com bônus atuais; 10 resets pedem ~208 gatinhos por partida, e acima de ~170 nada foi validado.

## A revisitar
- Nunca testado no jogo real: Moon, energia, líder, Adore/Transcend, painel de reset, replano em mais de 1 save, pasto de unicórnios.
- Modelo às vezes congela (g48 y45): replano falso. Conselho nunca mandou "resetar agora" (teste fraco).
- Medições têm o bônus de dezembro; medir sem ele.
- Acelerar `fastcore.js` (estoque baixo, compras), com jogo idêntico (`same_game.py`).
- Ideias: triagem por marco no meio da partida; outras buscas (beam search, TPE).

## Não tentar de novo (sem motivo novo)
Ajustar pesos do script guloso antigo (travou em ~660 anos); ordem fixa à mão; motor em C++/Rust/WASM ou GPU/RL; pular ticks (wake); filas por material, sobras ou divisão de trabalho; variantes de líder e comércio além da promoção.

## Bloco 4: o que falta de religião e perks (4.1a, 2026-12-29)
PR 1 = muda a campanha até as Metaphysics iniciais. PR 2 = resto (nada foi descartado). Caminhos: jogo em `js/`, salvo `game.js`.

Já no modelo: 15 perks (engeneering, goldenRatio, divineProportion, vitruvianFeline, renaissance, malkuth a keter); 9 upgrades da Order of the Sun; priests; solar revolution, apocrypha, Adore, preço do Transcend; 7 ziggurats; `tu` singularity e darkNova.

| PR | Item | Efeito | No jogo |
|----|------|--------|---------|
| 1 | Praise | worship += faith × (1+apocrypha) | religion.js:1600 |
| 1 | sunAltar (parcial) | felicidade +0,4 + 0,1 por altar | buildings.js:1999 |
| 1 | basilica (conferir) | cultureMax 75 + 50 por unidade | buildings.js:2010 |
| 1 | fé por tick e Adore no reset (conferir) | conversão e faithRatio | religion.js:630; game.js:5613 |
| 1 | holyGenocide | `getHGScalingBonus` na produção e nos engenheiros | religion.js:1558; game.js:3694 |
| 1 | willenfluff, pawgan | nascimento de gatinhos +75% / +150% | prestige.js:281-301 |
| 1 | codexVox, codexLogos, codexAgrum | bônus de craft (manuscript, compendium, blueprint) | prestige.js:19-59 |
| 1 | chronomancy, astromancy | chance de eventos ×1,1; estrelas ×2 | calendar.js:262-265 |
| 1 | anachronomancy | time crystals e chronophysics no reset | game.js:5510, 5649 |
| 2 | diplomacy, navigationDiplomacy, ambassadors, treaties | standing, relações, embaixadas (usado no bloco 6) | diplomacy.js:588, 669 |
| 2 | zebraDiplomacy, zebraCovenant | caçadores zebra que ficam | calendar.js:644 |
| 2 | unicornmancy, alicornmancy | unicórnios e alicórnio | calendar.js:500; religion.js:763 |
| 2 | numerology, numeromancy | ciclos visíveis e festivais | calendar.js:323, 342 |
| 2 | voidOrder | fé extra com Apocrypha/4 | religion.js:629 |
| 2 | megalomania, blackCodex, codexLeviathanianus, carnivals, adjustmentBureau, ascoh | só liberam itens ou telas | prestige.js |
| 2 | blackObelisk, blackNexus, blackCore, blackLibrary, blackRadiance, blazar, mausoleum, holyGenocide (compra), darkParacosm | Cryptotheology (pedem relics) | religion.js:1259-1461 |
| 2 | marker, unicornNecropolis, blackPyramid | ziggurats fora do modelo | religion.js:879-967 |
| 2 | 7 pactos e necrocorns | fora do modelo | religion.js:2578-2880 |
| 2 | ziggurats no modelo (conferir) | ivoryMeteorRatio, tcRefineRatio, alicornPerTick, limites de desafio | religion.js:636-870 |
