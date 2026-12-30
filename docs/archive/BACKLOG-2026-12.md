# Arquivo de BACKLOG (histórico, Done antigos)

Movidos de `docs/BACKLOG.md` (seção Done), na mesma ordem do original (mais recente primeiro). Nada apagado.

- [x] Promoção do líder destravada e ligada por padrão (2026-12-29, `a975ead`/`fa264dc`, 3.7.0, decisão do dono): 24/24 aos 130, 378,5 anos contra 396,1 (-17,6), 0 mortes, gate PASS; `promote: false` desliga; não testada no save real.
- [x] Defeitos do ano 109 medidos (2026-12-29, `bd161d2`): só a promoção do líder vale muito (≈20 anos, mas trava 3/24); líder `engineer` +5,6, sobras +0,7, trocas e armazéns sem ganho; "poucas casas" não medido (a variante trava o jogo); 0 mortes; nada ligado.
- [x] `food()` corrigido (2026-12-28, `050f301`, 3.6.1): `cons` igual ao jogo nas 4 estações, 0 mortes, gate PASS, k130 394,0 -> 396,1.
- [x] BUG fome no `g08_y200` (2026-12-28, teste `plannerbrowser.py`, não o script): hook deixava outro setInterval substituir o tick do script; corrigido, g08 60/120 min e g07 60 min sem salto, 0 mortes, gate PASS.
- [x] V4 F3.3c (2026-12-28, `d218206`, 3.6.0): conselho de reset no painel, 0 cliques, 0 mortes no taptest e gate PASS; fecha a F3.3; painel não visto no save real.
- [x] V4 F3.3b (2026-12-28, `01b5d40`): `advise()` no modelo, 19/20 melhor que "sempre aos 130"; nunca mandou "resetar agora" nos saves do ano 300; não embutido no script.
- [x] V4 F3.3a (2026-12-28, `278bdfd`): fórmulas do reset no modelo iguais ao jogo, Worship 200→300 com erro mediano 4,5%, ruído mediano 12 anos; não embutido no script.
- V4 F3.2 (2026-12-28, `16c1b5a`, 3.5.0): Adore e Transcend no script, chaves desligadas (só sugere); taptest 10/10, gate PASS, 0 mortes; não testado no save real.
- Fase 3c-1: produção de ferro (2026-12-23): 20 seeds, 0 mortes, 0 erros; Navigation mediana no ano 197 (antes 367), 47 gatinhos; ano 50 em 24,9; gate `late` 55 (igual), `fresh` 24,25.
- Fase 3b-4: Navigation (2026-12-23): 20 seeds até o ano 450, 0 mortes, 0 erros, Navigation em 20/20 (anos 364 a 372; meta: 18/20 até o ano 380), 45 gatinhos.
- Fase 3b-3: Astronomy (2026-12-23): 20 seeds até o ano 200, 0 mortes, 0 erros, Astronomy em 20/20 (anos 153 a 157; meta: 18/20 até o ano 160), 45 gatinhos.
- Fase 3b-2: 1º templo e gasto de religião (2026-12-23): 20 seeds até o ano 150, 0 mortes, 0 erros, templo e theology em 20/20 (ano mediano 99), 42 gatinhos; gate reprova `fresh` e `late` como antes (esperado).
- Fase 3b-1: theology e priests (2026-12-23): 20 seeds até o ano 150, 0 mortes, 0 erros, theology e priest em 20/20 (ano mediano 99), 42 gatinhos; ano 50 caiu para 24,9 (aceito pelo dono).
- Fase 3a: ferro e primeiras trocas (2026-12-23): fundição só ligada enquanto falta ferro; 20 seeds até o ano 50, 0 mortes, 0 erros, 34,3 gatinhos; gate só reprova `late` (55). Requisito de Gold Ore e trocas passou para a 3c por decisão do dono.
- Fase 0: arquitetura e genoma aprovados (2026-12-23).
- Fase 1: leitura, comida, início e "zero sondas" (2026-12-23): 20 seeds até o ano 50, 0 mortes, 14 gatinhos.
- Fase 2a: preço em trabalho, meta de moradia e armazéns (2026-12-23): 20 seeds até o ano 50, 0 mortes, 18 gatinhos (trava no portão da comida), ≤ 0,045 ms por ciclo.
- Fase 2b: notas por T(130) para comida e produção (2026-12-23): 20 seeds até o ano 50, 0 mortes, 34 gatinhos em todas, ~0,1 ms por ciclo.
- Fase 2c-1: caça e luxos (2026-12-23): 20 seeds até o ano 50, 0 mortes, 36.2 gatinhos (antes 34).
- Fase 2c-2: líder por lista de traços (2026-12-23): 20 seeds até o ano 50, 0 mortes.
- Fase 2c-3: Tradition comprada no simulador (2026-12-23): 20/20 seeds, 0 mortes, 33,5 gatinhos.
- Fase 2c-4: priests e religião (2026-12-23): 20/20 seeds, 0 mortes, 33,5 gatinhos; `gate.py` só reprova `late` (esperado até a Fase 3). Fase 2c fechada.
- Runner de testes no PC (`tools/runner/`, 1 job por vez) (2026-12-23).

