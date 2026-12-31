# BACKLOG e HANDOVER até 2026-12-31 (arquivados na unificação)

Motivo: o dono aprovou `docs/PROPOSTA_V3.md` e pediu uma numeração única. Fila atual: `docs/BACKLOG.md`. Outros docs ainda citam os números antigos; use este mapa.

## Mapa: número antigo -> novo

| Antigo | Novo | Motivo |
|---|---|---|
| 10 (valor do TT) | 11 | vira nota: até 10% de tempo a mais por 1 TT |
| Item 6, achado: save g00_y100 para em 62 gatinhos | 14 | segue aberto |
| 10c.C (partida 4 a 320) | 13 e 28 | planos de 170 e 220 ficam; 320 segue aberto |
| 10c.E (motor real x modelo) | 16 e 20 | ouro no 16; diferença da partida 2 (775,6 x 636) no 20 |
| 10c.F (embutir ordens, 130 fixo, "late = 130") | 10 e 27 | meta livre antes; embutir só o vencedor |
| Achados de 10c.1 (casas acabam em 137; harbors 39/68) | 13 | segue aberto |
| 11 (preços por recurso) | 23 | peça do candidato Puro; o teste antigo era injusto (a referência só concordava consigo em 3 a 6 de 12) |
| 12 (empregos por preço, padres) | 17 e 23 | sem ganho como item solto (0,02%); padres medidos no 17 |
| 13 (conversões por preço) | 23 | idem |
| 14 (comércio, chave desligada no início) | 15 | mecânica no 15; escolha fica com a Fase B |
| 2 (otimizador) | 21 a 26 | deixou de estar adiado |
| 3 (campanha) | 28 a 32 | |
| 5 (acelerar motor) | 33 | |
| 4 (segunda leva) | 34 | |
| 10a: bônus fora do modelo (winterIsComing, rankLeaderBonusConversion, getWeatherMod) | 20 | conferir se pesam |
| F4.2b2, F4.2b3, F4.2c, F4.3 | arquivado | já substituídos antes |
| 1, 6, 7, 8a, 8b, 9, 9b, 10a, 10b.1-3, 10c.A, 10c.B, 10c.D, 10d, 7.8, anciões | arquivado | feitos; registro abaixo |

Regras que saíram: "o script do dono não muda até o bloco 7" (bloco encerrado) e "ordem do DECISIONS_MAP" (trocada pela aprovada).

## Perguntas antigas do HANDOVER

- Última partida conta como reset? **Sem efeito:** "TT ≥ resets" foi suspenso.
- A partida 2 pode pular a Lua? **Não:** as compras dela exigem a ciência Metaphysics.
- Teto de TT? **Respondida:** sem teto; até 10% de tempo a mais por 1 TT.
- Item 11, teste novo ou abandonar? **Passo 23.**

---

# Cópia integral: BACKLOG

## BACKLOG (priority order; /finish proposes the top items as next steps)
Plano e "pronto quando" de cada bloco: `docs/PLAN.md` (dono, 2026-12-29: modelar tudo antes de otimizar). O script do dono não muda até o bloco 7; botão "Moon" segue desligado.

Regra: um passo por chat. Antes de começar um bloco, quebrá-lo em passos que caibam num chat.

### Ordem de execução (2026-12-30)
**Vale a ordem da lista, de cima para baixo; o número é só o nome fixo do item** (outros docs o citam). "Mapa" = `docs/DECISIONS_MAP.md` (quem decide o quê; perguntas já respondidas pelo dono, ver DECISIONS). "Aceite padrão" = ver a seção d do mapa.

**A. Base confiável**
- Achado aberto (item 6, não investigado): no save g00_y100, com `fullPlan` desligado (padrão), o campeão para em 62 gatinhos, com ou sem adapt (com `fullPlan` chega a 130 no ano 418,9).

