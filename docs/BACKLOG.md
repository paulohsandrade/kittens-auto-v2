# BACKLOG (priority order; /finish proposes the top items as next steps)
Plano e "pronto quando" de cada bloco: `docs/PLAN.md` (dono, 2026-12-29: modelar tudo antes de otimizar). O script do dono não muda até o bloco 7; botão "Moon" segue desligado.

Regra: um passo por chat. Antes de começar um bloco, quebrá-lo em passos que caibam num chat.

## Ordem de execução (2026-12-30)
**Vale a ordem da lista, de cima para baixo; o número é só o nome fixo do item** (outros docs o citam). "Mapa" = `docs/DECISIONS_MAP.md` (quem decide o quê; perguntas já respondidas pelo dono, ver DECISIONS). "Aceite padrão" = ver a seção d do mapa.

**A. Base confiável**
- Achado aberto (item 6, não investigado): no save g00_y100, com `fullPlan` desligado (padrão), o campeão para em 62 gatinhos, com ou sem adapt (com `fullPlan` chega a 130 no ano 418,9).

**C. Otimizar as decisões**
- [ ] **Item 10** (mapa passo 6, primeira parte; dono, 2026-12-30: TT vale muito mais que as Metaphysics no late game). Primeiro passo: medir como conseguir mais TT por ano extra (anos extras x TT ganho, variando tamanho do reset e plano de fé; ex.: 148 gatinhos com plano de fé deu TT 5 por +694 anos, 1 corrida, ruído ±300; TT ≥ resets não fecha no modelo, 8ª partida). Depois: dar valor > 0 ao TT na régua do planner. Aceite: placar melhora; T(130) piora no máximo 3%. Depende de: 9 (feito). Obs.: `campaign.py` não compra perks de Metaphysics, então as estimativas de anos provavelmente estão altas (não medido).
  - 2026-12-30, medido e SEM mudança de código (job ttsize): com TT em 0 e valor 0, a régua da campanha em 130 ordena os planos igual a "tempo até 130". Outro tamanho: 100 = 15.487 anos, 115 = 12.611, 130 = 9.689, 140 = 9.720, 148 = 10.315. Com o TT valendo mais que zero, essa régua não serve mais como está.
  - 2026-12-30, ttx1 (tabela TT x reset) INVALIDADA: não compra Metaphysics e usa tamanho de reset fixo. Refazer em 10d.
  - 10b.1 [x] Campanha com a ordem de compra de Metaphysics, queima ao fim da partida 4 e perks/queima no placar (2026-12-30). camp10b2: 6 partidas, 3348,5 anos, TT 6, nenhum perk comprado, 198 queimado.
  - 10b.2. Rota até a pesquisa Metaphysics nas partidas 2+ (physics → Lua → 5 unobtainium + 55000 ciência; o jogo exige a pesquisa em cada partida para comprar perk). Sem ela nada é comprado; só colocar a pesquisa no topo do plano trava a partida 2 em 77 gatinhos. Rota: planner. Tamanho: grande. Feito quando: o placar lista perks comprados em alguma partida, sem partida FALHOU.
  - 10b.3. Conferir ordem e momentos (Golden Ratio ~155, Divine ~200, fim de run) junto com 10c. Tamanho: pequeno. Feito quando: cada perk é comprado na partida de DECISIONS 2026-12-30 ou o desvio está explicado.
  - 10c. Tamanho de reset cresce por partida (130/170/220/320). Tamanho: pequeno. Feito quando: o placar usa essa progressão e o tempo por partida é plausível.
  - 10d. Refazer TT x anos com 10a-10c e levar ao dono o teto de TT. Tamanho: pequeno. Feito quando: tabela nova entregue e decisão do teto registrada em DECISIONS. Depende de: 10a, 10b, 10c.
- [ ] **Item 11** (mapa passo 7): preços por recurso. Aceite: rápido e offline concordam nos 3 recursos mais caros em 9 de 12 saves. Depende de: 10.
- [ ] **Item 12** (mapa passo 8): empregos por preço, com priests. Aceite: aceite padrão, no placar. Depende de: 11.

