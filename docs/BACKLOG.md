# BACKLOG (priority order; /finish proposes the top items as next steps)
Plano e "pronto quando" de cada bloco: `docs/PLAN.md` (dono, 2026-12-29: modelar tudo antes de otimizar). O script do dono não muda até o bloco 7; botão "Moon" segue desligado.

Regra: um passo por chat. Antes de começar um bloco, quebrá-lo em passos que caibam num chat.

1. Bloco 6 (1 PR): comércio e embaixadas, atrás de `relGame`. Pronto, em cada passo: foto 0 fora, modelparity 0%, gate PASS, 0 mortes.
   - 6.1 Raças: descoberta, `navigationDiplomacy`, standing e falha de troca. Pronto quando: raças abertas e standing do modelo iguais aos do save.
   - 6.2 Trocas com lagartos, tubarões, grifos, nagas, aranhas e dragões (zebras já há). Pronto quando: custo e ganho de cada troca iguais aos do jogo.
   - 6.3 Embaixadas: preço, compra e efeito na troca. Pronto quando: níveis lidos do save e preço igual ao do jogo.
   - 6.4 Perks `ambassadors` e `treaties`, emprego de embaixador (limite, efeitos, consumo). Pronto quando: os dois perks compráveis no reset e o emprego com os números do jogo.
   - 6.5 Leviatãs e anciões (troca, alimentação). Pronto quando: troca e energia iguais às do jogo.
2. Bloco 7 (2 PRs): planner escolhe e script executa tudo, incluindo comprar data center (microchip no modelo) e converter prédios para o segundo estágio.
3. Placar da campanha (vários resets).
4. Experimento do otimizador (lista x puro x híbrido).
5. Campanha de Metaphysics completa (resto da F4b).
6. Segunda leva: F5 (resto do espaço), unicórnios, F6 (desafios, inclusive jogar o do inverno), F7.

Substituídos (conteúdo vai para os blocos 2, 5 e 7): F4.2b2, F4.2b3, F4.2c, F4.3 como listas feitas à mão.

Em espera:
7. Ticks lentos por estoque baixo no `fastcore.js` (acelerar o motor; ver "Riscos" no PLAN).

## Done
- [x] 5.3, Bloco 5 completo (2026-12-29, `476b2b3`): metaphysics e 11 perks no modelo; foto 0 fora, modelparity 0, gate PASS 0 mortes; reset conferido só no modelo.
- [x] 5.2 (2026-12-29, `faab905`): produção do moonOutpost e bônus da moonBase; foto 0 fora, modelparity 0%, gate PASS 0 mortes.
- [x] 5.1 Bloco 5 (2026-12-29, `6b56a84`): missões orbitalLaunch/moonMission e prédios sp: da Terra e da Lua no modelo, atrás de relGame; 327 saves 0 falhas, modelparity 0%, gate PASS 0 mortes.
- [x] Quebra dos blocos 5 e 6 (5.1–5.3, 6.1–6.5), 2026-12-29: o que falta no PLAN.
- [x] 4.2d, Bloco 4 completo (2026-12-29, `aedb0ca`): unicórnios, ciclos, voidOrder no modelo; 327 saves 0 falhas, modelparity 0%, gate PASS 0 mortes; efeitos deixados fora aprovados pelo dono (DECISIONS).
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
- [x] Promoção do líder destravada e ligada por padrão (2026-12-29, `a975ead`/`fa264dc`, 3.7.0, decisão do dono): 24/24 aos 130, 378,5 anos contra 396,1 (-17,6), 0 mortes, gate PASS; `promote: false` desliga; não testada no save real.
- [x] Defeitos do ano 109 medidos (2026-12-29, `bd161d2`): só a promoção do líder vale muito (≈20 anos, mas trava 3/24); líder `engineer` +5,6, sobras +0,7, trocas e armazéns sem ganho; "poucas casas" não medido (a variante trava o jogo); 0 mortes; nada ligado.
- [x] `food()` corrigido (2026-12-28, `050f301`, 3.6.1): `cons` igual ao jogo nas 4 estações, 0 mortes, gate PASS, k130 394,0 -> 396,1.
- [x] BUG fome no `g08_y200` (2026-12-28, teste `plannerbrowser.py`, não o script): hook deixava outro setInterval substituir o tick do script; corrigido, g08 60/120 min e g07 60 min sem salto, 0 mortes, gate PASS.
- [x] V4 F3.3c (2026-12-28, `d218206`, 3.6.0): conselho de reset no painel, 0 cliques, 0 mortes no taptest e gate PASS; fecha a F3.3; painel não visto no save real.
- [x] V4 F3.3b (2026-12-28, `01b5d40`): `advise()` no modelo, 19/20 melhor que "sempre aos 130"; nunca mandou "resetar agora" nos saves do ano 300; não embutido no script.
- [x] V4 F3.3a (2026-12-28, `278bdfd`): fórmulas do reset no modelo iguais ao jogo, Worship 200→300 com erro mediano 4,5%, ruído mediano 12 anos; não embutido no script.
- V4 F3.2 (2026-12-28, `16c1b5a`, 3.5.0): Adore e Transcend no script, chaves desligadas (só sugere); taptest 10/10, gate PASS, 0 mortes; não testado no save real.
- Itens mais antigos (até a F3.1): `docs/archive/BACKLOG-2026-12.md`.

## Open questions for the user
- <none>
