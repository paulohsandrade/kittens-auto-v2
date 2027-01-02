# Ticket 08: Tempo até um objetivo

| | |
|---|---|
| Situação | A fazer |
| Tamanho | 1 sessão: código, `brain.js` (~220 linhas) e `test.js` |
| Depende de | 06 |
| Libera | 09 |
| Rota | sonnet + `quick`; revisão do `planner` |

Ler antes: `docs/tickets/CONTRATOS.md` (seção "Cérebro").

## 1. História
Como dono, quero que o script calcule em quantos anos chega a qualquer objetivo, passando por tudo o que falta abrir, sem travar em círculo.

## 2. Situação hoje
O script antigo segura recursos para o primeiro item da lista. No `g00_y100` ele guardava andaime para um depósito que pedia titânio, e o andaime era do navio que traz titânio.

## 3. Regras
**`timeTo`: juntar uma cesta de recursos.**
1. Descontar o estoque (menos `keep`).
2. Abrir receitas: o que falta de um recurso com ação em `makes` (ofício, troca, caça) vira a falta dos ingredientes. Estoque usado uma vez só. Se houver mais de uma receita, ou receita e produção direta, usar a de menor tempo.
3. Repartir gatinhos: o menor tempo `t` (em ticks) em que
   `soma de max(0, falta_r / t - base_r) / perWorker_r <= free`.
   Achar `t` por bisseção (40 passos). Recurso sem emprego exige `falta_r / t <= base_r`.
4. `alloc` = trabalhadores de cada emprego nesse `t`; `limit` = recurso que, com 10% a menos de falta, mais encurta `t`.
5. Recurso sem produção, emprego nem receita: `years = Infinity`.

**`reach`: cadeia até o objetivo.** Ponto fixo, do possível para a frente:
1. Todo item começa em `Infinity`; item aberto, com preço que cabe no teto e fonte para tudo: `timeTo`.
2. Item fechado: cumprir **todos** os `needs` (em `any`, o de menor tempo; `res` e `cap` como cesta e teto) + o próprio `timeTo`. Com `null`, fica infinito até abrir (políticas: 21).
3. Preço acima do teto: repetir a ação que mais barato sobe aquele teto até caber; somar o tempo dela.
4. Recurso sem fonte: menor tempo entre as ações que criam uma fonte (`makes`, efeito ou `gives`, este com o `perWorker` dele).
5. Repetir até nada mudar mais de 1%, no máximo 30 voltas. Como começa do infinito e só diminui, um círculo sem saída fica no infinito, e não trava.
6. Objetivo `{effect, value}` (por exemplo `maxKittens`): juntar unidades, sempre a de menor tempo por ponto do efeito, com cada preço crescendo pelo seu `grow`. `st` entra como qualquer ação.
`path` = a ordem usada; `path[0]` já é possível hoje.

**Fora do escopo:** escolher a compra (09); comida (entra por `keep` e `free`); ganho de produção no meio do caminho.

## 4. Implementação, em ordem
1. `timeTo`. 2. Teste `time`. 3. `reach`. 4. Teste `reach`.
Nada de cache entre chamadas; dentro de um `reach`, guardar `timeTo` por ação.

## 5. Testes
`python tools/harness/brain.py time`, com mundos pequenos escritos no teste (nomes inventados: `aa`, `bb`):
| Caso | Esperado |
|---|---|
| um recurso, sem gatinhos | falta ÷ produção |
| dois recursos, 10 gatinhos | conferido à mão no teste |
| dois ofícios que usam o mesmo insumo | insumo contado uma vez |
| círculo A pede B, B pede A | infinito, sem laço |
| teto baixo | soma do que sobe o teto |
| item com dois `needs` | espera os dois, não o mais rápido |
| recurso cujo emprego está fechado | finito: passa pela ação com `gives` |
| dois preços com `grow` diferente | cada um cresce pelo seu |

`python tools/harness/brain.py reach`, nos 13 saves, objetivo = `maxKittens` da run:
| Caso | Esperado |
|---|---|
| todos os saves | tempo finito e `path` não vazio |
| `g00_y100` | o navio ou a troca que traz titânio está no `path` antes do que pede titânio |
| velocidade | `reach` até 10 ms em média |

## 6. Critérios de aceite
- [ ] Os dois testes passam.
- [ ] Nenhuma linha trata navio, titânio ou círculo de forma especial.
- [ ] Critério de revisão do README.

## 7. Armadilhas
- Troca e caça pedem catpower, que é produzido por emprego: entram na mesma repartição, sem conta à parte.
- Estação: usar `base` média do ano para recurso com clima, não a do dia.
- `free` já sem os fazendeiros mínimos.
- Herdado do 06: um `ex` abre no W2 toda raça elegível; o jogo revela uma por viagem; contar uma viagem por raça.

## 8. Se não couber
Versão mínima: `limit` = recurso de maior `falta/produção`, sem o teste dos 10%. O resto é indispensável ao 09.

## 9. Entrega
Commit: `feat: time to any goal through the dependency chain`.
