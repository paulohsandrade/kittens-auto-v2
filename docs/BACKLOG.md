# BACKLOG (priority order; /finish proposes the top items as next steps)
Plano e "pronto quando" de cada bloco: `docs/PLAN.md` (dono, 2026-12-29: modelar tudo antes de otimizar). O script do dono não muda até o bloco 7; botão "Moon" segue desligado.

Regra: um passo por chat. Antes de começar um bloco, quebrá-lo em passos que caibam num chat.

1. Bloco 7 (2 PRs): planner escolhe e script executa tudo. Um passo por chat; passo que falhar 2 rodadas vira "não modelado".

   PR1, modelo e planner (escolhas novas atrás de `fullPlan`, desligado; o script embutido não muda):
   - Feito: 7.3a (embaixada como ação do plano `em:raça`, `embassytest.py`); 7.3b (planner com `fullPlan` insere embaixadas; o retrato do script ainda não leva as raças); 7.3c (trocas com as raças como ações `tr:<raça>`, só com `fullPlan`); 7.3d (embaixadores como ação `am:um`, só com `fullPlan`; o bônus é pequeno, o planner só mantém quando reduz o custo); 7.3e (exploradores `ex:um`, só com `fullPlan`, enviados só quando a raça é certa; o que as zebras liberam não é modelado).
   - [x] 7.4a feito 2026-12-30: planner (só `fullPlan`) insere qualquer tipo de item com o pré-requisito junto; embassytest ok, phototest 327 saves 0 falhas, paridade 0%, speed 130 gatinhos no ano 406,3 em 121,5 ms.
   - [x] 7.4b feito 2026-12-30 (`9bf6c6c`): 130 gatinhos nos 2 saves g48 com regras do jogo (410/282 anos); PR1 fechado.

   PR2, script executa:
   - [x] 7.6 feito 2026-12-30 (`d09af4f`): script executa espaço, embaixadas, trocas, embaixadores e exploradores; planeta Lua bloqueado; tipo desconhecido pulado com aviso; 1 clique por tipo ok, gate PASS.
   - [x] 7.7 feito 2026-12-30 (`5f3688d`): modelo novo embutido; o retrato vem do `reader.js`; gate PASS, teste no navegador ok (maior pausa 32 ms), 0 mortes; k130 378,5 anos (igual, mas esse teste não usa o planner); não conferido se o plano traz os tipos novos.
   - 7.8 Save do dono em `observeOnly`, depois liberar. Pronto: dono revisa o plano; 0 itens desconhecidos; replanejamento testado em 3+ saves de teste; gate PASS; só então merge. **Perguntar ao dono antes** (muda o jogo real).
     feito: gate PASS e 4 saves (2026-12-30); falta: testar comércio/embaixadas com save atual (corpus sem raças) e revisão do dono; o modelo do 7.7 já está na main.
2. Chegada aleatória dos anciões (leviatãs) no modelo (dono, 2026-12-30: depois). Pronto quando: chance e duração da visita iguais às do jogo.
3. Placar da campanha (vários resets).
4. Experimento do otimizador (lista x puro x híbrido).
5. Campanha de Metaphysics completa (resto da F4b).
6. Segunda leva: F5 (resto do espaço), unicórnios, F6 (desafios, inclusive jogar o do inverno), F7.

Substituídos (conteúdo vai para os blocos 2, 4 e 7): F4.2b2, F4.2b3, F4.2c, F4.3 como listas feitas à mão.

Em espera:
7. Ticks lentos por estoque baixo no `fastcore.js` (acelerar o motor; ver "Riscos" no PLAN).
8. Modelo: partida nova sem save (`P.adapt(null, champ)`) para em 36 gatinhos, com ou sem `fullPlan` (achado no 7.4b, não investigado).

## Done
- [x] 7.5 (2026-12-30, `02a168b`): script compra e converte estágio 2 de pasto, aqueduto e anfiteatro; pasto/aqueduto só convertem sem energia; em jogo descartável 1 conversão cada, nenhuma sem comida ou armazenamento; gate PASS, 0 mortes; não testado no save real.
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