## Arquivado em 2026-12-29
- V4 F3.1 (2026-12-28, `34f699c`): religião do modelo igual à do jogo (só previsão), erro 0,0000% em 300 saves, paridade 0,0000%, 0 mortes; não embutido no script.
- Divisão de trabalho, ciência e fé (2026-12-26, `3377a17`): regras `lead`/`room`/`faith` sem ganho (melhor em 19/36 partidas; jogo novo 78,9 x 79,8), desligadas; script segue 3.4.0.
- Pedidos do dono no ano 100 (2026-12-26, 3.4.0): pastagem, ordem de compra, tema; filas por material e sobras testadas (`queuevalue.py`), sem ganho, desligadas; sobras quase nunca agem (causa não confirmada, dono mandou parar).
- [x] V4 F1 encerrada pelo dono (2026-12-26): previsão de +50 anos fica em p90 9,8% (meta de 6% não atingida, abandonada).
- Modelo com liberação de estoque e repetidos na janela (2026-12-26, 3.3.1): previsão p90 13,9% -> 9,8%, `plannervalue` 18/20, 0 mortes; `sim.h` (busca offline) não mudou.
- Liberar estoque segurado (2026-12-25, 3.3.0): 130 no ano 392,8 contra 408,8, 0 mortes.
- V4 F2 (2026-12-25, `a947d93`/`777fcbf`): replan ganha em 18/20, 0 mortes, ligado por padrão; falta ver o painel/frequência no navegador e cliques em mais saves.
- v2 no jogo real (2026-12-25, `4c5166a`/`80c6051`): loader baixa o v2 da `main`, dono viu o painel; "Observe only" 0 ações; aceita o jogo 1.6.1.12.
- V3.5, correções e veredito (2026-12-25, `9d8547c`): sobe para a `main` com replanejamento desligado; o que falta está no item 1.
- V4 F0, F1 e F2 (2026-12-25, `3fda2fb`/`07e5dfc`/`50a5585`): F0 completa (late 61,5; 406,1); F1 e F2 implementadas, pendências no item 1.
- Projeto V3.5/V4 (2026-12-25): `docs/ARCHITECTURE_V4.md` e `docs/ARCHITECTURE_V4_ENDGAME.md`.
- Fase 3, script V3 3.0.0 (2026-12-24): seguidor + plano embutido, 24 seeds 301-324 média 406,1 (pior 420,5), 0 mortes; navegador 411; reload ok; retomada cresce devagar; gate `late` reprovado (52 vs 62,5), não liberado.
- Fase 2, busca longa (2026-12-24): campeão chega a 130 no ano 408,9 (11 seeds, 0 mortes); meta <= 420 atingida na rodada 1.
- Fase 1, modelo fiel (2026-12-24): erro até 2,8%, mesma ordem nos 5 planos, 0 mortes (`tools/harness/fase1.py`).
- Fase 0 do caminho rápido (2026-12-24): aprovada, ano 444 vs V2 667 em 12 seeds, 0 mortes (núcleo Node).
- Pesquisa do caminho rápido (2026-12-24): protótipo chegou a 130 no ano 438 na seed 1 (V2: 640), 0 mortes; `docs/CAMINHO_RAPIDO.md`.
- Validar `wake 200` para triagem (2026-12-24): reprovado, ordem das variantes diferente do ciclo 20; ver EXPERIMENTS.
- Perfil de velocidade (2026-12-24): o motor é o gargalo (69-75%); `wake 200` mediu 241 partidas/hora contra 99; `docs/PERF_PROFILE.md`.
- Fase 4 rodada 1 (2026-12-24): `faithShare` 0,02; 24 seeds novas 663,5 vs 684,2, 0 mortes.
- Velocidade antes da Fase 4 (2026-12-24): script 21% mais rápido, busca no Node, ciclo 40 na triagem, ~114 partidas/hora.
- Ferro e carvão no final (2026-12-24): T(130) em 24/24 seeds, média 678,6 (antes 772,2), 0 mortes.
- Fase 3d + platô de 103 (2026-12-24): T(130) em 19/24 seeds, média 772,2 (antigo ~605,8), 0 mortes; `fresh` 28,0 aceito como falha conhecida.
- Fase 3c-4: lotes de navios, harbor, compendiums, Concrete Huts (2026-12-23): 20 seeds até 500, 0 mortes, 0 erros; architecture 20/20 (237), physics 20/20 (358), electricity+ 0/20; 75 gatinhos (antes 64); ano 50 24,9; gate late 62,0, fresh 24,75; pior ciclo 0,87 ms (meta 0,15 já estourada). Concrete Huts: cadeia provada a partir de save (ano 613), não alcançada do zero até 800 (82 gatinhos).
- Fase 3c-3: aço, carvão, Ironwood Huts (2026-12-23): 20 seeds, 0 mortes, 0 erros; Ironwood 20/20 (anos 169-174); no ano 300: 64 gatinhos (antes 46), Navigation 20/20 (189-194), titânio 19/20; ano 50 24,9; gate `late` 62,0 (antes 55; ref 62,5), `fresh` 24,75.
- Fase 3c-2: navio, Zebras, titânio (2026-12-23): 20 seeds, 0 mortes, 0 erros; titânio 20/20 (anos 212-224), goldOre e troca 20/20; ano 50 24,9; gate `late` 55, `fresh` 24,75.
- Histórico de 2026-12-23 (entradas mais antigas): `docs/archive/BACKLOG-2026-12.md`.