**D. Condicionais** (só se o item 7 mostrar perda relevante; a maior perda vai primeiro)
- [ ] **Item 13** (mapa passo 9): conversões por preço. Aceite: aceite padrão; nenhuma compra atrasada por reserva gasta. Depende de: 7, 11.
- [ ] **Item 14** (mapa passo 10): bloco Comércio, com chave no painel desligada no início (dono). Aceite: aceite padrão; embaixada só com troca que a pague. Depende de: 7, 11.

**E. Campanha**
- [ ] **Item 2**: experimento do otimizador (lista x puro x híbrido). ADIADO (dono, 2026-12-30): só depois dos passos 1 a 8 do mapa. Depende de: 12 (e de 13 e 14, se entrarem).
- [ ] **Item 3**: campanha de Metaphysics completa (resto da F4b). Depende de: 2.

**F. Fim da fila**
- [ ] **Item 5**: ticks lentos por estoque baixo no `fastcore.js` (acelerar o motor; ver "Riscos" no PLAN). Só antecipar se os testes no jogo virarem o gargalo.
- [ ] **Item 4**: segunda leva: F5 (resto do espaço), unicórnios, F6 (desafios, inclusive jogar o do inverno), F7. Depende de: 3.

Substituídos (conteúdo vai para os blocos 2, 4 e 7): F4.2b2, F4.2b3, F4.2c, F4.3 como listas feitas à mão.

