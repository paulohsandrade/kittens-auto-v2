# Ticket 22: Candidato Lista

| | |
|---|---|
| Situação | Curto. **Completar na REVISÃO 2** |
| Fase / tamanho | B / meio chat e uma noite de fila |
| Depende de | 21 |
| Libera | 24, 25 |
| Rota | sonnet + `quick` |

## 1. História
Como dono, quero medir o jeito atual (uma lista de compras achada antes da partida) como linha de base.

## 2. O que fazer
1. Adaptador da Lista na arena: `prepare` chama `runplan.py --game N --goal K --minutes 30`.
2. Partida 1: começar do `PLAN` campeão. Partida 2: de `docs/plans/camp5/g2.plan`. Partidas 3 e 4: do melhor plano de `docs/plans/camp`.
3. Rodar os 4 inícios. Se o passo 21 já rodou os quatro, usar aqueles resultados e fechar este passo.
4. Guardar os planos em `docs/plans/arena/lista/gN.plan`.

## 3. Critérios de aceite
- [ ] 4 resultados na tabela da arena, com 6 sementes cada.
- [ ] Partida 1 não pior que o campeão atual.
- [ ] Previsão do modelo ao lado do resultado real.

## 4. Armadilhas
- Modelo e real discordando mais de 10%: anotar; a Lista é a que mais sofre, pois confia toda no modelo.
- Não ajustar planos à mão entre a busca e o julgamento.

## 5. Se falhar
Uma partida não chega à meta: registrar gatinhos alcançados. Não mudar a meta.
