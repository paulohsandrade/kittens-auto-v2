# Ticket 18: Medição 2: Runs 1 -> 2 -> 3

| | |
|---|---|
| Situação | A fazer |
| Tamanho | 1 sessão: só medição e diagnóstico, sem mudar código |
| Depende de | 17 |
| Libera | 20 (passou) ou 19 (não passou) |
| Rota | sonnet + `quick`; `planner` para o diagnóstico, se não passar |

## 1. História
Como dono, quero ver o mesmo cérebro jogar as três primeiras runs seguidas, com os perks e o TT.

## 2. Números a bater
| Medida | Passa |
|---|---|
| Run 1 | média até 416 anos |
| Run 2 | mediana até 787 anos; 3 perks; TT 3 ou mais ao fim |
| Run 3 | chega a 220, com Divine Proportion; não pior que a régua do 04, se ela terminou |
| Saves do meio | nenhum trava em 200 anos ou até a meta |
| Mortes, erros, travas | 0 |

## 3. Regras
- Não mudar código. Comparar medianas, não semente a semente.

## 4. Execução, em ordem
```
bash tools/runner/run.sh t18_r123 "python tools/harness/jornada.py --runs 3 --seeds 3 --stall 150 --settings tools/brain/settings-brain.json --contracts tools/harness/contracts-mvp.json --save-years 100,300,500 --out t18_r123" 0 --desc "cerebro, runs 1 a 3" --base t04_regua
```
Depois os saves do meio, como no 13, saída `t18_saves`.
Se não passar: diagnóstico com as regras do 13 (até 3 causas), escrito na seção 2 do `19-correcao-2.md`.

## 5. Resultado
| Run | Semente | Anos | Gatinhos | TT | Perks (ano de cada um) | Mortes | Fim |
|---|---|---|---|---|---|---|---|

## 6. Critérios de aceite
- [ ] Tabela preenchida, com a régua ao lado.
- [ ] Passou: 19 vira `[-]` e segue o 20.
- [ ] Não passou: diagnóstico no 19.

## 7. Armadilhas
- Uma run pior pode vir da anterior (menos Paragon ou TT): olhar o `carry.json` antes de culpar a run.
- Worship a mais na Run 1 custa anos lá e economiza depois: julgar pelo total das três.

## 8. Se não couber
Versão mínima: Runs 1 e 2 com 3 sementes e Run 3 com 1.

## 9. Entrega
Commit: `test: brain against the ruler on runs 1-3`.
