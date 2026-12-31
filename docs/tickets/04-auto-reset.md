# Ticket 04: Auto-reset com chave

| | |
|---|---|
| Situação | Pronto para começar depois do 3 |
| Fase / tamanho | A / um chat |
| Depende de | 1 (`resetGame`), 2 (`jornada.py`), 3 (`closeRun`) |
| Libera | 9 (Jornada sem ajuda), 8 (queima antes do reset) |
| Rota | sonnet + `quick` |

Linhas conferidas no commit `37267ad`. `S:` = `kittens-auto.js`; `J:` = `../nuclear-unicorn/kittensgame`. Linha mudou: procurar pelo nome.

## 1. História
Como dono, quero uma chave para o script resetar sozinho ao chegar na meta. Ela nasce desligada; nas simulações fica ligada.

## 2. Situação hoje
- A chave `reset` aparece no painel como "(not automated yet)" e não faz nada (S:29-32; falta o 4º valor `true`).
- O "Reset advice" só aconselha (S:2925-3030) e continua assim.
- Na Jornada quem reseta é o `corerun.js`, por fora (passo 1).
- Reset do jogo: `reset()` (J:game.js:5391) abre uma confirmação; o "sim" chama `challenges.onRunReset()`, limpa desafios pendentes e chama `resetAutomatic()` (:5429), que **agenda** `_resetInternal()` e recarrega a página.

## 3. Regras
| Partida | Meta padrão de gatinhos |
|---|---|
| 1 | 130 |
| 2 | 170 |
| 3 | 220 |
| 4 em diante | 320 (o passo 31 revê da 6ª em diante) |

- Partida = `game.stats.getStat('totalResets').val + 1`.
- As metas são editáveis no painel.
- Reseta quando `vil.getKittens() >= meta` e a contagem de 60 segundos terminou.
- Se sobrar Metaphysics que dá para comprar **agora** (`perkNow()`, passo 7), espera por ela até 5 anos do jogo. `perkNow` ainda não existe: deixar o gancho pronto (seção 4).
- Ordem no fim: Metaphysics → queima (passo 8) → `closeRun(true)` → reset.
- Nunca reseta com: chave desligada, "Observe only", versão do jogo diferente, outro script ativo, desafio ativo, ou backup que falhou.

**Fora do escopo:** escolher o melhor momento além da meta (11 a 13), queimar paragon (8), Metaphysics (7).

## 4. Desenho
```js
const RESET_AT = [130, 170, 220, 320];          // kittens to reset at, by game number
const runNo = () => game.stats.getStat('totalResets').val + 1;
const goalNow = () => settings.resetAt[Math.min(runNo(), 4) - 1];
function endHold() { return ''; }               // why the end waits ('' = nothing); steps 7 and 8 fill it
function autoReset() { ... }                    // once per cycle, returns true when it reset
```
`autoReset()`:
1. `state.resetHint = ''`. Se `vil.getKittens() < goalNow()`: `mem.resetFrom = 0`, sai.
2. Chave desligada ou observar: `resetHint = 'Goal reached (130 kittens). Auto reset is off.'`; sai.
3. `guard.canReset()` falso: diz o motivo em `resetHint`; sai.
4. Começa a contagem: `mem.resetFrom = mem.resetFrom || now()`. Enquanto `now() - mem.resetFrom < 300` (ticks = 60 s): `resetHint = 'Resetting in N s. Untick "Auto: Reset" to stop.'`; sai.
5. `endHold()` com texto e menos de 5 anos (20.000 ticks) de espera: mostra o texto; sai.
6. `backup('reset')`; falhou, sai.
7. `closeRun(true)`; `log('reset ' + gatinhos)`; `mem.resetting = true`; `requestReset()`; devolve `true`.

`requestReset()` chama `game.reset()` trocando `game.ui.confirm` por uma função que diz sim, com `finally` devolvendo a original: igual a `transcend()` (S:426). Assim roda tudo o que o botão do jogo roda.

`mem.resetting` faz o `cycle()` sair na primeira linha até a página recarregar: nada pode ser comprado entre o fecho e o reset.

## 5. Implementação, em ordem
1. **Chave.** S:31: `['reset', 'Reset', false, true]`. Marca antiga não vale, porque ela não fazia nada (após S:43):
   ```js
   if (!stored.autoReset) settings.toggles.reset = false;
   settings.autoReset = 1;
   ```
   `settings.resetAt`: padrão `RESET_AT.slice()`; ao ler, aceitar só 4 números inteiros entre 70 e 1000, senão o padrão.
2. **Guarda** (S:749-764), sem backup dentro, porque é consultada todo ciclo:
   ```js
   canReset: () => !settings.observeOnly && !!settings.toggles.reset && !gameChanged() && !otherScript()
     && !game.challenges.challenges.some(c => c.active),
   ```
