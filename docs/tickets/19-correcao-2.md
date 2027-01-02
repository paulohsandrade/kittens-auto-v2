# Ticket 19: Correção das Runs 2 e 3 (condicional)

| | |
|---|---|
| Situação | Só se o 18 não passar |
| Tamanho | 1 sessão: código, até 3 consertos na conta, ~120 linhas |
| Depende de | 18, com diagnóstico |
| Libera | 20, ou parada com o dono |
| Rota | sonnet + `quick`; revisão do `planner` |

## 1. História
Como dono, quero corrigir na conta geral o que a segunda medição mostrou, sem estragar a Run 1.

## 2. Diagnóstico (preenchido pelo 18)
| # | Onde aparece | Parte da conta | Conserto geral |
|---|---|---|---|
| 1 | | | |
| 2 | | | |
| 3 | | | |

Tabela vazia: não começar.

## 3. Regras
As mesmas do `14-correcao-1.md`, seção 3: só os 3 consertos; caso pequeno com nomes inventados para cada um; nada por item ou por run.
Se a causa for visão curta e o 15 não foi feito, o conserto é fazer o 15 no lugar deste (marcar este como `[-]`).

## 4. Implementação
Como no 14, seção 4.

## 5. Medir
Comandos do 18, saídas `t19_r123` e `t19_saves`. Uma vez só.

## 6. Critérios de aceite
- [ ] Um caso pequeno por conserto.
- [ ] Tabela do 18 com a coluna "depois do 19"; a Run 1 não piorou mais de 5%.
- [ ] Critério de revisão do README.

## 7. Armadilhas
- Conserto que só ajuda a Run 2 é suspeito de ser regra por run escondida: o `planner` confere.

## 8. Se falhar
**Parada.** Levar ao dono a tabela 18/19 e a recomendação do `planner`. O 20 só começa com a resposta.

## 9. Entrega
Commit: `fix: brain account after the second measurement`.