**C. Otimizar as decisões**
- [ ] **Item 10** (mapa passo 6, primeira parte; dono, 2026-12-30: TT vale muito mais que as Metaphysics no late game). Primeiro passo: medir como conseguir mais TT por ano extra (anos extras x TT ganho, variando tamanho do reset e plano de fé; ex.: 148 gatinhos com plano de fé deu TT 5 por +694 anos, 1 corrida, ruído ±300; TT ≥ resets não fecha no modelo, 8ª partida). Depois: dar valor > 0 ao TT na régua do planner. Aceite: placar melhora; T(130) piora no máximo 3%. Depende de: 9 (feito). Obs.: `campaign.py` não compra perks de Metaphysics, então as estimativas de anos provavelmente estão altas (não medido).
  - 2026-12-30, medido e SEM mudança de código (job ttsize): com TT em 0 e valor 0, a régua da campanha em 130 ordena os planos igual a "tempo até 130". Outro tamanho: 100 = 15.487 anos, 115 = 12.611, 130 = 9.689, 140 = 9.720, 148 = 10.315. Com o TT valendo mais que zero, essa régua não serve mais como está.
  - 2026-12-30, ttx1 (tabela TT x reset) INVALIDADA: não compra Metaphysics e usa tamanho de reset fixo. Refazer em 10d.
  - 10c. Uma ordem de compra por partida (dono, 2026-12-30: a ordem única, feita para 0→130 sem bônus, é o que trava as partidas; itens acrescentados à mão deram só 152-162 de 170). Traz parte do item 2 (otimizador) para cá. Passos, um por chat:    - 10c.C: `campaign.js` recebe uma ordem por partida (`--plans DIR`); HOUSING sai; regras de perk/Lua compartilhadas. Gerar partidas 1-4 para 130/170/220/320. Fecha o antigo 10c.2 (metas padrão). **Status 2026-12-31: planos das partidas 2 e 3 feitos (170 em 636 anos; 220 em 399 anos); partida 4 chegou a 260, não 320; segue aberto.**    - (próximo) 10c.E: validar em partida de teste com saves descartáveis editados; 0 mortes; tempo a até ~10% do modelo. **Status 2026-12-31: aberto; no jogo real FALHA contra o modelo (g2 161/170, g3 186/200).** Causa achada (partida 3): trocas gastam o ouro reservado (kittens-auto.js:3391/3234); conserto testado e rejeitado (ajuda g3, piora g2); diferença da partida 2 sem causa (775,6 vs 636 anos).
    - 10c.F: embutir as ordens no userscript, escolher pelos bônus, trocar o 130 fixo de `tools/model/planner.js:158-163`, revisar regras de "late = 130" (`kittens-auto.js:423,620,1061`); `gate.py` passa, T(130) no máximo 3% pior. **Status 2026-12-31: não feito.**
    - Achados de 10c.1 (2026-12-30, antes do plano novo): o plano feito para 130 acaba as casas em 137; com moradia extra a partida 2 chega a 159 (faltam wood e titanium); harbors 39/68 (cabem) não são compradas, não explicado. Entra no 10c.A.- [ ] **Item 11** (mapa passo 7): preços por recurso. Aceite: rápido e offline concordam nos 3 recursos mais caros em 9 de 12 saves. Depende de: 10. **Status 2026-12-31: aberto, não passou.**
- [ ] **Item 12** (mapa passo 8): empregos por preço, com priests. Aceite: aceite padrão, no placar. Depende de: 11. **Status 2026-12-31: parado, sem ganho.**

**D. Condicionais** (só se o item 7 mostrar perda relevante; a maior perda vai primeiro)
- [ ] **Item 13** (mapa passo 9): conversões por preço. Aceite: aceite padrão; nenhuma compra atrasada por reserva gasta. Depende de: 7, 11.
- [ ] **Item 14** (mapa passo 10): bloco Comércio, com chave no painel desligada no início (dono). Aceite: aceite padrão; embaixada só com troca que a pague. Depende de: 7, 11.

**E. Campanha**
- [ ] **Item 2**: experimento do otimizador (lista x puro x híbrido). ADIADO (dono, 2026-12-30): só depois dos passos 1 a 8 do mapa. Depende de: 12 (e de 13 e 14, se entrarem). Parte trazida para 10c (2026-12-30).
- [ ] **Item 3**: campanha de Metaphysics completa (resto da F4b). Depende de: 2.

**F. Fim da fila**
- [ ] **Item 5**: ticks lentos por estoque baixo no `fastcore.js` (acelerar o motor; ver "Riscos" no PLAN). Só antecipar se os testes no jogo virarem o gargalo.
- [ ] **Item 4**: segunda leva: F5 (resto do espaço), unicórnios, F6 (desafios, inclusive jogar o do inverno), F7. Depende de: 3.

