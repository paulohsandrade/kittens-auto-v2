# Ticket 11: Caça, trocas e exploradores pela mesma conta

| | |
|---|---|
| Situação | A fazer |
| Tamanho | 1 sessão: código, `kittens-auto.js` (trecho do cérebro) e `world.js`, ~80 linhas |
| Depende de | 10 |
| Libera | 12 |
| Rota | sonnet + `quick`; revisão do `planner` |

## 1. História
Como dono, quero que caçar e trocar sejam decididos pelo mesmo cálculo das compras, sem ouro guardado nem limite fixo.

## 2. Situação hoje
- No código antigo (`kittens-auto.js` L3708-3754): zebras fixas, ano 20, 1000 de catpower, 600 por caça, 95% do teto, ouro reservado. Nada disso entra.
- No cérebro: `acts` já tem `tr:`, `h:` e `ex:` com `prices` e `makes`; `timeTo` devolve `uses` (quantas de cada).
- Chamadas do jogo: `game.diplomacy.tradeMultiple(raça, n)`, com `hasMultipleResources` antes; `village.huntAll()`; exploradores pelo `SendExplorersButtonController` (modelo em L3716-3718).

## 3. Regras
- **Trocar e caçar** para o `target`: executar os `uses` de `tr` e `h` até o que o estoque permite agora.
- **Sobra:** recurso com 95% do teto ou mais, que o `target` não pede, pode virar outra coisa se a receita render algo que esteja no `path`. Vale para qualquer recurso e qualquer receita.
- **Explorar** (`ex`): é uma ação comum, com preço e `opens` = raças fechadas, cada uma com seus `needs` (05 e 06). Enviar só se alguma já cumpre a condição. Ganha nota como as outras.
- **Embaixadas** (`em`): ação comum. Obedecem à chave `settings.params.races`, que fica ligada nos testes do cérebro.
- Média esperada na conta; o azar de uma troca não muda a decisão (a decisão só é refeita pelos eventos de `CONTRATOS.md`).

**Fora do escopo:** gastar catpower com empregos (12); trocas com dragões para urânio além do que a conta já fizer sozinha.

## 4. Implementação, em ordem
1. Conferir em `world.js` que `tr`, `h`, `ex` e `em` estão completos. Falta o efeito de `em`, hoje `{}`: `after` de uma embaixada recalcula o `makes` daquela raça com um nível a mais, pelas funções de chance do jogo.
2. Em `brainCycle()`, depois das compras: `runUses(D)`, uma função única que executa ofício, troca e caça por tipo de ação.
3. `spill(W, D)`: a regra da sobra.
4. Teste `trade` no `test.js`.

## 5. Testes
- `python tools/harness/brain.py trade`: em cópias dos saves com troca aberta, 200 trocas; a média obtida fica a até 15% de `makes`. Confere titânio, especiarias e blueprint. Idem para 200 caças.
- No mesmo teste: `makes` após 1 embaixada, a até 1% do que o `read` dá em cópia com a embaixada comprada.
- Corrida: mesmo comando do 10, com `--years 120 --out t11_on`.
- Revisão do README.

## 6. Critérios de aceite
- [ ] Teste `trade` passa.
- [ ] 120 anos: 0 erros, 0 mortes e ao menos uma raça nova descoberta.
- [ ] `tools/brain/saves/g00_y100.txt` rodado por 60 anos: entra titânio.
- [ ] Nenhum número fixo de ano, ouro ou catpower no trecho novo, fora os preços do jogo.
- [ ] Critério de revisão do README.

## 7. Armadilhas
- `huntAll` gasta todo o catpower. Para gastar menos: `village.huntFraction(divisor)` (`village.js` L1032), que faz `floor(caças possíveis / divisor)`; escolher o menor divisor que não passa de `uses`. O jogo não tem função para um número exato de caças.
- Troca inteira: arredondar para baixo pelo estoque e nunca pedir fração de ouro.
- Gastar na sobra um ingrediente do `target` é erro: conferir contra `D.missing`.

## 8. Se não couber
Versão mínima: sem `spill` e sem embaixadas. Anotar em "Ideias" no BACKLOG; o 14 pode puxar se a medição mostrar recurso parado no teto.

## 9. Entrega
Commit: `feat: brain hunts, trades and explores by the same account`.