## Done
- [x] **Item 10a** (2026-12-30, sem mudança de código): bônus do modelo conferidos com o fonte (paragon, Solar Revolution, atheism, apocrypha, ldr/udr) sem divergência de fórmula; fora do modelo: winterIsComing, rankLeaderBonusConversion, getWeatherMod.
- [x] **Item 9b** (2026-12-30, `5f24a38`): travamento em 63 gatinhos corrigido (entrada com titânio reservava ciência e madeira).
- [x] **Item 9** (2026-12-30, `416399e`): custo da regra do TT (`docs/TT_VALUE.md`); dono decidiu que o TT vale (escolha provisória do planner removida).
- [x] **Item 7** (2026-12-30, `4c1abe5`): relatório de desperdício; maiores perdas: miner 13,2%, woodcutter 7,7%, farmer 3,5%.
- [x] **Item 1** (2026-12-30, `3cdca93`): placar da campanha (vários resets).
- [x] **Item 8b** (2026-12-30, `3c38e69`): modelo copia a emergência de energia do follower; paridade 0.0000%, gate PASS.
- [x] **Item 8a** (2026-12-30, `2692c97`): modelo igual ao follower nas fundidoras e nos exploradores das zebras.
- [x] **Item 6** (2026-12-30, `c6e1b6c`): partida nova chega a 130 no ano 390,0 (núcleo médio 378,5; mediana não registrada).
- [x] Chegada dos anciões (antigo item 1, 2026-12-30, `e4c6d85`): leviatãs chegam no modelo com 3,5%/ano por Pirâmide Negra (+10% por marcador), duração 400*(5+energia) dias, comércio encurta a visita; chance acumulada ano a ano; paridade 0%, foto 327 saves 0 fora, comércio ok, 0 mortes.
- [x] 7.8 (2026-12-30): comércio/embaixadas provados com save real; dono revisou em Observe only; fullPlan desligado
- [x] 7.5 (2026-12-30, `02a168b`): script compra e converte estágio 2 de pasto, aqueduto e anfiteatro; pasto/aqueduto só convertem sem energia; em jogo descartável 1 conversão cada, nenhuma sem comida ou armazenamento; gate PASS, 0 mortes; não testado no save real.
- [x] 7.3e (2026-12-30, `642c0a2`): planner envia exploradores (`ex:um`) só quando a raça é certa, só com `fullPlan`; embassytest ok, phototest 327 saves 0 falhas, 101 valores 0 fora, modelparity 0,0000%, 0 mortes; o que as zebras liberam não é modelado (GAME_KNOWLEDGE).
- [x] 7.3d (2026-12-30, `cf4924c`): embaixadores como ação `am:um` no modelo, só com `fullPlan`; testes passaram; sem ganho de tempo no cenário de teste.
- [x] 7.3c (2026-12-30, `745aa5c`): planner do modelo roda trocas com as raças como ação `tr:<raça>`, inserida só com `fullPlan`; embassytest, phototest e modelparity passaram; um caso em que trocar é mais rápido (b:harbor, griffins, 5 trocas, 0,285 ano).
- [x] 7.2 (2026-12-30, `58dfa23`): data center e microchip no modelo; energia em dobro e teto de cultura corrigidos; 327 saves 0 falhas, 0 fora, modelparity 0%.
- [x] 7.1 (2026-12-30, `83797bc`): segundo estágio e conversão de pasto, aqueduto e anfiteatro no modelo; foto 0 fora, modelparity 0%, 0 mortes (teste rápido); data center fica no 7.2, espaçoporto sem preços.
- [x] 6.5, Bloco 6 completo (2026-12-30, `b48a5f1`, `f69dac0`): leviatãs e anciões no modelo, limite do Feeding Frenzy corrigido; foto 0 fora, modelparity 0%, gate PASS 0 mortes; chegada aleatória dos anciões feita depois (ver a linha "Chegada dos anciões" acima).
- [x] 6.4 (2026-12-29, `d0cbcf0`): perks ambassadors e treaties e emprego de embaixador no modelo; foto 327 saves 0 falhas e 0 fora, modelparity 0%, gate PASS 0 mortes; o planejador ainda não coloca embaixadores.
- [x] 6.3 (2026-12-29, `3f6980b`): preço e compra de embaixada no modelo (Big Stick 15% fixo, embaixadas falsas); foto 327 saves 0 falhas e 0 fora, modelparity 0%, gate PASS 0 mortes; o planejador ainda não compra embaixadas; `comprarEmbaixada` sem teste próprio (só preço e nível).
- [x] 6.2 (2026-12-29, `deb1a09`): custo e ganho médio da troca de cada raça (menos leviatãs); foto 327 saves 0 falhas e 0 fora, modelparity 0%, gate PASS 0 mortes; o planejador ainda não troca com elas.
- [x] 6.1 (2026-12-29, `4c093c2`): raças, standing e falha de troca no modelo; foto 0 fora, modelparity 0%, gate PASS 0 mortes.
- [x] 5.3, Bloco 5 completo (2026-12-29, `476b2b3`): metaphysics e 11 perks no modelo; foto 0 fora, modelparity 0, gate PASS 0 mortes; reset conferido só no modelo.
- [x] 5.2 (2026-12-29, `faab905`): produção do moonOutpost e bônus da moonBase; foto 0 fora, modelparity 0%, gate PASS 0 mortes.
- [x] 5.1 Bloco 5 (2026-12-29, `6b56a84`): missões orbitalLaunch/moonMission e prédios sp: da Terra e da Lua no modelo, atrás de relGame; 327 saves 0 falhas, modelparity 0%, gate PASS 0 mortes.
- [x] Quebra dos blocos 5 e 6 (5.1–5.3, 6.1–6.5), 2026-12-29: o que falta no PLAN.
- [x] 4.2d, Bloco 4 completo (2026-12-29, `aedb0ca`): unicórnios, ciclos, voidOrder no modelo; 327 saves 0 falhas, modelparity 0%, gate PASS 0 mortes; efeitos deixados fora aprovados pelo dono (DECISIONS).
- Itens mais antigos (até a F3.1): `docs/archive/BACKLOG-2026-12.md`.

## Open questions for the user
- Quanto tempo extra o dono aceita por TT? (TT vale mais que Metaphysics, decidido em 2026-12-30; ver DECISIONS.)
