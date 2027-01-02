# Ticket 11: Worship e TT na nota

| | |
|---|---|
| Situação | Depois do 10 |
| Fase / tamanho | A / um chat |
| Depende de | 3 (`closing`), 10 (`goal`) |
| Libera | 12, 13, 17, 18, 21 a 25 |
| Rota | sonnet + `quick` |

## 1. História
Como dono, quero que o planner procure o caminho mais rápido até X gatinhos **e** valorize worship que vire TT no fim. Aceito até 10% de tempo a mais por 1 TT. Não é regra fixa.

## 2. A nota
Uma função só, usada por todos (planner, placar, buscador, arena). Menor é melhor.

```
nota = anos ÷ 1,10 ^ (progresso ganho)
progresso = TT + (epiphany ÷ preço do próximo TT, no máximo 0,99)
progresso ganho = progresso depois do fecho − progresso no início da partida
```

O ponto de virada é exato. Plano A: 600 anos, sem TT, nota 600. Plano B, com 1 TT:

| Anos de B | Nota de B | Escolha |
|---|---|---|
| 650 | 590,9 | B |
| 660 | 600,0 | empate |
| 670 | 609,1 | A |

Progresso parcial conta: epiphany fica guardada no reset, então meio caminho até o próximo TT vale ~4,9%. Sem Apocrypha, o worship se perde no reset e vale zero; com ela, até o próprio reset o converte em epiphany (mas não em TT). Quem decide é o `closing()` do ticket 3.

Portas vêm antes da nota: 0 mortes, mínimo de gatinhos, Metaphysics da partida. Plano que não passa na porta nunca vence por worship.

## 3. Fato que pesa na partida 1
Nos saves de 130 há 48 a 84 mil de worship, mas falta Apocrypha (100 mil de worship) e Transcendence (125 mil; 7.500 de fé e de ouro). Logo a partida 1 não faz TT hoje e a nota dela é só anos. O buscador (13) dirá se pagar esses upgrades na partida 2 compensa.

**Fora do escopo:** mudar regras de Adore durante a partida; padres e festival (17, 18).

## 4. Implementação, em ordem
1. **`tools/model/model.js`**, junto de `religion` (:672-682), exportado:
   ```js
   const TT_WORTH = 1.10;   // owner, 2026-12-31: up to 10% more years for 1 TT
   const ttProgress = (tt, epiphany) => tt + Math.min(.99, Math.max(0, epiphany) / religion.transcendPrice(tt));
   // end: what closing() returns for the final state; start: {tt, epiphany} at the beginning of the game
   const runScore = (years, end, start) => years / Math.pow(TT_WORTH, ttProgress(end.tt, end.epiphany) - ttProgress(start.tt, start.epiphany));
   ```
2. **Ajudante para o simulador:** `endOf(sim)` monta a entrada de `closing()` com o estado do `sim` (Adore só com Apocrypha, Transcend só com Transcendence) e devolve `{tt, epiphany}`. **Só leitura:** não chama `s.adore()`.
3. **`planner.js` `evaluation()`**: guardar `start = {tt, epiphany}` ao criar o `sim`. No retorno com meta atingida, `cost: M.runScore(sim.t - t0, endOf(sim), start)`. No retorno sem meta, nada muda: quem não chega não ganha desconto.
4. **Início da partida x agora.** No meio da partida, o planner só vê anos restantes. O desconto de 10% deve valer sobre a partida inteira. Passar `elapsed` (ticks desde o começo da partida; em `now()` o ano do jogo) e usar: `cost = runScore(elapsed + restante) − elapsed`. Sem `elapsed`, 0. O script manda `elapsed: now()`.
5. `better()` (PL) compara ganhos contra o que resta; continua válido. O custo pode ficar negativo perto do fim: conferir `better(gain, remaining)` com `remaining` ≤ 0 e usar `Math.max(YEAR, remaining)`.
6. **Regenerar** com `node tools/embed_model.js`; versão menor.
7. **`resets`/`ttNeed` em `campaign.js` não mudam aqui**; é o passo 12.

## 5. Testes
Criar `tools/model/scoretest.js` + `tools/harness/scoretest.py`.

| Caso | Esperado |
|---|---|
| `flip650`, `flip660`, `flip670` | escolhas da tabela da seção 2 (660: diferença < 1e-9) |
| `partial` | meio caminho: nota = anos ÷ 1,10^0,5 |
| `noApo` | 80 mil de worship sem Apocrypha: progresso 0 |
| `apo` | mesmo worship com Apocrypha e Transcendence no TT 0: progresso ≥ 1 |
| `gate` | plano que não chega, com muito worship, perde de um que chega |
| `readOnly` | `endOf` não muda nenhum campo do `sim` (comparar cópia) |
| `plans` | dois planos sobre um save com Apocrypha, um com templos antes: a escolha muda quando o tempo extra passa de 10% |

O caso `plans` pode usar `sim` sintético; o importante é passar por `evaluation`, não só por `runScore`.

```
bash tools/runner/run.sh t11_score "python tools/harness/scoretest.py" --desc "nota com TT"
bash tools/runner/run.sh t11_goal "python tools/harness/goaltest.py" --desc "meta livre segue ok"
bash tools/runner/run.sh t11_time "python tools/harness/plannertime.py" --desc "tempo do 1o plano"
bash tools/runner/run.sh t11_gate "python tools/harness/gate.py" 0 --desc "portao"
bash tools/runner/wait.sh t11_score t11_goal t11_time t11_gate --max 170 --lines 12
```

## 6. Critérios de aceite
- [ ] Todos os casos passam.
- [ ] `TT_WORTH` existe num lugar só (`grep` por `1.1` e `.10` nos arquivos tocados).
- [ ] `gate` PASS; `plannertime` p95 ≤ 500 ms.
- [ ] `docs/PLAN.md`: a meta traz a fórmula em uma linha.

## 7. Armadilhas
- `religion.transcendPrice(tt)` é o custo do próximo nível em epiphany, não em worship.
- `tapHook` faz Adore durante a partida no modelo; a epiphany já ganha entra no `sim`. Não somar de novo.
- Em Adore repetido o multiplicador muda com o TT: use `closing()`, não uma conta própria.
- O goaltest `same130` compara com e sem `goal`; após este passo os dois mudam juntos. Se comparava com número gravado, atualizar e dizer por quê.

## 8. Se falhar
- `apo` com progresso 0: ver se `closing` recebeu fé suficiente e as chaves de Adore/Transcend ligadas.
- Planner escolhe planos piores em gatinhos: conferir a porta antes da nota.

## 9. Não verificado
- Se o `sim` guarda Apocrypha/Transcendence com o mesmo nome em todos os caminhos (`r:apocripha`, com essa grafia, e `r:transcendence`).

## 10. Entrega
Commit: `feat: score counts TT gained at the reset`. Matriz: "Dar valor a worship e TT" = SIM no modelo e no planner. DECISIONS: a regra dos 10% (dono, 2026-12-31), se ainda não estiver lá.
