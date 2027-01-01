# BACKLOG (ordem única; o passo de cima é o próximo)

Aprovado pelo dono em 2026-12-31. Porquês: `docs/PROPOSTA_V3.md`. Situação por lugar: `docs/MATRIZ_FEATURES.md`. Números antigos: `docs/archive/BACKLOG-HANDOVER-2026-12-31.md`.

## Regras
1. **Um passo por chat, na ordem.** Pular, adiar ou trocar a ordem só com a palavra do dono, mesmo se a sugestão vier do planner.
2. **"Pronto" exige prova no motor real** (jogo verdadeiro em Node), quando o passo mexe no script. Atualizar a célula da matriz com a prova no mesmo commit.
3. **Duas tentativas falhas:** parar e levar o motivo ao dono. Não baixar a meta.
4. **REVISÃO** = chamar o `planner`; ele confere os resultados dos jobs, não o resumo.
5. **Rodada noturna** só com passo que termina no motor real.
6. Toda mudança no script: 0 mortes, `gate.py` passa, T(130) no máximo 3% pior. Ação sem volta tem chave no painel, desligada no jogo.

**Tickets:** cada passo tem o seu em `docs/tickets/NOME.md`; leia antes de começar. Curtos (21 a 34) são completados nas revisões.

Siglas: S = `kittens-auto.js`; Jornada = `tools/harness/jornada.py` (criada no passo 2).

## Fase A: features em todos os lugares

- [x] **13. Buscador com as regras novas.** `runplan.js`: perks e Lua na busca, nota do passo 11. Investigar casas que acabam em 137 e harbors não comprados (39 de 68). Encerrado 2027-01-01 com o plano oficial `docs/plans/camp/g2.plan`; a busca deu TT 0 até a correção da reserva de ouro (3.18.4, `d9153bb`), depois TT 3 nas 3 seeds, 0 mortes, gate PASS. Ticket: `13-buscador-regras-novas`.
- [ ] **14. Travamento em 62 gatinhos** (save g00_y100, `fullPlan` desligado). Pronto: causa nomeada; o save chega a 130. Ticket: `14-travamento-62-gatinhos`.
- [ ] **15. Ligar o plano completo.** Trocas, embaixadas e exploradores escolhidos pelo planner; comércio com chave desligada no início (dono). Pronto: `fullPlan` padrão, regra 6 cumprida. Ticket: `15-ligar-plano-completo`.
- [ ] **16. Ouro para Solar Revolution.** Trocas gastam o ouro (S:3391, 3234): ano 339 no motor, 45 no modelo. A reserva simples já foi rejeitada: ajudou a partida 3 e piorou a 2. Pronto: partidas 2 e 3 não pioram e ao menos uma melhora, 6 sementes. Ticket: `16-ouro-solar-revolution`.
- [ ] **17. Padres.** Hoje 1 fixo (S:3436). Pronto: medidos 1, 3 e 5 no motor real; fica o melhor pela nota do 11. Ticket: `17-padres`.
- [ ] **18. Festival.** Ninguém faz hoje. Modelo e script. Pronto: medido com e sem no motor real; entra só se ajudar. Ticket: `18-festival`.
- [ ] **19. Líder e promoção no modelo.** O script já faz. Pronto: paridade por foto sem piora. Ticket: `19-lider-e-promocao`.
- [ ] **20. Modelo x motor real, partidas 2 a 4.** Explicar a partida 2 (775,6 x 636 anos). Pronto: diferença de até 10%, 6 sementes. **REVISÃO 2: fim da Fase A, matriz inteira conferida.** Pendência do modelo (do passo 13): gasto de ouro nas trocas, reserva de ouro e regra do Praise. Ticket: `20-modelo-x-motor-real`.

## Fase B: otimizador (lista x puro x híbrido)

O modelo procura; o motor real julga.

- [ ] **21. Arena.** Quatro inícios (partidas 1 a 4), 30 min de busca por candidato, 6 sementes no motor real, nota do 11. Pronto: a Lista atual roda duas vezes e a diferença entre as duas fica anotada (ruído). Ticket: `21-arena`.
- [ ] **22. Candidato Lista:** `runplan.js`. Pronto: 4 resultados na arena. Ticket: `22-candidato-lista`.
- [ ] **23. Candidato Puro:** a cada momento, a compra que mais adianta a meta, tudo em anos; inclui preços por recurso, empregos e conversões. Pronto: 4 resultados na arena. Ticket: `23-candidato-puro`.
- [ ] **24. Candidato Híbrido:** parte da Lista e recalcula as próximas ~100 compras. Pronto: 4 resultados na arena, planejando em até 2 min. Ticket: `24-candidato-hibrido`.
- [ ] **25. Decisão.** Vence quem for 5% mais rápido que a Lista na mediana, sem perder TT, em 3 de 4 inícios, 0 mortes, partida 1 no máximo 3% pior. Empate: Lista. Pronto: tabela em EXPERIMENTS. **REVISÃO 3.** Ticket: `25-decisao`.
- [ ] **26. Segunda e última rodada,** só se a revisão 3 pedir. Depois, segue o melhor. Ticket: `26-segunda-rodada`.
- [ ] **27. Vencedor no userscript,** plano escolhido pelos bônus da partida. Pronto: a Jornada repete o resultado da arena. Ticket: `27-vencedor-no-userscript`.

