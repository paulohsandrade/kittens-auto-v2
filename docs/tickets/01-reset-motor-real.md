# Ticket 01: Reset de verdade no motor real

| | |
|---|---|
| Situação | Pronto para começar |
| Fase / tamanho | A / um chat |
| Depende de | Nada |
| Libera | Passo 2 (Jornada); indiretamente 3, 4, 8 e 9 |
| Rota | sonnet + `quick` |

Linhas conferidas no commit `37267ad`. `S:` = `kittens-auto.js`; `J:` = `../nuclear-unicorn/kittensgame`. Linha mudou: procurar pelo nome.

## 1. História
Como dono, quero que a simulação saiba terminar uma partida com o reset do próprio jogo e começar a seguinte com o que ele guardou, para medir a sequência de partidas em vez de uma partida solta.

## 2. Situação hoje
- `tools/core/corerun.js` joga uma partida com o motor real do jogo em Node e para numa meta. Não reseta: `--stop-kittens` (:135) só sai do laço.
- As partidas 2, 3 e 4 até hoje existiram só no modelo, ou no navegador com bônus escritos à mão (`planrun.py`).
- O reset do jogo é `game._resetInternal()` (J:game.js:5563-5858): calcula paragon, karma e epifania, grava o save novo em `LCstorage[KEY]` e pausa o jogo. `reset()` (:5391) é a janela de confirmação e `resetAutomatic()` (:5429) só agenda e recarrega a página; em Node não há página.
- **Já provado por mim** num script descartável, com `k130/s301.sav` (ano 374, 130 gatinhos): o save novo tem ano 0, 0 gatinhos, 0 prédios, 0 ciências, paragon 60, `totalResets` 1. Recarregado no `corerun.js`, o script jogou 2 anos normalmente (10 gatinhos, 0 mortes).

## 3. Regras
- Usar o reset do jogo, nunca escrever bônus à mão.
- O reset é ação real pedida pela opção, não sonda. O save de entrada nunca é alterado.
- Paragon esperado: anterior + (gatinhos − 70), se gatinhos > 70.

**Fora do escopo:** encadear partidas (passo 2), Praise/Adore/Transcend antes do reset (3), o script resetar (4), qualquer mudança em `kittens-auto.js`.

## 4. Desenho
Opção nova `--reset-out ARQ` no `corerun.js`. Depois do laço, se a meta foi atingida, o jogo reseta e o save da partida seguinte vai para `ARQ`. A partida seguinte é **outro processo**, com `--load ARQ`.

Por que outro processo: `_resetInternal` deixa `game.isPaused = true` e a memória do processo ainda tem a partida velha. Recarregar no mesmo processo mantém a pausa (vi acontecer): o jogo ficaria parado sem erro.

| Situação no fim do laço | Resultado |
|---|---|
| Meta atingida (`--stop-kittens` ou `--stop-when`) | grava `ARQ`, `reset.done: true` |
| Limite de ticks sem meta | não grava, apaga `ARQ` antigo, `reset.done: false`, `why: 'meta não atingida'` |
| `--reset-out` sem nenhuma meta | erro na largada |
| Morte na partida | reseta igual; quem reprova é o teste |

## 5. Implementação, em ordem
1. **Opção.** Em `parse()` (corerun.js:28-37) acrescentar `'reset-out': ''` ao objeto de padrões. Em `main()`, logo após `parse`: `if (a['reset-out'] && !a['stop-kittens'] && !a['stop-when']) throw new Error('--reset-out needs --stop-kittens or --stop-when')`.
2. **Meta atingida.** `stopped` só vira `true` no `--stop-when`. Criar `let goal = false;` e marcar nos dois `break` do laço (:135-136). Não mudar o significado de `stopped`: `ka.py` e outros o leem.
3. **Ordem no fim.** Manter: `snapshot` → `eval` → `--save-out` → última foto (`snaps`). Só **depois disso** o reset, porque ele altera a memória do jogo.
4. **Função `resetGame(game, file)`**, junto de `snapshot()`:
   ```js
   // the game's own reset; the next game must be loaded by a new process (this one stays paused)
   function resetGame(game, file) {
     delete game.save;            // the no-op of main(): _resetInternal saves first and reads that save back
     const before = { paragon: game.resPool.get('paragon').value, gain: game.getResetPrestige().paragonPoints };
     game.challenges.onRunReset();
     for (const c of game.challenges.challenges) c.pending = false;
     game._resetInternal();
     fs.writeFileSync(file, global.LCstorage[KEY]);
     return before;
   }
   ```
   As duas linhas de `challenges` repetem o que `reset()` faz antes (J:game.js:5410-5416).
