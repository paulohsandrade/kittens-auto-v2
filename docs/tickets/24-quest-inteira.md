# Ticket 24: A Quest inteira no simulador

| | |
|---|---|
| Situação | Depois do MVP |
| Tamanho | 1 sessão: só medição; corrida mais longa do projeto |
| Depende de | 23, com a escolha do dono |
| Libera | 25 |
| Rota | sonnet + `quick` |

## 1. História
Como dono, quero ver a Quest completa, do zero ao Renaissance, antes de ligar no meu jogo.

## 2. O que já se sabe
Cada run foi provada sozinha (20, 22, 23). Falta a sequência inteira com o mesmo código.

## 3. Regras
- Contratos de `campaign.js`, sem ajuste no meio do caminho.
- Termina quando o Renaissance é **comprado**, no começo da run seguinte à última meta.

## 4. Execução, em ordem
1. `contracts-quest.json`: todas as runs, mais uma última com meta de 70 gatinhos e `targetPerks: ['renaissance']`, só para registrar a compra.
2. Estimar a duração pelo tempo das corridas anteriores e avisar o dono antes de enfileirar; deixar o PC ligado.
3. `t24_quest`: 2 sementes novas (21 e 22), `--stall 200`.
4. Se cair no meio, retomar do último reset salvo com `--start` e `--start-run`; não recomeçar.

## 5. Resultado
| Run | Meta | Anos (2 sementes) | TT | Perks | Mortes |
|---|---|---|---|---|---|

## 6. Critérios de aceite
- [ ] 2 de 2 compram o Renaissance; 0 mortes; 0 travas.
- [ ] Soma de anos e TT final no BACKLOG e no `DECISIONS.md`, como número a bater daqui em diante.

## 7. Armadilhas
- `--targets` da `jornada.py` repete a última meta depois da run 4 (L103): usar sempre `--contracts`, com uma posição por run.

## 8. Se falhar
Fechar com a run em que parou e o diagnóstico (até 3 causas). O dono decide com o `planner` antes do 25. Sem conserto aqui.

## 9. Entrega
Commit: `test: whole Metaphysics quest in the simulator`.