3. **Funções** da seção 4 depois de `closeRun`.
4. **`cycle()`** (S:3533): logo após `bind()`, `if (mem.resetting) return;`. Depois do bloco `if (!mem.anchored)` e de `mem.t += STEP`, antes de `watch`/`follow()`: `if (autoReset()) return;`. No ramo `observeOnly`, chamar `autoReset()` só pelo aviso (o item 2 da seção 4 já impede a ação).
5. **Limpeza da partida nova.** `reset()` (S:59-63) zera `mem.resetFrom` e `mem.resetting`. Após recarregar, `kgAuto.progress` é da partida velha; confirmar que a correção de `shed` do passo 2 está presente.
6. **Painel.** Ao lado de "TT target", quatro campos numéricos "Reset at (kittens), games 1 / 2 / 3 / 4+". Linha de `state.resetHint` junto de `hint`. O rótulo do conselho vira `Reset advice` (sem "never resets").
7. **`api`** (S:3680): `autoReset`, `goalNow`.
8. **`corerun.js`.** Opção `--script-reset`: exige `--reset-out`. Antes do laço: `game.resetAutomatic = () => { asked = true; };` (no Node não há página para recarregar). No laço, depois de `ka.cycle()`: `if (asked) break;`. Com a opção, `resetGame` **não** chama `closeRun` (o script já fez) e a saída traz `reset.by: 'script'`; sem ela, `'corerun'`. Se o laço acabar sem pedido: `reset.done = false`, `why: 'script did not ask'`.
9. **`jornada.py`.** Opção `--by-script` (padrão **ligado** a partir daqui): passa `--script-reset`, não passa `--stop-kittens`, e põe nas settings `toggles.reset: true`, `autoReset: 1` e `resetAt` com `--targets`. Coluna nova `quem`. `--by-corerun` mantém o modo antigo.
10. Versão menor (S:8 e cabeçalho).

## 6. Testes
Criar `tools/model/autoresettest.js` e `tools/harness/autoresettest.py`, no molde de `taptest`. Save `k130/s301.sav` (130 gatinhos, `totalResets` 0). `game.resetAutomatic` trocada por contador.

| Caso | Muda | Esperado |
|---|---|---|
| `off` | padrão | 0 pedidos em 200 ciclos; aviso "Auto reset is off" |
| `oldTick` | `toggles.reset: true` sem `autoReset` | 0 pedidos |
| `on` | ligada | 1 pedido, só após 300 ticks; backup `reset`; nenhuma compra depois do pedido |
| `cancel` | desliga aos 150 ticks | 0 pedidos |
| `goal` | `resetAt[0] = 140` | 0 pedidos |
| `run2` | `totalResets` = 1 | meta 170; 0 pedidos |
| `observe` | observar | 0 pedidos |
| `challenge` | um desafio ativo | 0 pedidos |
| `noBackup` | `localStorage.setItem` lança erro na chave de backup | 0 pedidos |
| `closing` | save com Apocrypha, Transcendence e worship (como no ticket 3) | TT sobe antes do pedido |

Comandos (pelo `quick`):
```
node tools/core/corerun.js --ticks 8000 --seed 1 --fast-core
bash tools/runner/run.sh t04_auto "python tools/harness/autoresettest.py" --desc "auto-reset: casos"
bash tools/runner/run.sh t04_same "python tools/harness/same_game.py --seeds 5 --stop-when k130" 0 --desc "chave desligada = jogo igual"
bash tools/runner/run.sh t04_jornada "python tools/harness/jornada.py --runs 2 --targets 130,130 --seeds 2 --out t04" 0 --desc "o script reseta sozinho"
bash tools/runner/run.sh t04_gate "python tools/harness/gate.py" 0 --desc "portao"
bash tools/runner/wait.sh t04_same t04_jornada t04_gate --max 170 --lines 12
```
A meta 130 na segunda partida é só para o teste acabar; 170 é do passo 9.

## 7. Critérios de aceite
- [ ] `autoresettest` 10 de 10.
- [ ] `same_game` 5/5 iguais (chave desligada não muda nada).
- [ ] `t04_jornada`: `quem` = script nas duas partidas, 0 mortes, paragon da partida 2 igual ao ganho previsto na 1.
- [ ] `gate` PASS.
- [ ] No script novo, a chave vem desligada mesmo para quem já tinha marcado.

## 8. Armadilhas
- O save do dono já passou de 130. Se ele ligar a chave, o reset sai em 60 segundos. É o pedido, mas o aviso precisa estar visível: conferir no painel.
- `closeRun(true)` sem reset depois derruba o bônus solar. Por isso todas as checagens vêm antes dele.
- Não chamar `_resetInternal()` direto no userscript: pula `onRunReset` e não recarrega a página.
- `backup()` guarda 2 cópias: `closeRun` faz a dele e `autoReset` a dela. As duas são do mesmo instante; aceito.

## 9. Se falhar
- Pedido nunca chega no corerun: conferir se `game.reset()` dá erro no Node (`village.loadoutController`). Nesse caso, em `l2.js`, completar o objeto falso; não pular o `game.reset()` no script.
- `same_game` diferente: `autoReset()` está agindo ou consumindo sorteio com a chave desligada.
- Duas tentativas: parar e anotar no HANDOVER.

## 10. Não verificado
- `game.reset()` completo dentro do Node (só testei `_resetInternal`).
- Recarga da página real pelo script: será vista no passo 32, no jogo do dono.

## 11. Entrega
Commit: `feat: auto reset toggle (off by default)`. Matriz: linha "Auto-reset" = SIM no script, com o job. Avisar o dono, em uma linha, que a chave existe e nasce desligada.
