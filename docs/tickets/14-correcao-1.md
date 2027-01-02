# Ticket 14: Correção da conta (condicional)

| | |
|---|---|
| Situação | Só se o 13 não passar |
| Tamanho | 1 sessão: código, até 3 consertos na conta, ~120 linhas |
| Depende de | 13, com diagnóstico |
| Libera | 16 (passou) ou 15 (não passou) |
| Rota | sonnet + `quick`; revisão do `planner` |

## 1. História
Como dono, quero que os erros achados na medição sejam corrigidos na conta geral, uma vez, e não com remendos.

## 2. Diagnóstico (preenchido pelo 13)
| # | Onde aparece | Parte da conta | Conserto geral |
|---|---|---|---|
| 1 | | | |
| 2 | | | |
| 3 | | | |

Tabela vazia: não começar. Voltar ao 13.

## 3. Regras
- No máximo os 3 consertos da tabela. Nenhum outro.
- Cada conserto precisa de um **caso pequeno** com nomes inventados (teste `time` ou `decide`) que falha antes e passa depois. Se só dá para explicar citando um item do jogo, não é geral: descartar.
- Nada de peso, prioridade ou limite por item, nem ajuste de constante por tentativa. A única constante é a histerese.

**Fora do escopo:** busca curta (15); fé; perks; velocidade, a não ser que seja um dos 3.

## 4. Implementação, em ordem
Para cada linha da tabela: caso pequeno falhando; conserto; testes `time`, `reach`, `decide` e `jobs`; save onde aparecia. Depois, `embed_brain.js`.

## 5. Medir
Os mesmos comandos do 13, com saídas `t14_r1` e `t14_saves`.

## 6. Critérios de aceite
- [ ] Um caso pequeno por conserto.
- [ ] Tabela do 13 refeita com a coluna "depois do 14".
- [ ] Critério de revisão do README.
- [ ] Decisão: passou, seguir para o 16 e marcar 15 como `[-]`; não passou, seguir para o 15.

## 7. Armadilhas
- Um conserto que melhora uma semente e piora outra: olhar a média e os saves, não a melhor semente.

## 8. Se falhar
Não há segunda correção. O próximo é o 15, mesmo que falte pouco. Conserto que piorou os números: desfazer antes do commit e registrar.

## 9. Entrega
Commit: `fix: brain account after the first measurement`.