Substituídos (conteúdo vai para os blocos 2, 4 e 7): F4.2b2, F4.2b3, F4.2c, F4.3 como listas feitas à mão.

### Done
- [x] **10c.B / 10c.D / 10d** (2026-12-31): --from-start não adotado; planos 6340 vs 12622 anos (só modelo); tabela de --tt-cap em NIGHT_LOG (teto é escolha do dono).
- [x] **Item 10c.A** (2026-12-30, `47998d7`, `7e080e8`): busca de ordem de compra para uma partida (`tools/harness/runplan.js`); result: partida 2: 170 gatinhos em 636 anos. Plano em `docs/plans/runplan-g2-k170.plan`.
- [x] **Item 10b.3** (2026-12-30, `9735bba`, `deaf02c`, `664d5dc`): ordem das compras de Metaphysics conferida; desvios vêm da meta 130 (10c), não da ordem.
- [x] **Item 10b.2** (2026-12-30, `0398729`): 10b.2 rota até Metaphysics na campanha: 6 partidas 3645,2 anos vs 3304,0 sem compras, TT 6, 6 perks.
- [x] **Item 10b.1** (2026-12-30, `1b3756c`): campanha compra Metaphysics na ordem do dono, queima paragon ao fim da partida 4 e placar lista perks/queima; camp10b2: 6 partidas, 3348,5 anos, TT 6, nenhum perk comprado (Metaphysics não pesquisada), 198 queimado.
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
- Itens 4.2d a 7.5 (Done antigos): `docs/archive/BACKLOG-2026-12.md`.
- Itens mais antigos (até a F3.1): `docs/archive/BACKLOG-2026-12.md`.

### Open questions for the user
- Quanto tempo extra o dono aceita por TT? (TT vale mais que Metaphysics, decidido em 2026-12-30; ver DECISIONS.)

---

# Cópia integral: HANDOVER

## HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-31

### Next step (read ONLY this section when /next runs)
Goal: descobrir por que a partida 2 no jogo real demora 775,6 anos contra 636 do modelo (10c.E).
Route: sonnet+quick
Read first: `docs/NIGHT_LOG.md`; `tools/harness/planrun.js` (--trace).
Do: 1) rodar pelo runner `python tools/harness/planrun.py --games 2 --trace` (conferir a opção em --help); 2) comparar compra a compra com o modelo até a primeira diferença que persiste; 3) ver por que segurar ouro nas trocas piora a partida 2.
Done when: uma causa nomeada com evidência e um conserto proposto (ou o que foi descartado).
Do NOT: mudar o modelo ou os planos para fechar a diferença; rodar job pesado fora do runner; aplicar a reserva de ouro já rejeitada.
Ask me before: adding dependencies.

### After that
- Consertar script x modelo e repetir 10c.E (partidas 2 e 3) antes de qualquer otimização.
- 10c.C: partida 4 chegar a 320 gatinhos (parou em 260).
- 10c.F: embutir as ordens no userscript; `gate.py` passa; T(130) no máximo 3% pior.
- 11 preços por recurso (aberto, não passou); 12 parado; depois 2, 3, 5, 4.

### Now
- Uma ordem de compra por partida (`docs/plans/camp*`, `campaign.js --plans`): partida 2 = 170 em 636 anos, partida 3 = 220 em 399 (só modelo).
- Campanha até Renaissance (modelo, planos g2+g3): 6340 anos, 10 partidas, TT 8; ordem fixa 12622. TT ≥ resets não atingido.
- Jogo real não confirma o modelo: g2 775,6 anos; g3 196/200. Conserto do ouro nas trocas testado e rejeitado; script do dono não mudou.
- 0 mortes.

### Gotchas
- Trava `so_quick.py`: chat principal não lê nem roda runner; use `quick`.
- Jogo local 1.6.1.11, script 1.6.1.12: teste precisa setar `game.telemetry.version` (planrun já faz).
- `planrun` não compra perks no meio da partida: partida 3 acima de 200 não se compara.
- `campaign.js` roda no runner por `tools/harness/campaign.py`.

### Open questions
- A última partida (que compra Renaissance) conta como reset?
- A partida 2 pode pular a Lua (-359 anos no modelo)?
- Que teto de TT? Item 11: teste novo ou abandonar?