## Fase C: campanha das Metaphysics (a quest)

Compras e mínimos: tabela na seção 3 da proposta.

- [ ] **28. Partida 4 a 320 gatinhos.** O modelo parou em 260. Pronto: 320 no motor real, ou os números do que limita, para o dono decidir. Ticket: `28-partida-4-a-320`.
- [ ] **29. Partidas 1 a 4.** Pronto: 130/170/220/320, compras certas e queima, 6 sementes. Ticket: `29-partidas-1-a-4`.
- [ ] **30. Partida 5: momento do Vitruvian.** Pronto: 3 momentos comparados no motor real. Ticket: `30-vitruvian`.
- [ ] **31. Partidas 6+: ponto da Renaissance** e se Anachronomancy compensa antes. Pronto: Renaissance comprada. Ticket: `31-renaissance`.
- [ ] **32. FIM DA QUEST.** Pronto: 6 Jornadas completas, 0 mortes. **REVISÃO 4.** Só então o dono testa no jogo real. Ticket: `32-fim-da-quest`.

## Depois da quest
- [ ] **33. Acelerar o motor** (ticks lentos por estoque baixo, `fastcore.js`). Antecipar só com o sim do dono. Ticket: `33-acelerar-o-motor`.
- [ ] **34. Segunda leva:** resto do espaço (F5), unicórnios, desafios, inclusive o do inverno (F6), F7. Ticket: `34-segunda-leva`.

## Done
- 12. Placar com as regras novas (2027-01-01, `b56171d`): placar com regras novas; p2 compra as 3 perks (MP 1103,8 / fim 1104); p4 falha 246/320. Ticket `12-placar-regras-novas`.
- 11. Worship e TT na nota (2027-01-01, script 3.18.0): nota = anos ÷ 1,10^(progresso), usada pelo planner; scoretest PASS, goaltest PASS, plannertime p95 422 ms, gate PASS (0 mortes). Commit e8a7569. Ticket `11-worship-e-tt-na-nota`.
- 10. Meta livre no planner (2027-01-01, `aa4d260`): o planner segue a meta da partida (130/170/220/320), script 3.17.0; t10_goal PASS (de um save com 130 propõe plano para 170), same_game 3/3, gate PASS, 1º plano p95 413 ms. `late` fica em 130. Ticket `10-meta-livre-no-planner`.
- 9. Marco M1 (2027-01-01, `b7d0bd0`, `cadbb41`): M1 PASS 3/3, partida 1 = 400 anos, partida 2 a 170 = 782 anos (t09_m1; repetição t09c igual); REVISÃO 1 aplicada; presente de dezembro tirado dos testes. Ticket `09-marco-m1`.
- 8. Queimar paragon (2027-01-01, `b7a2b94`): chave `Burn your paragon`, desligada por padrão, script 3.16.0; t08_burn 16/16, t08_same 3/3 igual, gate PASS; não queima se faltar Metaphysics das partidas 2-4. Aviso no painel não conferido no navegador. Ticket `08-queimar-paragon`.
- 7. Comprar Metaphysics (2027-01-01, `20bf06a`): script 3.15.0 compra os perks com chave própria; t07_perks 9/9, t07_same 5/5, gate PASS. Ticket `07-comprar-metaphysics`.
- 6. Lua II (2027-01-01, `9f775c2`): chave `Moon`, script 3.14.0; pesquisa Metaphysics 3/3 (535/541/549 anos desde 130), 0 mortes, gate PASS. Ticket `06-lua-2-metaphysics`.
- 5. Lua I (2027-01-01, `c494edf`): chave `Moon`, script 3.13.0; Moon Mission 3/3 no motor real (332/352/353 anos desde 130), 0 mortes. Ticket `05-lua-1-ate-a-missao`.
- 4. Auto-reset (2026-12-31): chave `Reset` desligada por padrão, script 3.12.0; autoresettest 10/10, jornada 2×130 com o script resetando. Ticket `04-auto-reset`.
- 3. Fecho da partida (2026-12-31, `a5feadd`): `closeRun` no script 3.11.0; closetest 11/11 (TT 0→2 com 140 mil de worship). Ticket `03-fecho-da-partida`.
- 2. Jornada (2026-12-31, `fbb8ced`): `tools/harness/jornada.py`; partida 2 a 170 = 820 anos, 1/3. Ticket `02-jornada`.
- 1. Reset de verdade no motor real (2026-12-31, `246caf6`): `corerun.js --reset-out`; `resetrun.py` PASS (5 saves de 130: paragon 0+60; partida seguinte em 10 anos: 22 gatinhos, 12 prédios, 0 mortes); same_game 2 seeds sem diferença. Ticket `01-reset-motor-real`.
- Tudo até 2026-12-31: `docs/archive/BACKLOG-HANDOVER-2026-12-31.md` e `docs/archive/BACKLOG-2026-12.md`.

## Open questions for the user
- Nenhuma.
