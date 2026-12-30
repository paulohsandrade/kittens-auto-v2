# BACKLOG (priority order; /finish proposes the top items as next steps)
Plano e "pronto quando" de cada bloco: `docs/PLAN.md` (dono, 2026-12-29: modelar tudo antes de otimizar). O script do dono não muda até o bloco 7; botão "Moon" segue desligado.

Regra: um passo por chat. Antes de começar um bloco, quebrá-lo em passos que caibam num chat.

1. Bloco 7 (2 PRs): planner escolhe e script executa tudo. Um passo por chat; passo que falhar 2 rodadas vira "não modelado".

   PR1, modelo e planner (escolhas novas atrás de `fullPlan`, desligado; o script embutido não muda):
   - Feito: 7.3a (embaixada como ação do plano `em:raça`, `embassytest.py`); 7.3b (planner com `fullPlan` insere embaixadas; o retrato do script ainda não leva as raças); 7.3c (trocas com as raças como ações `tr:<raça>`, só com `fullPlan`); 7.3d (embaixadores como ação `am:um`, só com `fullPlan`; o bônus é pequeno, o planner só mantém quando reduz o custo); 7.3e (exploradores `ex:um`, só com `fullPlan`, enviados só quando a raça é certa; o que as zebras liberam não é modelado).
   - [x] 7.4a feito 2026-12-30: planner (só `fullPlan`) insere qualquer tipo de item com o pré-requisito junto; embassytest ok, phototest 327 saves 0 falhas, paridade 0%, speed 130 gatinhos no ano 406,3 em 121,5 ms.
   - 7.4b (aberto, próximo): com as regras do jogo (`fullPlan`/relGame) o plano campeão não chega a 130 gatinhos em 600 anos (g48_y25 para em 61, g48_y200 em 84; sem relGame chega em 402/283). Travados: basílica e silos inviáveis; strenghtenBuild, titaniumWarehouses, concreteWarehouses, metalurgy, alloySaw, crossbow, mansion bloqueados. Diagnóstico: `python tools/harness/stall.py` (runner). Rota: planner (opus). Done when: plano adaptado chega a 130 nos saves g48 com fullPlan; k130 em 24 seeds não pior que 378,5 anos; 0 mortes; abrir o PR1.

   PR2, script executa:
   - 7.5 Comprar em estágio 2 e converter. Pronto: no jogo de teste cada conversão acontece uma vez; não converte sem comida e armazenamento suficientes; 0 mortes. Dono (2026-12-30): converte sozinho, com as travas (converter apaga os prédios atuais do tipo).
   - 7.6 Executar os demais tipos: espaço, embaixadas, trocas, embaixadores, exploradores (se não couber, separar espaço de comércio). Pronto: um teste de clique por tipo; tipo desconhecido é pulado com aviso, nunca vira "craft". Itens do "Moon" bloqueados. **Perguntar ao dono antes** (gasta recursos em ações novas).
   - 7.7 Embutir o modelo e ligar no jogo de teste. Pronto: gate PASS; k130 em 24 seeds sem piora na mediana contra 7.4; 0 mortes; página sem travar.
   - 7.8 Save do dono em `observeOnly`, depois liberar. Pronto: dono revisa o plano; 0 itens desconhecidos; replanejamento testado em 3+ saves de teste; gate PASS; só então merge. **Perguntar ao dono antes** (muda o jogo real).
2. Chegada aleatória dos anciões (leviatãs) no modelo (dono, 2026-12-30: depois). Pronto quando: chance e duração da visita iguais às do jogo.
3. Placar da campanha (vários resets).
4. Experimento do otimizador (lista x puro x híbrido).
5. Campanha de Metaphysics completa (resto da F4b).
6. Segunda leva: F5 (resto do espaço), unicórnios, F6 (desafios, inclusive jogar o do inverno), F7.

Substituídos (conteúdo vai para os blocos 2, 4 e 7): F4.2b2, F4.2b3, F4.2c, F4.3 como listas feitas à mão.

Em espera:
7. Ticks lentos por estoque baixo no `fastcore.js` (acelerar o motor; ver "Riscos" no PLAN).

## Done
- [x] 7.3e (2026-12-30, `642c0a2`): planner envia exploradores (`ex:um`) só quando a raça é certa, só com `fullPlan`; embassytest ok, phototest 327 saves 0 falhas, 101 valores 0 fora, modelparity 0,0000%, 0 mortes; o que as zebras liberam não é modelado (GAME_KNOWLEDGE).
- [x] 7.3d (2026-12-30, `cf4924c`): embaixadores como ação `am:um` no modelo, só com `fullPlan`; testes passaram; sem ganho de tempo no cenário de teste.
- [x] 7.3c (2026-12-30, `745aa5c`): planner do modelo roda trocas com as raças como ação `tr:<raça>`, inserida só com `fullPlan`; embassytest, phototest e modelparity passaram; um caso em que trocar é mais rápido (b:harbor, griffins, 5 trocas, 0,285 ano).
- [x] 7.2 (2026-12-30, `58dfa23`): data center e microchip no modelo; energia em dobro e teto de cultura corrigidos; 327 saves 0 falhas, 0 fora, modelparity 0%.
- [x] 7.1 (2026-12-30, `83797bc`): segundo estágio e conversão de pasto, aqueduto e anfiteatro no modelo; foto 0 fora, modelparity 0%, 0 mortes (teste rápido); data center fica no 7.2, espaçoporto sem preços.
- [x] 6.5, Bloco 6 completo (2026-12-30, `b48a5f1`, `f69dac0`): leviatãs e anciões no modelo, limite do Feeding Frenzy corrigido; foto 0 fora, modelparity 0%, gate PASS 0 mortes; chegada aleatória dos anciões fora (fica para depois, ver item 2).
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
- <none>
