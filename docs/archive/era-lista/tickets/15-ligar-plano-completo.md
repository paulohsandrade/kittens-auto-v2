# Ticket 15: Ligar o plano completo

| | |
|---|---|
| Situação | Depois do 14 |
| Fase / tamanho | A / um chat |
| Depende de | 10, 11, 14 |
| Libera | 21, 24, 27 |
| Rota | sonnet + `quick` |

Linhas conferidas no commit `37267ad`. `S:` = `kittens-auto.js`; `PL:` = `tools/model/planner.js`.

## 1. História
Como dono, quero que o planner do jogo use tudo o que já foi construído: embaixadas, embaixadores, exploradores, trocas e as regras completas do jogo. Está pronto no modelo e no script, mas uma chave (`fullPlan`) está desligada.

## 2. Situação hoje
- **Planner:** `fullPlan = false` por padrão em `job` (PL:168). Desligado, o modelo usa regras antigas (`relGame: false`, PL:58-60).
- **Worker:** já repassa `m.fullPlan` (S:2581-2582). Mas `request()` e `evaluate` **não mandam** o campo, e `syncLink` também não.
- **Executor:** já sabe comprar `em:`, `tr:`, `am:`, `ex:` (S:232-255) e conhece os preços (S:167-172).
- **Trocas automáticas** (`otherTrades`, S:3221) só com `settings.params.races`. Medidas: `full` piorou 15,8 anos em 24 sementes.
- Não há chave no painel para comércio (`TOGGLES`, S:29).

## 3. Regras
1. `fullPlan` ligado por padrão no script e no `job`.
2. Chave nova no painel, `trade` ("Trades and explorers of the plan"), **desligada** no início. Desligada: o planner não propõe `tr:` nem `ex:`, e o executor pula os que existirem no plano.
3. Embaixadas (`em:`) e embaixadores (`am:`) seguem o plano sem chave.
4. **Regra 6:** a mudança não pode piorar a partida 1 em mais de 3% (mediana, 6 sementes) nem causar morte.
5. `otherTrades` fica como está (desligado). Exploradores para achar zebras (S:3375-3382) continuam.

**Fora do escopo:** decidir se troca vale a pena no longo prazo (arena, 21 a 25); mexer nas trocas com zebras.

## 4. Implementação, em ordem
1. **PL `job`:** `fullPlan = true` e parâmetro novo `trades = false`. Com `trades` falso, tirar `tr:` e `ex:` das listas de `embassies()` e `items()`. Repassar no worker.
2. **`embassytest.js`, `stall.js`, `plannerevents.js`, `modelspeed.js`**: quem dependia do padrão desligado passa `fullPlan: false` explícito. Achar: `grep -rn "\.job(\|\.score(" tools --include=*.js`.
3. **S `request()` e `evaluate`:** mandar `fullPlan: true, trades: !!allow.trade`. Conferir o nome da estrutura das chaves (`TOGGLES` e onde `adore` é lido). `syncLink`: mesmos campos, também em `K.score`.
4. **S `TOGGLES`:** `['trade', 'Trades and explorers of the plan']`.
5. **S, executor:** `tr`/`ex` com a chave desligada contam como bloqueados: em `blocked(x)` (S:2801) acrescentar `|| (['tr','ex'].includes(x.k) && !tradeOn())`. Assim somem ao adotar e não prendem a janela.
6. **`plannerbrowser.py`:** a opção `--full-plan` troca um texto que deixou de existir (`FULL_OLD`). Remover a opção.
7. `node tools/embed_model.js`; versão menor.

## 5. Testes

| Caso | Onde | Esperado |
|---|---|---|
| `off` | `embassytest.js` | `trades: false`: plano sem `tr:` nem `ex:`, pode ter `em:` |
| `on` | idem | `trades: true`: o caso griffins/harbor de antes ainda traz `tr:` |
| `blocked` | idem | plano com `tr:sharks` e chave desligada: `adopt` descarta |
| `g00` | `stall.py --saves g00_y100` | chega a 130 |

O planner fica desligado no `corerun`. A prova no motor real usa `plannergame.js SAVE replan ANOS LIMITE_MS`. Medir em 3 saves do corpus contra a versão anterior (5º argumento = caminho do script), pelo runner, com um `plannergame.py` fino.

```
bash tools/runner/run.sh t15_emb "python tools/harness/embassytest.py" --desc "plano completo e chave"
bash tools/runner/run.sh t15_stall "python tools/harness/stall.py --saves g00_y100" 0 --desc "save dos 62"
bash tools/runner/run.sh t15_events "python tools/harness/plannerevents.py" 0 --desc "eventos"
bash tools/runner/run.sh t15_time "python tools/harness/plannertime.py --n 30" 0 --desc "tempo do 1o plano"
bash tools/runner/run.sh t15_same "python tools/harness/same_game.py --seeds 6 --stop-when k130" 0 --desc "partida 1"
bash tools/runner/run.sh t15_gate "python tools/harness/gate.py" 0 --desc "portao"
bash tools/runner/wait.sh t15_emb t15_stall t15_events t15_time t15_same t15_gate --max 170 --lines 12
```

## 6. Critérios de aceite
- [ ] Os quatro casos passam.
- [ ] `g00_y100` chega a 130 no caminho padrão.
- [ ] `plannergame`: nenhum dos 3 saves piora mais de 3%; 0 mortes.
- [ ] p95 do primeiro plano ≤ 500 ms.
- [ ] `same_game` 6/6 e `gate` PASS.
- [ ] Chave de comércio aparece desligada no painel.

## 7. Armadilhas
- `same_game` igual não prova o planner (ele está desligado lá). A regra 6 é medida por `plannergame`.
- O custo de um plano calculado com `fullPlan` ligado e desligado **não é comparável**: são modelos diferentes. Comparar só no motor real.
- As regras completas simulam mais coisas: a busca pode avaliar menos candidatos em 2 minutos.

## 8. Se falhar
- p95 acima de 500 ms: o primeiro plano pode sair com `fullPlan` ligado só na avaliação, sem as listas extras; as inserções começam no segundo estágio.
- Piora acima de 3% em algum save: deixar desligado, guardar os números e levar ao dono.

## 9. Não verificado
- Se `plannergame.js` compara as duas versões com a mesma semente (usa `seed: 5` fixo; parece que sim).

## 10. Entrega
Commit: `feat: full plan on by default, trades behind a toggle`. Matriz: embaixadas, embaixadores, exploradores e trocas atualizados no script e no planner.
