# Ticket 15: Busca curta (condicional)

| | |
|---|---|
| Situação | Só se o 14 não passar |
| Tamanho | 1 sessão: código, `brain.js` (~90 linhas) |
| Depende de | 14 |
| Libera | 16, ou parada com o dono |
| Rota | sonnet + `quick`; revisão do `planner` |

## 1. História
Como dono, quero que o cérebro olhe alguns passos à frente quando a conta simples não enxerga um ganho distante, sem voltar a ter uma lista.

## 2. Situação hoje
`decide` dá nota a uma compra por vez. Duas compras que só valem juntas (um teto e o que ele libera) podem receber nota baixa.

## 3. Regras
- Partir das **5 melhores** ações de `D.top`. Para cada uma: aplicar `after`, avançar o tempo de espera (`timeTo`), escolher de novo pela nota simples, até **4 passos**.
- Valor do caminho = tempo gasto + `reach` no fim. Vence o menor; compra-se só o **primeiro** passo.
- Tudo na memória, com `W`; nunca no jogo.
- 5 e 4 são constantes com nome; não ajustar por tentativa.
- Rodar só quando o `target` muda ou foi comprado. Limite: 50 ms em média.

**Fora do escopo:** simular ticks; sorteio; mais passos ou mais ramos.

## 4. Implementação, em ordem
1. `advance(W, years, alloc)`: estoques depois da espera, respeitando teto.
2. `lookahead(W, contract, D)`.
3. `decide` chama quando `D.top` tem mais de uma ação com ganho positivo ou nenhuma.
4. Casos pequenos em `decide`: duas compras que só valem juntas; sem a busca escolhe errado, com ela, certo.

## 5. Medir
Os comandos do 13, com saídas `t15_r1` e `t15_saves`.

## 6. Critérios de aceite
- [ ] Caso pequeno passa.
- [ ] Tabela do 13 com a coluna "depois do 15".
- [ ] Tempo por decisão dentro do limite.
- [ ] Critério de revisão do README.

## 7. Armadilhas
- A busca herda os erros da conta: se o diagnóstico do 13 era de produção ou teto, ela não ajuda. Não esconder isso do dono.

## 8. Se falhar
**Parada.** Não corrigir mais. Levar ao dono, em português simples: a tabela 13/14/15, a distância para a meta e uma recomendação do `planner` (aceitar o número, mudar o desenho ou encerrar). O 16 só começa com a resposta.

## 9. Entrega
Commit: `feat: short look-ahead between the best actions` ou `docs: look-ahead rejected`.
