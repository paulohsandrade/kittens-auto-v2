# Ticket 29: Partidas 1 a 4 completas

| | |
|---|---|
| Situação | Curto. **Completar na REVISÃO 3** |
| Fase / tamanho | C / meio chat e fila longa |
| Depende de | 28 |
| Libera | 30 |
| Rota | sonnet + `quick` |

## 1. História
Como dono, quero ver as quatro primeiras partidas seguidas, sem ninguém mexer, com as compras que defini.

## 2. O que conferir por partida

| Partida | Gatinhos | Compras | Fim |
|---|---|---|---|
| 1 | ≥ 130 | nenhuma | reset |
| 2 | ≥ 170 | Diplomacy e Enlightenment assim que der; Golden Ratio aos 155-160 | TT se couber |
| 3 | ≥ 220 | Divine Proportion por volta de 200 | TT se couber |
| 4 | ≥ 320 | Chronomancy e Astromancy | queima do resto, depois TT |

(Se o 28 mudou o mínimo da 4ª, vale a decisão do dono.)

## 3. Comando
```
bash tools/runner/run.sh t29_s1 "python tools/harness/jornada.py --runs 4 --targets 130,170,220,320 --seeds 1 --settings docs/plans/settings-campanha.json --out t29s1" 0 --desc "partidas 1 a 4, ensaio"
bash tools/runner/run.sh t29 "python tools/harness/jornada.py --runs 4 --targets 130,170,220,320 --seeds 6 --settings docs/plans/settings-campanha.json --out t29" 0 --desc "partidas 1 a 4"
```

## 4. Critérios de aceite
- [ ] `JORNADA: PASS` nas 6 sementes, 0 mortes, sem erro.
- [ ] Tabela com ano, gatinhos, paragon ganho, gasto e queimado, TT e anos por partida.
- [ ] Contas de paragon fecham: 60 → 100 → 150 (75 gasto, 75 queimado) → 250.
- [ ] Saves do fim da partida 4 guardados (início do passo 30).

## 5. Armadilhas
- O paragon da 1ª partida (60) paga **exatamente** Enlightenment, Diplomacy e Golden Ratio. Reset com menos de 130 quebra a 2ª.
- Rodar o ensaio de 1 semente antes das 6.

## 6. Se falhar
Voltar ao ticket da parte que falhou (perks 7, queima 8, fecho 3, reset 4). Não remendar aqui.
