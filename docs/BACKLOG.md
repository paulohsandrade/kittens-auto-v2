# BACKLOG (priority order; /finish proposes the top items as next steps)
Plano e "pronto quando" de cada bloco: `docs/PLAN.md` (dono, 2026-12-29: modelar tudo antes de otimizar). O script do dono não muda até o bloco 7; botão "Moon" segue desligado.

Regra: um passo por chat. Antes de começar um bloco, quebrá-lo em passos que caibam num chat.

Proposta aguardando o dono: `docs/DECISIONS_MAP.md` (quem decide o quê; 10 passos que detalham o item 1 e vêm antes do 2).

1. Placar da campanha (vários resets). = DECISIONS_MAP passo 2.
2. Experimento do otimizador (lista x puro x híbrido). ADIADO (dono, 2026-12-30): só depois dos passos 1 a 8 do mapa.
3. Campanha de Metaphysics completa (resto da F4b).
4. Segunda leva: F5 (resto do espaço), unicórnios, F6 (desafios, inclusive jogar o do inverno), F7.

Substituídos (conteúdo vai para os blocos 2, 4 e 7): F4.2b2, F4.2b3, F4.2c, F4.3 como listas feitas à mão.

Em espera:
5. Ticks lentos por estoque baixo no `fastcore.js` (acelerar o motor; ver "Riscos" no PLAN).
6. Modelo: partida nova sem save (`P.adapt(null, champ)`) para em 36 gatinhos, com ou sem `fullPlan` (achado no 7.4b, não investigado). = DECISIONS_MAP passo 1, **próximo na fila**.

Roteiro do mapa (`DECISIONS_MAP.md` seção d; um passo por chat, nesta ordem). **Próximo na fila: passo 1 = item 6.** Depois: passo 2 = item 1; passos 3 a 10 = itens 7 a 14. O item 2 segue adiado até o passo 8. "Aceite padrão" = ver DECISIONS_MAP seção d.
7. [ ] DECISIONS_MAP passo 3: relatório de desperdício, só leitura (tempo no limite, gatinhos por emprego, o que cada compra esperou). Aceite: 3 maiores perdas listadas, em 12 saves.
8. [ ] DECISIONS_MAP passo 4: igualar modelo e follower (siderúrgicas, exploradores, emergência). Aceite: paridade mantida; desvio previsto x jogo não piora.
9. [ ] DECISIONS_MAP passo 5: tabela de anos restantes e custo da regra do TT. Aceite: valor de +10 paragon e +1 TT; resposta à pergunta 1 do mapa.
10. [ ] DECISIONS_MAP passo 6: trocar a régua do planner. Aceite: placar melhora; T(130) piora no máximo 3%.
11. [ ] DECISIONS_MAP passo 7: preços por recurso. Aceite: rápido e offline concordam nos 3 recursos mais caros em 9 de 12 saves.
12. [ ] DECISIONS_MAP passo 8: empregos por preço, com priests. Aceite: aceite padrão, no placar.
13. [ ] DECISIONS_MAP passo 9: conversões por preço (entra se o passo 3 mostrar perda relevante). Aceite: aceite padrão; nenhuma compra atrasada por reserva gasta.
14. [ ] DECISIONS_MAP passo 10: bloco Comércio (entra se o passo 3 mostrar perda relevante). Aceite: aceite padrão; embaixada só com troca que a pague.

## Done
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
- <none>