## Itens "Em espera" da V2 (movidos em 2026-12-29: obsoletos, a V2 foi trocada pela V3)
- 13. Rodada 2 da V2 (`growthW`, `cultureW`, `sideDelay`, `storageSlack`, `shipW`).
- 14. Promover a campeã da V2 para `main` (régua `fresh` do `gate.py`).

## Moved from docs/BACKLOG.md (2026-12-30): old Done lines
- [x] 4.2c (2026-12-29, `bfa521b`): perk diplomacy no modelo; embaixadores e tratados foram para o bloco 6; 327 saves 0 falhas, gate PASS 0 mortes.
- [x] 4.2b2c (2026-12-29, `197bd44`): consumo e dívida de necrocorns, fratura, payDebt, siphoning, upfrontPayment, karma por milênio; 327 saves 0 falhas, gate PASS 0 mortes.
- [x] 4.2b2b (2026-12-29, `7a693d9`): os 6 pactos no modelo; 327 saves 0 falhas, modelparity 0%, gate PASS 0 mortes.
- [x] 4.2b2a (2026-12-29, `0c6df5f`): produção de necrocorns no modelo; Black Radiance e teto de recursos transitórios corrigidos; 327 saves 0 falhas, gate PASS 0 mortes.
- [x] 4.2b1 (2026-12-29): marker, unicornNecropolis e blackPyramid no modelo (`z:`); meteoro de marfim, refino de cristais e alicórnios não existem no modelo (nada a corrigir); 327 saves 0 falhas, gate PASS 0 mortes.
- [x] 4.2a (2026-12-29): 9 itens da Cryptotheology no modelo (chave `c:`), atrás de `relGame`; phototest 327 saves 0 falhas, coluna fora 0; modelparity 0,0000%; gate PASS 0 mortes; resettest formula 9648 ok 0 bad (f42a-reset2); commits 99a3d80 e ebfa146 (reset.js corrigido em commit próprio).
- [x] 4.1f (2026-12-29, `f98e960`): `phototest.py`, `modelparity.py` e velocidade; PR 1 do bloco 4 validado.
- [x] 4.1e (2026-12-29, `ef886dd`, `a9d9e3e`): cronomancia e astromancia no modelo, conferidas em 327 saves (0 falhas); anachronomancia leva cristais de tempo e cronofísica pelo reset (resettest 9648 checagens, 0 ruins); 0 mortes; gate PASS.
- [x] 4.1d (2026-12-29, `02fd41c`): perks de nascimento e codex conferidos; superlotação do 4.1c corrigida; 327 saves 0 falhas; 0 mortes.
- [x] 4.1c (2026-12-29, `18d4c76`): Holy Genocide na produção, caça, engenheiros e moradia (reduzida + superlotação); HG on=10: 0 de 483 checagens > 0,1% (antes até 77%); 327 saves 0 falhas; 0 mortes; `kittens-auto.js` ainda com o modelo antigo.
- [x] 4.1b (2026-12-29): religião do PR 1 (Praise, sunAltar, basilica, fé por tick e Adore no reset) com cenas em `cenas.js`; modelo já batia; religiontest 0,0000% em 300 saves.
- [x] 4.1a (2026-12-29): lista de religião e perks que faltam, com PR definido (`PLAN.md`, fim).
- [x] Economia de tokens (2026-12-29, `db54049`): trava para delegar leituras ao `quick`; Bloco 4 PR 1 em passos 4.1a–4.1e.
- [x] Bloco 3 PR 2, Bloco 3 completo (2026-12-29, `49f24e9`): políticas, poluição, líder e engenheiros da Terra iguais ao jogo; 327 saves, cenas e filmes na meta, modelparity 0%; script intacto.
- [x] Bloco 3 PR 1 (2026-12-29, `c9b08d8`): upgrades, techs e preços do segundo estágio da Terra iguais ao jogo; 327 saves, 65 valores ≤ 0,1%, 11 cenas; script intacto.
- [x] Bloco 2 (2026-12-29, `4dbbb00`): energia e indústria iguais ao jogo; 8 cenas ≤ 0,1% com e sem falta de energia, 2 filmes sem combustível ≤ 2%, 327 saves sem falha; script intacto.
- [x] Bloco 1 parte 1.4c, Bloco 1 completo (2026-12-29, `e22e176`): catnip, manpower e unicórnios iguais ao jogo; 61/61 valores ≤ 0,1% em 327 saves; script intacto.
- [x] Bloco 1 parte 1.4b (2026-12-29, `22b0237`): minérios, carvão, ouro, ferro e madeira iguais ao jogo em 327 saves; restam 3 de 61 valores (catnip, manpower, unicórnios); script intacto.
- [x] Bloco 1 parte 1.4a (2026-12-29, `5eabdd8`): ciência e fé iguais ao jogo em 327 saves, madeira em 308 de 309 (y150 passa para a 1.4b); restam 8 de 61 valores; script intacto.
- [x] Bloco 1 parte 1.3 (2026-12-29, `f2c60d2`): luxos iguais ao jogo em 327 saves; ferro igual menos no y150 (depende dos minerais, vai na 1.4); restam 10 de 61 valores; script intacto.
- [x] Bloco 1 parte 1.2 (2026-12-29, `174429b`): preços e ofícios com líder iguais ao jogo em 327 saves; restam 13 de 61 valores (taxas); script intacto.
- [x] Bloco 1 parte 1.1 (2026-12-29, `a1a63ae`): tetos, moradia e teto de cultura iguais ao jogo em 327 saves; script intacto.
- [x] Bloco 1 PR 1, régua da foto (2026-12-29, `0c5a124`): 327 saves, 49/61 valores acima de 0,1%, lista do que falta em `docs/PHOTO_REPORT.md`, jogo intacto.
- [x] Documentos reorganizados (2026-12-29, `4308d89`): plano único `docs/PLAN.md`, antigos em `docs/archive/`, regras antigas encerradas.
- [x] V4 F4.2b1 (2026-12-29, 3.10.0): Electronics com líder cientista; 20/20 saves k130 em mediana de 98,5 anos (pior 110), 0 déficit, 0 mortes, gate PASS; botão não visto no jogo real.
- [x] V4 F4.2a (2026-12-29, `609d3fe`, 3.9.0): botão "Moon" desligado por padrão e produção; 20/20 saves k130 completam a lista em mediana de 97 anos (pior 109), 0 déficit, 0 mortes, gate PASS; botão não visto no jogo real.
- [x] V4 F4.2 decidida e dividida (2026-12-29, `ab45fda`): teto de 350 anos, botão "Moon" desligado por padrão; sem código.
- [x] V4 F4.1 (2026-12-29, `501e1a8`/`72df8c2`, 3.8.0): sem falta de energia depois dos 130 (10 seeds × 20 anos), jogo igual até 130, gate PASS, 0 mortes; conta da Lua: 1.235 anos como está, 236 com geólogos e calcinadoras.
- [x] V4 F4 planejada e dividida (2026-12-29, `4a4931e`; `docs/archive/PLAN_F4.md`); sem código.

## Moved from BACKLOG.md on 2026-12-30 (finished Done items 4.2d-7.5)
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