5. **Progresso do script.** Gravar também `ARQ.ls` com `kgAuto.progress`, igual ao `--save-out` (:144): o navegador guarda isso entre partidas, e o passo 2 precisa enxergar o mesmo que o jogo real.
6. **Saída.** Acrescentar ao JSON, sempre: `carry: { paragon, burned, karma, tt, epiphany, worship, resets, perks }` lido **antes** do reset (`resPool`, `religion.transcendenceTier`, `faithRatio`, `faith`, `stats.getStat('totalResets').val`, `prestige.perks` com `researched`). Com `--reset-out`, também `reset: { done, why, paragonBefore, paragonGain }`. Só campos novos.
7. **Teste** `tools/harness/resetrun.py` (seção 6), chamando `corerun.js` por `subprocess` como `same_game.py` faz.
8. Comentário de uso no topo de `corerun.js`: uma linha para a opção.

## 6. Testes
`resetrun.py`, saves de `tools/harness/saves/local/k130/s301.sav` a `s305.sav` (todos com 130 gatinhos), saídas em pasta temporária. Cada caso: processo A `--load SAVE --ticks 200 --stop-kittens 130 --fast-core --reset-out ARQ`; processo B `--load ARQ --ticks 40000 --fast-core`.

| Caso | Esperado |
|---|---|
| `s301` … `s305`, A | `reset.done`; `paragonGain` = gatinhos − 70 |
| os mesmos, B com `--ticks 20` | ano 0, `carry.paragon` = anterior + ganho, `resets` 1, sem perks |
| os mesmos, B com 40000 ticks (10 anos) | gatinhos > 0, prédios > 0, 0 mortes, `errors` vazio |
| repetição de `s301` A + B | mesmo resultado, exceto `timing` |
| meta impossível (`--stop-kittens 500 --ticks 200`) | `done: false`, arquivo não existe |
| `--reset-out` sem meta | sai com erro e a mensagem do item 1 |
| entrada intocada | bytes de `s301.sav` iguais antes e depois |

Saída: uma linha por caso e no fim `resetrun: PASS` ou `FAIL [casos]`, código 0 ou 1.

Comandos (delegar ao `quick`):
```
node tools/core/corerun.js --ticks 8000 --seed 1 --fast-core
bash tools/runner/run.sh t01_reset "python tools/harness/resetrun.py" --desc "reset real: 5 saves de 130 e a partida seguinte"
bash tools/runner/run.sh t01_same "python tools/harness/same_game.py --seeds 2 --stop-when k130" --desc "corerun sem a opcao: nada muda"
bash tools/runner/wait.sh t01_reset t01_same --max 170 --lines 12
```
`same_game.py` compara scripts, não o corerun; serve para provar que o corerun ainda roda partidas inteiras.

## 7. Critérios de aceite
- [ ] `resetrun: PASS` nos 7 grupos de casos.
- [ ] Partida seguinte começa com paragon = gatinhos − 70 e joga 10 anos sem morte.
- [ ] Sem `--reset-out`, o JSON só ganhou o campo `carry`; teste rápido com os mesmos números de antes.
- [ ] `kittens-auto.js` sem mudança (`git diff --stat`).

## 8. Armadilhas
- **`game.save` é uma função vazia no corerun** (:86). Sem o `delete game.save`, o reset lê um save velho ou inexistente e a partida seguinte perde dados.
- Não chamar `game.save()` depois do reset: gravaria a partida velha por cima da nova.
- `getResetPrestige()` depois do reset dá 0; ler antes.
- `resPool.get('kittens').value` e `village.getKittens()` são quase sempre iguais; comparar com o que `getResetPrestige` devolve, não com conta própria.
- O save novo começa com `ironWill: true` (sem chronosphere). É o normal do jogo; desliga quando chega o primeiro gatinho.
- O `.ls` leva `shed` (prédios desligados por energia) da partida velha, e `restore()` (S:493) o aceita antes de qualquer checagem. Aqui só gravar; a correção é do passo 2.

## 9. Se falhar
- Partida seguinte parada no ano 0: `isPaused`; confirmar que é outro processo.
- Paragon 0 na seguinte: o `delete game.save` não rodou antes do reset.
- `load failed` ou save vazio: imprimir o tamanho de `LCstorage[KEY]` antes de gravar.
- Duas tentativas sem passar: parar, anotar no HANDOVER o caso, o esperado e o obtido.

## 10. Não verificado
- `game.challenges.onRunReset()` fora do navegador (meu teste chamou só `_resetInternal`). Se der erro com nenhum desafio ativo, tirar a linha e anotar.
- Reset com chronosphere, cryochambers ou Anachronomancy (só partidas tardias; passo 31).

## 11. Entrega
Commit: `feat: real reset in corerun (--reset-out)`. No mesmo commit, marcar em `docs/MATRIZ_FEATURES.md` a célula de reset no motor real. CHANGELOG, DECISIONS, BACKLOG e HANDOVER ficam para o `/finish` do dono.
