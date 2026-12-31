# Ticket 06: Lua II, Moon Outpost, unobtainium e a ciência Metaphysics

| | |
|---|---|
| Situação | Pronto para começar depois do 5 |
| Fase / tamanho | A / um chat |
| Depende de | 5 (`MOON_GOALS`, `roomFor`, `moonGoal`, `moonroute.py`) |
| Libera | 7 em jogo corrido, 9 |
| Rota | sonnet + `quick` |

Linhas conferidas no commit `37267ad`. `S:` = `kittens-auto.js`; `J:` = `../nuclear-unicorn/kittensgame/js`.

## 1. História
Como dono, quero que o script pesquise a ciência Metaphysics sozinho, porque só com ela o jogo deixa gastar paragon em Metaphysics.

## 2. Fatos do jogo
| Item | Preço | Observação |
|---|---|---|
| `t:nuclearFission` | 150 mil ciência, 100 blueprint | abre Reactor e os **dragões** |
| `b:reactor` | 3.500 titânio, 5.000 plate, 50 concrete, 25 blueprint | +10 energia, +250 de armazém de urânio (J:buildings.js:1590) |
| `sp:moonOutpost` | 55 mil óleo, 500 urânio, 100 mil ciência, 650 starchart, 150 concrete, 750 alloy | gasta 5 de energia e 0,35 urânio por tick; dá 0,007 unobtainium por tick |
| `t:metaphysics` | 5 unobtainium, 55 mil ciência | aberta desde Physics |

- Depois da Moon Mission, a nave leva 30 dias até a Lua; só então o Outpost abre (J:space.js:1092-1107).
- Um Outpost faz 5 unobtainium em ~720 ticks (18% de um ano) e gasta ~250 de urânio nisso.
- Urânio total: 500 + 250. Armazém nos saves de 130: 250. Precisa de 2 reatores para caber 500 (com bônus de paragon pode bastar 1).

**Achado: de onde vem o urânio.** Só há duas fontes: Accelerator, que custa 25 de urânio e a ciência Particle Physics (185 mil), e o comércio com os **dragões** (250 titânio por ~1 de urânio por viagem, com variação). O script hoje **não tem nenhuma**: `otherTrades` (S:~3229) não inclui dragões, só age com `params.races`, e só manda exploradores para as três primeiras raças. Sem este passo o Outpost nunca sai. Usar os dragões para começar.

A conta é grande: ~750 urânio por ~1 cada seriam ~750 trocas e ~190 mil titânio. **Por isso o Accelerator entra**: 25 de urânio dos dragões compram o primeiro; ele rende 0,0025 por tick por unidade (10 por ano, sem bônus de maquinário). Conferir na prática qual fonte domina; ver seção 9.

**Fora do escopo:** comércio geral (15), Moon Base, mais Outposts.

## 3. Regras
- Tudo isto só com a chave Moon ligada e ≥130 gatinhos.
- Comprar **um** Outpost; ligar só quando houver energia (5) e urânio.
- Metaphysics pesquisada → desligar o Outpost se a energia ou o urânio faltarem; não comprar outro.
- Nenhuma compra pode derrubar a energia (regra `energySafe` já existente).

## 4. Desenho
```js
const MOON_GOALS = [ /* até moonMission, do passo 5 */ 't:nuclearFission', 'b:reactor', 'sp:moonOutpost', 't:metaphysics' ];
```
`moonGoal()` trata `sp:moonOutpost` à parte, nesta ordem:

1. Armazém de urânio menor que 550 → `roomFor('uranium')` = reator.
2. Dragões fechados → explorador (1.000 catpower).
3. Falta urânio → liga a troca com dragões (`mem.uranium = true`) e segue o plano normal.
4. Tudo em mãos → o Outpost.

