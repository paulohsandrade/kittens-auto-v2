# Ticket 23: Run 5: 2 runs de ~445 ou 3 de ~320

| | |
|---|---|
| Situação | Depois do MVP |
| Tamanho | 1 sessão: só medição (Run 5, 3 variantes) |
| Depende de | 22 |
| Libera | 24 |
| Rota | sonnet + `quick`; `planner` para a conta final |

## 1. História
Como dono, quero saber qual caminho junta mais rápido os 750 de Paragon do Renaissance.

## 2. A conta
A **Run 5 já é a primeira** das 2 ou 3 runs da reta final (dono, 2027-01-02). Ela começa com 250 de Paragon (Run 4) e compra Vitruvian por 250. Sobra 0, ou 75 se não queimou na Run 4. Cada run rende gatinhos - 70.

| Caminho | Runs | Meta por run | Paragon |
|---|---|---|---|
| A | 5 e 6 | 445 | 2 x 375 = 750 |
| B | 5, 6 e 7 | 320 | 3 x 250 = 750 |
| C (guardou 75 na Run 4) | 5 e 6 | 408 | 2 x 338 + 75 = 751 |

O Renaissance é comprado no começo da run seguinte: Run 7 em A e C, Run 8 em B.

## 3. Regras
- Medir só a Run 5, com uma variante a mais: a mesma corrida até 445 passa por 320 e 408; anotar o ano de cada um. Assim A e B saem de uma corrida.
- C sai do save guardado do 22.
- Comparação pelo total de anos até ter 750, contando o TT pela regra dos 10% e a perda da queima.

**Fora do escopo:** jogar as Runs 6 e 7 (24); mudar código.

## 4. Execução, em ordem
1. `contracts-run5.json`: 445 (A/B) e 408 (C), com Vitruvian.
2. Enfileirar `t23_ab` e `t23_c`, 3 sementes cada, `--stall 200`, guardando o ano em que passou por 320.
3. `planner`: estimar Runs 6 e 7 a partir da Run 5 (mesmos perks, mais TT) e recomendar.

## 5. Resultado
| Caminho | Run 5 (mediana) | Total estimado até 750 | TT |
|---|---|---|---|

## 6. Critérios de aceite
- [ ] Tabela preenchida; ano de 320, 408 e 445.
- [ ] Recomendação em português simples; **o dono escolhe**. Registrar em `DECISIONS.md`.
- [ ] Contratos das Runs 5 a 8 atualizados em `campaign.js`.

## 7. Armadilhas
- 445 pode passar do que o cérebro lê hoje: se travar acima de 320, isso é um resultado a favor de B, não um conserto a fazer aqui.
- Parar em 320 não é igual a passar por 320: quem vai resetar em 320 investe menos. A estimativa de B é um teto.

## 8. Se não couber
Versão mínima: A/B com 3 sementes; C só pela conta.

## 9. Entrega
Commit: `test: two long runs or three short ones before Renaissance`.
