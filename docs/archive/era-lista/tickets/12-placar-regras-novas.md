# Ticket 12: Placar com as regras novas

| | |
|---|---|
| Situação | Depois do 11 |
| Fase / tamanho | A / um chat |
| Depende de | 3 (`closeRun(sim)`), 7 e 8 (agenda e trava da queima), 11 (`runScore`) |
| Libera | 13, 21, 28 a 31 |
| Rota | sonnet + `quick` |

Linhas conferidas no commit `37267ad`. Arquivo: `tools/harness/campaign.js` (`C:`).

## 1. História
Como dono, quero que o placar, que soma os anos de várias partidas no modelo, siga as mesmas regras que o script segue no jogo. Hoje ele joga outra campanha.

## 2. O que está errado hoje

| Onde | Hoje | Certo |
|---|---|---|
| C:54 `ttNeed`, `goal` | após os gatinhos, espera até 500 anos para "TT ≥ resets" | reset assim que gatinhos **e** Metaphysics da partida estiverem prontos |
| `moon && !pushed && sim.k >= target` | rota da Lua só entra ao atingir a meta (Metaphysics no ano 909 da partida 2) | entra cedo |
| `MOON` | traz `t:sattelites` e `u:orbitalGeodesy`, que a rota não exige | sem os dois |
| `play`, fim | compra perks pendentes no fim, mesmo sem ter dado tempo de usar | mantém só para as marcadas `end` |
| queima (partida 4) | queima mesmo com perk pendente | mesma trava do passo 8 |
| fecho | Transcend antes do Adore | `closeRun(sim)` do passo 3 |

Por que a Lua foi empurrada só no fim: no início ela trava o jogo em 77 gatinhos. Falta testar o meio.

**Fora do escopo:** melhorar as ordens (13); tocar em `kittens-auto.js`.

## 3. Regras
A partida N termina quando:
1. gatinhos ≥ meta; **e**
2. todas as perks de `SCHEDULE` com `run <= N` e sem `end` estão compradas; **ou**
3. passaram `--perk-years` (padrão 300) desde a meta: reseta e a linha sai marcada `PERK<`.

Depois: perks `end` que couberem → queima (partida 4, sem pendência) → `closeRun(sim)` → `X.carry`.

A partida 1 não tem perks: termina ao chegar a 130.

## 4. Implementação, em ordem
1. **Foto do antes:** rodar o placar atual (job `t12_old`) e guardar os números.
2. **Remover** `ttNeed`, `--tt-cap`, `--extra`, `sem-TT`, `meta-TT`, `TT<` e a linha "TT>=resets". Opção removida dá erro claro (já acontece: `unknown argument`). Procurar quem passa essas opções: `grep -rn "tt-cap\|--extra" tools docs --include=*.py --include=*.js --include=*.md`; ajustar os scripts, não os documentos do arquivo.
3. **`MOON`**: tirar os dois itens desnecessários.
4. **`--moon-at K`** (padrão a escolher no passo 7): a rota entra quando `sim.k >= Math.min(K, target)`. Tirar `--moon-years` e a espera antiga. Se o plano do arquivo já tem `t:metaphysics`, não empurrar a rota (`q.some(e => e.item === MP && e.n > 0)`).
5. **`goal`** conforme a seção 3. `at` continua sendo o ano em que os gatinhos chegaram; a tabela ganha `fim(ano)`.
6. **Fim da partida** conforme a seção 3. A nota: coluna `nota` = `M.runScore(anos, fim, início)` e soma no `PLACAR`.
7. **Escolher `--moon-at`:** medir 100, 120, 130 e 145 na partida 2 com `docs/plans/camp`. Fica o de menor nota em que ninguém trava. Tabela no CHANGELOG.
8. **`runplan.js`** usa `C.play` com `stopAtTarget`: manter funcionando (`node tools/harness/runplan.js --minutes 0.1` pelo runner, via `runplan.py`). A mudança de fundo é do 13.
9. **Conferir `tools/harness/ttvalue.js`** e `resettest`: têm regra própria de TT; só mexer se quebrarem.
10. **`docs/PLAN.md` e o topo de `campaign.js`**: tirar "TT ≥ resets".

## 5. Testes
```
bash tools/runner/run.sh t12_old "python tools/harness/campaign.py --plans docs/plans/camp --resets 4" --desc "placar antes"
bash tools/runner/run.sh t12_m100 "python tools/harness/campaign.py --plans docs/plans/camp --resets 2 --moon-at 100" 0 --desc "Lua aos 100"
bash tools/runner/run.sh t12_m120 "python tools/harness/campaign.py --plans docs/plans/camp --resets 2 --moon-at 120" 0 --desc "Lua aos 120"
bash tools/runner/run.sh t12_m130 "python tools/harness/campaign.py --plans docs/plans/camp --resets 2 --moon-at 130" 0 --desc "Lua aos 130"
bash tools/runner/run.sh t12_m145 "python tools/harness/campaign.py --plans docs/plans/camp --resets 2 --moon-at 145" 0 --desc "Lua aos 145"
bash tools/runner/run.sh t12_new "python tools/harness/campaign.py --plans docs/plans/camp --resets 4" 0 --desc "placar novo" --base t12_old
bash tools/runner/wait.sh t12_m100 t12_m120 t12_m130 t12_m145 t12_new --max 170 --lines 12
```
Rodar `t12_old` **antes** de editar.

`g2.plan` já traz Metaphysics; para medir `--moon-at` é preciso uma cópia sem os itens da Lua, ou rodar sem `--plans` com `--reset-kittens 130,170`. Verificar qual dos dois chega à meta.

## 6. Critérios de aceite
- [ ] Partida 2: `Metaphysics no ano X` com X menor que o ano do fim, e as três perks compradas antes do fim.
- [ ] `grep -n "ttNeed\|tt-cap\|sem-TT" tools/harness/campaign.js` vazio.
- [ ] `REPETICAO igual`.
- [ ] Partida 1 com os mesmos anos de antes até 130.
- [ ] `runplan` ainda roda.
- [ ] Tabela antes/depois no CHANGELOG, com a nota.

## 7. Armadilhas
- O total de anos vai mudar muito, porque a regra mudou. Não comparar com o placar velho como se fosse ganho; dizer "regra nova".
- `s.gasto` (paragon gasto) entra na conta do ganho e da queima: comprar perk no fim muda os dois.
- `closeRun` muda `s.tt` e `s.epiphany`: chamar antes de `carry`, uma vez só.
- A partida 4 parou em 260 de 320 no modelo. Aqui ela pode falhar: é assunto do 28. O aceite deste passo é a partida 2 (e a 3, se chegar).

## 8. Se falhar
- Travou aos 77 com Lua cedo: o armazém de óleo e as calcinadoras tomam o lugar das casas. Subir `--moon-at`; não mexer no modelo.
- Perks nunca compradas: imprimir `diag()` e ver se falta urânio ou unobtainium.

## 9. Não verificado
- Se tirar Satélites atrasa algo que o modelo aproveitava (produção de star charts). A medida responde.

## 10. Entrega
Commit: `feat: campaign scoreboard follows the new rules`. Matriz: "Comprar Metaphysics" e "Fecho da partida" no modelo = SIM.