## 5. Implementação, em ordem
1. **Objetivos.** Acrescentar `t:nuclearFission`, `b:reactor` (com `ord: 1`), `sp:moonOutpost`, `t:metaphysics`. Em `ROOM`: `uranium: ['reactor']`.
2. **Dragões: abrir.** Função `openDragons()`, chamada em `follow()` quando o objetivo é o Outpost: se `!dragons.unlocked` e catpower ≥ 1.000, `purchase({ k: 'ex', n: 'um' })`. O jogo escolhe a raça nesta ordem (J:diplomacy.js:~500-520): as três primeiras por sorteio, nagas (cultura ≥ 1.500), zebras (navio), spiders (100 navios e armazém de ciência acima de 125 mil), dragões. Pode vir outra raça antes; insistir. No máximo uma tentativa a cada 10 dias.
3. **Dragões: trocar.** `tradeUranium()`: enquanto `uranium < alvo` (550, limitado ao armazém) e titânio acima da reserva do objetivo, `n = min(catpower / custo, ouro / custo, (titânio − reserva) / 250, 10)`; `game.diplomacy.tradeMultiple(dragons, n)`. Usar `getManpowerCost()` e `getGoldCost()`.
4. **Titânio.** Enquanto falta urânio, somar `250 × trocas que faltam` em `need.titanium`, limitado ao armazém, para as Zebras continuarem.
5. **Accelerator.** Com 25 de urânio e `t:particlePhysics` pronta, comparar: trocas restantes × anos por troca contra o accelerator. **Começar sem accelerator**; só acrescentar `t:particlePhysics` e `b:accelerator 3` se a seção 9 mandar.
6. **Outpost ligado.** Após a compra o jogo liga sozinho? Conferir `getBuilding('moonOutpost').on`; se 0, ligar pelo controlador do prédio (`PlanetBuildingBtnController.on(model, 1)`, no molde de `moonRestart`, S:736).
7. **Energia.** `shedEnergy` desliga prédios em ordem (`SHED`, S:624). O Outpost não pode ser o primeiro a cair antes de Metaphysics: não incluí-lo em `SHED` até a ciência sair.
8. **STOP** do corerun: `moonOutpost`; `metaphysics` se ainda não existir (`g.science.get('metaphysics').researched`).
9. `moonroute.py --goal metaphysics`: acrescentar colunas de urânio obtido, trocas com dragões e titânio gasto nelas.
10. Versão menor.

## 6. Testes
```
node tools/core/corerun.js --ticks 8000 --seed 1 --fast-core
bash tools/runner/run.sh t06_meta "python tools/harness/moonroute.py --goal metaphysics --seeds 3 --years 700" 0 --desc "Metaphysics a partir de 130"
bash tools/runner/run.sh t06_same "python tools/harness/same_game.py --seeds 5 --stop-when k130" 0 --desc "partida 1 igual"
bash tools/runner/run.sh t06_gate "python tools/harness/gate.py" 0 --desc "portao"
bash tools/runner/wait.sh t06_meta t06_same t06_gate --max 170 --lines 14
```
Para desenvolver sem esperar 200 anos por tentativa: salvar um jogo com a missão feita (`corerun --stop-when moonMission --save-out tools/harness/saves/local/moon/s301.sav`, via `moonroute.py --save`) e partir dele.

## 7. Critérios de aceite
- [ ] 3 de 3 sementes com a ciência Metaphysics; 0 mortes; 0 déficit de energia; sem erros.
- [ ] Anos de cada etapa e fonte do urânio anotados no CHANGELOG.
- [ ] Um dos três jogos continua por 50 anos depois, sem mortes, com os gatinhos crescendo ou estáveis.
- [ ] `same_game` 5/5; `gate` PASS.

## 8. Armadilhas
- `getAmtDependsOnStock`: com urânio baixo o Outpost trabalha menos, sem avisar.
- O reator gasta 0,001 urânio por tick e **não liga** sem urânio: não contar os +10 de energia antes de ter estoque.
- Trocar com dragões gasta ouro, disputado com religião e Zebras. Aceito aqui; o ajuste fino é do 16.
- As nagas podem consumir exploradores: 1.000 catpower por tentativa.

## 9. Se falhar
- **Urânio domina o tempo** (mais de metade dos anos entre a missão e o Outpost): ligar o item 5 (Particle Physics e 3 accelerators, energia incluída) e comparar as duas versões nas mesmas 3 sementes. Fica a mais rápida.
- **Dragões não abrem:** imprimir as raças fechadas; se faltam as três primeiras, `otherTrades` não está mandando exploradores (precisa catpower a 95%).
- **Falta óleo para 55 mil:** mais poços por `roomFor`; já coberto.
- Duas tentativas: parar e entregar o save do ponto de trava.

## 10. Não verificado
- Quantidade média por troca com dragões (`value: 1`, chance 95%, volume de comércio e bônus alteram). **Medir primeiro**, com 10 trocas reais no jogo de teste durante a corrida, antes do item 5.
- Se o modelo (`trades`, `tools/model/model.js:1276`) prevê os dragões do mesmo jeito. A rota do `campaign.js` chega a Metaphysics no modelo com 2 reatores.

## 11. Entrega
Commit: `feat: Moon Outpost and Metaphysics tech (Moon toggle)`. Matriz: "Lua" e "Unobtainium" com `t06_meta`. GAME_KNOWLEDGE: uma linha sobre a fonte do urânio.
