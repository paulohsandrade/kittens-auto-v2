# Ticket 08: Queimar o paragon no fim da partida 4

| | |
|---|---|
| Situação | Pronto para começar depois do 7 |
| Fase / tamanho | A / meio chat |
| Depende de | 4 (`autoReset`, `endHold`) e 7 (`PERKS`, `perkNow`) |
| Libera | 28, 29 |
| Rota | sonnet + `quick` |

Linhas conferidas no commit `37267ad`. `S:` = `kittens-auto.js`; `J:` = `../nuclear-unicorn/kittensgame`.

## 1. História
Como dono, quero que no fim da partida 4 o script queime o paragon que sobrou, para virar um bônus permanente em vez de ficar parado.

## 2. Fatos do jogo
- `doDiscardParagon()` (J:game.js:5460): `burnedParagon += paragon; paragon = 0`. Um para um, sem volta.
- `discardParagon()` (:5437) pergunta uma vez até 100 de paragon e duas acima disso.
- Produção (J:js/prestige.js:557): paragon rende 1% cada, com teto perto de 200%; o queimado rende 1% cada, com teto **separado** perto de 100%. Armazém: paragon ÷ 1000, queimado ÷ 2000.
- O paragon ganho no reset é somado **depois**. Queimar antes do reset não toca nele.

Exemplo: 60 em mãos, 320 gatinhos no reset. Queima 60; a partida 5 começa com 250 de paragon e 60 queimados.

## 3. Regras
- Só na partida 4 (`runNo() === 4`), só na sequência do auto-reset, depois das Metaphysics e antes do `closeRun`.
- Queima tudo o que está em mãos.
- **Trava:** se alguma Metaphysics das partidas 2 a 4 ainda não foi comprada, não queima: registra `burn skipped: <nome> not bought` e reseta. O paragon guardado compra essa Metaphysics na partida seguinte.
- Chave `burnParagon`, desligada por padrão. Desligada, a partida 4 reseta sem queimar.
- Só uma vez por campanha (a partida 4 é única).

**Fora do escopo:** queimar no meio da partida ou em outras partidas (o 31 pode propor); botão manual.

## 4. Implementação, em ordem
1. **Chave** (S:30): `['burnParagon', 'Burn your paragon', false, true]`. Marca antiga não vale: `if (!stored.burn) settings.toggles.burnParagon = false; settings.burn = 1;` após S:43.
2. **Guarda** (S:749-764): `canBurn: () => !settings.observeOnly && !!settings.toggles.burnParagon && !gameChanged() && backup('burn paragon'),`
3. **Função** depois de `buyPerks`:
   ```js
   const BURN_RUN = 4;
   function burnRest() {              // called only by autoReset, right before closeRun(true)
     if (runNo() !== BURN_RUN || !(R('paragon').value > 0)) return;
     const left = PERKS.find(([n, r]) => r <= BURN_RUN && !game.prestige.getPerk(n).researched);
     if (left) { log('burn skipped: ' + left[0] + ' not bought'); return; }
     if (!guard.canBurn()) return;
     const n = R('paragon').value;
     // game.discardParagon() with ui.confirm answering yes, given back in finally (as transcend(), S:426)
     if (!R('paragon').value) log('burn paragon ' + n);
   }
   ```
4. **`autoReset()`**: ordem final `endHold` → `backup('reset')` → `burnRest()` → `closeRun(true)` → `requestReset()`. O `backup('reset')` vem primeiro, para a cópia ter o jogo inteiro.
5. **`backup()` guarda 2 cópias** (S:614). O fim da partida 4 faz três (reset, burn, closing). Subir o limite para 4 e conferir que o `localStorage` aguenta: cada cópia tem ~30 a 60 KB. Se `setItem` estourar, `backup` devolve falso e a ação não acontece: é o comportamento certo.
6. **Aviso**: na contagem do auto-reset da partida 4, `Will burn N paragon` ou `Paragon burn is off`.
7. **`logText`** (S:3589): reconhecer `burn paragon`.
8. **`jornada.py`**: `toggles.burnParagon: true` nas settings padrão. A coluna `queimado` já existe.
9. Versão menor.

## 5. Testes
Acrescentar casos em `tools/model/autoresettest.js`/`.py` (passo 4). Save `k130/s301.sav`, com `totalResets` = 3, `resetAt[3]` = 130, paragon = 60 e as seis Metaphysics marcadas no `setup`.

| Caso | Muda | Esperado |
|---|---|---|
| `burn` | chave ligada | queimado 60, em mãos 0 na hora do pedido; 1 pedido de reset; backup `burn paragon` |
| `burnOff` | chave desligada | queimado 0, reset pedido |
| `burnRun3` | `totalResets` = 2 | queimado 0 |
| `burnPending` | falta `astromancy` | queimado 0; log `burn skipped` |
| `burnBig` | paragon = 150 | queimado 150 (duas perguntas) |
| `burnGain` | `burn` + `_resetInternal` real | partida seguinte: paragon 60 (o ganho de 130 gatinhos), queimado 60 |

```
bash tools/runner/run.sh t08_burn "python tools/harness/autoresettest.py" --desc "queima antes do reset"
bash tools/runner/run.sh t08_same "python tools/harness/same_game.py --seeds 3 --stop-when k130" 0 --desc "partida 1 igual"
bash tools/runner/run.sh t08_gate "python tools/harness/gate.py" 0 --desc "portao"
bash tools/runner/wait.sh t08_burn t08_same t08_gate --max 170 --lines 12
```

## 6. Critérios de aceite
- [ ] Todos os casos do passo 4 e os seis novos passam.
- [ ] `same_game` 3/3 e `gate` PASS.
- [ ] Nenhum caminho queima fora do auto-reset (procurar `discardParagon` no script: um uso só).

## 7. Armadilhas
- `paragonNow()` (S:387) soma os dois e não muda com a queima; `lastAdore` depende dele. Correto como está.
- Não chamar `doDiscardParagon` direto: pula a regra do Iron Will.
- `campaign.js` (:197) já queima no modelo na partida 4, mas **sem** a trava de Metaphysics pendente. Alinhar no passo 12.

## 8. Se falhar
- `burnBig` parado em zero: a segunda pergunta não foi respondida. A troca do `confirm` precisa durar até o fim da chamada.
- Duas tentativas: parar e anotar.

## 9. Não verificado
- Tamanho real das cópias de segurança no navegador com 4 delas.
- Se queimar compensa contra guardar para Renaissance: decisão do dono (queimar), não reabrir.

## 10. Entrega
Commit: `feat: burn leftover paragon at the end of game 4`. Matriz: linha "Queimar paragon" = SIM no script.
