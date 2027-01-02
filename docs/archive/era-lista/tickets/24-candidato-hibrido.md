# Ticket 24: Candidato Híbrido

| | |
|---|---|
| Situação | Curto. **Completar na REVISÃO 2** |
| Fase / tamanho | B / um chat |
| Depende de | 10, 11, 15, 21, 22 |
| Libera | 25, 27 |
| Rota | sonnet + `quick` |

## 1. História
Como dono, quero testar o meio-termo: começar pela melhor Lista e recalcular as próximas compras durante a partida.

## 2. O que já existe
É quase o planner atual: `job()` parte da biblioteca e do plano em uso e procura mudanças por 2 minutos (`tools/model/planner.js`). Hoje a busca mexe na lista toda e a biblioteca só tem o `PLAN` da partida 1.

## 3. O que falta
1. Biblioteca = vencedor da Lista para a partida atual, não só `PLAN`.
2. Limitar as mudanças às **próximas ~100 compras**; o resto da lista fica fixo e serve para medir o futuro.
3. Recalcular nos eventos que já existem (plano parado, meta mudou, perda de rumo) e a cada 25 anos.
4. Rodar no motor em Node: `KGA_SYNC_PLANNER` já liga o planner síncrono (usado por `plannergame.js`). Falta a Jornada poder ligá-lo.
5. Julgar na arena. O tempo de planejamento é o do jogo (até 2 min por plano), não os 30 min de busca; a Lista de onde ele parte já gastou os 30.

## 4. Critérios de aceite
- [ ] 4 resultados na arena, 6 sementes, 0 mortes.
- [ ] Cada plano sai em até 2 minutos.
- [ ] Anotado: quantas trocas de plano por partida e o ganho de cada uma, previsto e real.

## 5. Armadilhas
- Partidas com planner no Node ficam muito mais lentas: cada replanejamento gasta até 2 min. Medir 1 partida antes de enfileirar 24; se preciso, `limitMs` menor e igual para todas.
- Limite por tempo torna o resultado diferente a cada rodada. Preferir limite por número de candidatos.

## 6. Se falhar
Híbrido pior que a Lista de onde partiu: os planos novos são ganhos falsos do modelo. Subir a margem de troca (hoje 1 ano e 2%) uma vez, repetir, e então aceitar o resultado.
