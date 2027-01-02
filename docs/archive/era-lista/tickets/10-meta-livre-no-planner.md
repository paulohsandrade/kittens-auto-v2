# Ticket 10: Meta livre no planner

| | |
|---|---|
| Situação | Depois da REVISÃO 1 |
| Fase / tamanho | A / um chat |
| Depende de | 4 (`goalNow`, `resetAt`), 9 |
| Libera | 11, 13, 15, 24 |
| Rota | sonnet + `quick` |

Linhas conferidas no commit `37267ad`. `S:` = `kittens-auto.js`; `PL:` = `tools/model/planner.js`.

## 1. História
Como dono, quero que o planner continue planejando depois dos 130 gatinhos. Hoje, ao chegar a 130, ele acha que o jogo acabou.

## 2. Situação hoje
- `evaluation()` (PL:150-163) tem `130` em três lugares: a meta de `avancar`, a penalidade e o divisor. Com 130 ou mais, todo plano custa ~0 e nenhum é melhor que outro.
- `M.avancar` já aceita `{ gatinhos: N }` (`tools/model/model.js:1158`). O modelo não precisa mudar.
- `HORIZON = 600` anos (PL:8). A partida 2 leva 636 até 170.
- O script pede o plano em `request()` (S:~2885) e a previsão em `send({type:'evaluate'})`. Nenhum manda a meta.
- `late()` (S:620, usada em :203, 630-648, 711) e `late` no modelo (:1061) significam "a partir de 130 cuidar da energia". **Não é meta.** É uma regra de segurança calibrada junto com o portão.

## 3. Regras
1. A meta é parâmetro (`goal`) com padrão 130: quem não mandar nada recebe o resultado de hoje, igual.
2. O script manda `goalNow()` (passo 4): 130, 170, 220 ou 320.
3. Meta já atingida: não replanejar; o painel diz `goal reached`.
4. `late` fica em 130. Só ganha um comentário explicando.

**Fora do escopo:** worship e TT na conta (11); ligar `fullPlan` (15); mudar os `k >= 130` de `reset.js:92,100` (regra de folga do TT; o 11 decide).

## 4. Implementação, em ordem
1. **PL `evaluation(snap, plan, window, fullPlan, goal = 130)`:**
   ```js
   const res = M.avancar(sim, rest, opts, { gatinhos: goal });
   ...
   return { cost: HORIZON * YEAR * (1 + Math.max(0, goal - sim.k) / goal) - sim.mk, reached: false, k: sim.k };
   ```
2. **PL `job({... , goal = 130 })`**: repassar nas duas chamadas de `evaluation`. **`score(snap, plan, window, fullPlan, goal)`**: idem.
3. **Horizonte:** 600 anos para `goal <= 130` e 1000 acima (`const horizonOf = goal => goal > 130 ? 1000 : 600`). Usar nos dois pontos de `evaluation`. O tempo por avaliação cresce; medir no teste.
4. **Worker** (fim de `planner.js`, mensagens `plan` e `evaluate`; no script gerado, S:2581-2582): repassar `m.goal`.
5. **Regenerar:** `node tools/embed_model.js`. Nunca editar o bloco à mão.
6. **S `request()` e o pedido de `evaluate`**: incluir `goal: goalNow()`. **S `syncLink()`**: `K.score(..., m.window, undefined, m.goal)`.
7. **S `watch()`/`request()`**: se `vil.getKittens() >= goalNow()`, não pedir plano.
8. **Mudou a meta** (novo reset ou o dono trocou `resetAt`): `classify` já tem a causa `goal` ("the goal changed", PL:~230). Mandar `goal: true` no contexto quando `goalNow()` for diferente de `pl.goal`; guardar `pl.goal`.
9. Versão menor.

## 5. Testes
Criar `tools/model/goaltest.js` + `tools/harness/goaltest.py` (molde: `plannerevents.js/.py`).

| Caso | Como | Esperado |
|---|---|---|
| `same130` | `score` com e sem `goal: 130` em 6 saves do corpus | números iguais, bit a bit |
| `old` | save `k130/s301.sav`, `goal` 130 | custo ~0 (o defeito, documentado) |
| `to170` | mesmo save, `goal` 170, biblioteca com `docs/plans/camp/g2.plan` | plano não vazio; custo > 0 |
| `order` | dois planos: `g2.plan` e ele sem as casas | o completo custa menos |
| `job170` | `job` com `limitMs: 10000`, `goal` 170 | custo final ≤ inicial; plano não vazio |
| `reached` | save com k ≥ meta | nenhum pedido |

```
bash tools/runner/run.sh t10_goal "python tools/harness/goaltest.py" --desc "planner com meta 170"
bash tools/runner/run.sh t10_time "python tools/harness/plannertime.py" --desc "tempo do 1o plano"
bash tools/runner/run.sh t10_same "python tools/harness/same_game.py --seeds 3 --stop-when k130" 0 --desc "partida 1 igual"
bash tools/runner/run.sh t10_gate "python tools/harness/gate.py" 0 --desc "portao"
bash tools/runner/wait.sh t10_goal t10_time t10_same t10_gate --max 170 --lines 12
```
Também `python tools/harness/plannerevents.py` pelo runner.

## 6. Critérios de aceite
- [ ] Os seis casos passam; `plannerevents` passa.
- [ ] `plannertime`: p95 do primeiro plano ≤ 500 ms com a meta padrão.
- [ ] `same_game` 3/3, `gate` PASS.
- [ ] Nenhum `130` literal em `evaluation`, `job` ou `score`, fora do valor padrão.

## 7. Armadilhas
- No `corerun` o replanejamento está desligado (`plannerOn`, S:2793). `same_game` igual **não** prova o planner; quem prova é `goaltest`.
- Um save com 130 da partida 1 tem 0 paragon: 170 pode não ser alcançável em 1000 anos. O teste `to170` pede plano proposto e custo ordenado, não meta atingida.
- Biblioteca só com `PLAN` (S:2838, 2851) não tem casas acima de 137. O planner pode acrescentar poucas por mutação. O plano de 170 de verdade vem do 13; aqui, se quiser prova completa, passe `g2.plan` na biblioteca do teste.

## 8. Se falhar
- `same130` diferente: algum padrão ficou de fora. Comparar chamada por chamada.
- Avaliação lenta demais: voltar o horizonte a 600 e anotar para o 13.

## 9. Não verificado
- Quanto tempo leva uma avaliação de 1000 anos no navegador.

## 10. Entrega
Commit: `feat: planner accepts any kitten goal`. Matriz: "Decidir depois de 130 gatinhos" = SIM no planner.
