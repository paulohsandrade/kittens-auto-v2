# Ticket 09: A decisão, ainda sem comprar

| | |
|---|---|
| Situação | A fazer |
| Tamanho | 1 sessão: código, `brain.js` (+~130 linhas), `campaign.js`, `test.js` |
| Depende de | 07, 08 |
| Libera | 10 |
| Rota | sonnet + `quick`; revisão do `planner` |

## 1. História
Como dono, quero ver o que o cérebro faria em cada save, e por quê, antes de deixá-lo gastar qualquer coisa.

## 2. Situação hoje
`reach` diz o tempo até o objetivo; `after` diz como fica o mundo depois de uma compra; `survival` veta. Falta escolher.

## 3. Regras
**Objetivo do contrato:** `maxKittens >= minKittens`. Perks entram no 17 e fé no 16: até lá, `decide` ignora esses campos.

**Nota, em anos:** `gain(a) = T(agora) - T(depois de a)`, em que `T` = `reach` do objetivo.
- `a` que cabe no estoque: `depois` = `after(W, a)`.
- `a` que ainda não cabe: somar a `T(depois)` a espera `timeTo(a)`, e contar que nesse tempo a produção atual segue rendendo para o objetivo.

**Escolha:**
1. Candidatos: itens abertos, não feitos, com preço dentro do teto, sem veto, mais os do `path`.
2. `target` = o de maior `gain` (empate: o mais rápido). Se nenhum tiver ganho positivo, `path[0]`.
3. `buy` = o de maior `gain` positivo entre os que cabem agora **e** não atrasam o `target` mais do que economizam: `timeTo(target depois de a) - timeTo(target) <= gain(a)`. Isso é a folga: recurso que sobra está livre, e só o gargalo fica preso.
4. **Histerese:** manter o `target` anterior, a não ser que o novo ganhe por mais de 10% ou o anterior esteja feito ou vetado. 10% é a única constante de ajuste, com nome no topo do arquivo.
5. `why`: `"buy <id>: saves X y"` ou `"saving for <id>: <limit> is the slowest, Y y"`.

**Velocidade:** antes da nota completa, cortar para 25 candidatos por ganho aproximado (produção a mais do `limit` ÷ tempo para juntar o preço). É corte por conta, não por tipo; todos os do `path` ficam.

**`campaign.js`:** tabela das Runs 1 a 4 com os contratos da `PROPOSTA_V4.md`, seção 1. Só dados.

**Fora do escopo:** comprar; empregos; religião; perks.

## 4. Implementação, em ordem
1. `campaign.js`. 2. `decide`. 3. Teste `decide`, com tabela: save, gatinhos, `buy`, `target`, `limit`, `years`, `gain`, ms.

## 5. Testes (`python tools/harness/brain.py decide`)
| Caso | Esperado |
|---|---|
| 13 saves | `buy` ou `target` em todos; `years` finito |
| `g00_y100` | o gargalo que trava o script antigo não fica preso: o navio (ou o que leva a ele) é `buy` ou `target` |
| folga | mundo pequeno: item barato que usa recurso sobrando é comprado; o que usa o gargalo e rende pouco, não |
| histerese | dois alvos com 5% de diferença: não troca; com 15%, troca |
| repetição | mesma entrada, mesma saída |
| tempo | média até 10 ms, 95% até 50 ms |
| só leitura | save idêntico antes e depois |

## 6. Critérios de aceite
- [ ] Os sete testes passam.
- [ ] Tabela dos 13 saves mostrada ao dono, em português simples.
- [ ] Critério de revisão do README. Aqui a revisão é a mais importante: é o módulo de decisão.

## 7. Armadilhas
- Escolha estranha na tabela não se conserta com exceção: achar qual parte da conta (produção, teto, receita, tempo) está errada.
- Não comparar com a ordem da lista antiga: ela não é o gabarito.

## 8. Se falhar
Velocidade acima do limite: reduzir o corte de 25 para 12 e anotar. Um save sem decisão finita: o erro é de `reach`; corrigir lá, com um caso pequeno novo no teste `time`.

## 9. Entrega
Commit: `feat: the brain decides, read only`.
