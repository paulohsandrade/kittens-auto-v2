# Ticket 06: Prever o efeito de uma compra sem comprar

| | |
|---|---|
| Situação | A fazer |
| Tamanho | 1 sessão: código, `world.js` (+~150 linhas), `data.js` se preciso, e `test.js` |
| Depende de | 05 |
| Libera | 08 |
| Rota | sonnet + `quick`; revisão do `planner` |

Ler antes: `docs/tickets/CONTRATOS.md` (seção "E se").

## 1. História
Como dono, quero que o script saiba quanto cada compra renderia, usando a conta do próprio jogo e sem alterar nada nele.

## 2. Situação hoje
- `calcResourcePerTick` (`game.js` L3666-3830) só lê: usa `this.getEffect(nome)` e os gerenciadores `this.village`, `this.religion`, `this.prestige`, `this.bld`, `this.resPool`.
- `getEffect` (`game.js` L2696) devolve `this.globalEffectsCached[nome] || 0`.
- Preços: `buildings.js` `getPrices` L2586; tetos: `game.js` L5076 usa `getEffect(res + 'Max')`.

## 3. Regra
Objeto derivado, que lê do jogo real e sobrepõe só o que muda:
```js
const g = Object.create(game);
g.getEffect = n => game.getEffect(n) + (change.effects[n] || 0);
// gerenciadores derivados, para que os métodos deles enxerguem o `g`
for (const m of managers) { g[m] = Object.create(game[m]); g[m].game = g; }
g.resPool.get = n => { const r = game.resPool.get(n), d = change.stock[n]; return d ? Object.assign(Object.create(r), { value: r.value + d }) : r; };
rate = n => g.calcResourcePerTick(n);
```
`managers` é a lista de gerenciadores do jogo, não de itens: `resPool`, `workshop`, `bld`, `calendar`, `village`, `religion`, `prestige`, `challenges`, mais qualquer outro `this.X` que o `quick` achar em L3755-3830 (trecho ainda não conferido). Um método que **escreva** em `this` só escreve no objeto derivado; conferir que ele não escreve em um objeto de dentro (`this.x.y = ...`).

**Fora do escopo:** simular ticks; efeitos que dependem da quantidade do próprio prédio (`magneto.on`, `steamworks.on`, `factory.on`): ficam fora e são listados no teste.

## 4. Implementação, em ordem
1. `whatIf(game, change)` como acima, com `rate`, `cap`, `prices` e `effect`.
2. `needs` no `read` (`CONTRATOS.md`): `opens` é só um **sinal**.
   - Inverter `opens`; prédio espacial: dois itens (planeta e prédio); embaixada: raça e `data.needs`; raça oculta: `ex` mais a condição de `data.explore.races`; item com `evaluateLocks`: acrescentar `null`.
3. `after(W, game, id)`: copia o `W` (raso, só o que muda), desconta o preço, soma `effects`, `have + 1`, cada preço vezes o seu `grow`, e abre os `opens` cujos `needs` já valem todos.
   - `null`: chamar o `evaluateLocks` do jogo com um `game` derivado em que `bld`, `science` e `workshop` respondem `val`/`researched` a partir do W2 (assim vale também em `after` de `after`).
   - `gives`: preenche `job` e `perWorker` do recurso. `swap`: o `b` passa ao estágio novo.
   - Recalcular só os recursos tocados pelos efeitos. Efeito sem nome de recurso (por exemplo um bônus geral): recalcular todos.
   - Nomes de recurso vêm de `W.res`; separar `recurso + sufixo` pelo nome mais longo que casa.
4. Teste de paridade `predict`.

## 5. Testes (`python tools/harness/brain.py predict`)
Para cada um dos 13 saves, **em cópia descartável na memória** (exceção permitida pelo CLAUDE.md, só para paridade): para cada item aberto de tipo b, st, t, u, r, zu, tu:
1. prever produção e teto com `after`;
2. na cópia, dar os recursos, comprar pelo controlador do jogo, atualizar os caches como o jogo faz e ler o real;
3. comparar; recarregar o save antes do próximo item.

| Caso | Esperado |
|---|---|
| produção | erro até 5% em pelo menos 95% dos pares (item, recurso) que mudaram |
| teto | erro até 1% em 95% |
| destravados | o que abriu no `W2` = o que abriu na cópia, sem falta nem sobra (b, st, t, u, p, x, sm, sp, empregos) |
| dois sinais | em cópia: prédio espacial com só um sinal fica fechado; com os dois, abre. Idem política com `evaluateLocks` |
| exceções | lista impressa dos itens com erro maior, com o efeito culpado |
| só leitura | save original idêntico depois de `whatIf` e `after` |

## 6. Critérios de aceite
- [ ] Os testes passam.
- [ ] Lista de exceções em `GAME_KNOWLEDGE.md`, seção "Não modelado", em uma linha por efeito.
- [ ] Critério de revisão do README.

## 7. Armadilhas
- Casa nova aumenta `maxKittens`, não a produção: o ganho vem depois. Tratado no 08.
- Retorno decrescente (`getLimitedDR`): alguns efeitos já chegam reduzidos ao cache. Se um efeito errar por isso, aplicar a mesma função do jogo, nunca um fator escrito à mão.
- Não usar `updateResourceProduction` no objeto derivado: mexe no líder.
- Os efeitos do estágio novo do anfiteatro não trazem o bônus de energia/satélite; tratar no 06.

## 8. Se falhar
Abaixo de 95%: aceitar a partir de 85% se as exceções não forem casas, tetos nem produção básica. Abaixo disso, parar e levar a lista ao `planner`; ele decide no mesmo chat se basta somar o efeito direto.

## 9. Entrega
Commit: `feat: predict what a purchase changes without touching the game`.
