# Ticket 07: Comprar Metaphysics

| | |
|---|---|
| Situação | Aprovado pelo dono em 2026-12-31 |
| Fase / tamanho | A / um chat |
| Depende de | Nada para programar e testar. No jogo corrido, só compra depois dos passos 5 e 6 (Lua e ciência Metaphysics) |
| Libera | Passo 9 (marco M1) |
| Rota | sonnet + `quick` |

Linhas conferidas no commit `02dfda1`. `S:` = `kittens-auto.js`; `J:` = `../nuclear-unicorn/kittensgame`. Linha mudou: procurar pelo nome.

## 1. História
Como dono, quero que o script compre as Metaphysics na partida e na população que defini, para que as partidas seguintes tenham os bônus sem eu clicar.

## 2. Situação hoje
- A chave `metaphysics` aparece no painel, mas não faz nada (S:29).
- O script não conhece o tipo `k`: S:94-109 responde "não existe" e o item é pulado.
- O modelo já simula a compra; nada a mudar nele.

## 3. Regras de compra

| Partida | Metaphysics (nome no código) | Paragon | Quando |
|---|---|---|---|
| 2 | Enlightenment (`engeneering`, grafia do jogo) | 5 | assim que possível |
| 2 | Diplomacy (`diplomacy`) | 5 | assim que possível |
| 2 | Golden Ratio (`goldenRatio`) | 50 | ≥155 gatinhos |
| 3 | Divine Proportion (`divineProportion`) | 100 | ≥200 gatinhos |
| 4 | Chronomancy (`chronomancy`) | 25 | assim que possível |
| 4 | Astromancy (`astromancy`) | 50 | assim que possível |

- Partida = `game.stats.getStat('totalResets').val + 1` (J:game.js:5578).
- Item não comprado na sua partida continua pendente nas seguintes.
- Seguir a ordem da tabela. Se o primeiro item liberado não couber no paragon, esperar; não pular para outro.
- No máximo uma compra por ciclo.

**Fora do escopo:** Vitruvian, Renaissance e Anachronomancy (passos 30 e 31); queimar paragon (8); Lua (5 e 6); reset (4); o planner escolher Metaphysics (13 e 27).

## 4. Desenho
**A compra fica fora do plano de compras.** Não ensine `k` a `exists`, `open` e `done`: um item do plano à espera de paragon poderia segurar outros recursos. Use uma agenda fixa e uma função chamada uma vez por ciclo, como `buyPastures()`.

**Comida.** Gastar paragon baixa a produção na hora, inclusive a de catnip: 60 → 0 paragon leva o bônus de +60% a 0% (J:js/prestige.js:557). Antes de comprar, o script calcula se os fazendeiros ainda alimentam todos com o paragon que sobra. É só conta.

## 5. Implementação, em ordem

1. **Anote o commit atual** (`git rev-parse --short HEAD`): é o `BASE` do teste 2.
2. **Chave (S:29).** `['metaphysics', 'Metaphysics']` vira `['metaphysics', 'Metaphysics', false, true]`.
3. **Marca antiga não vale (após S:43).** Quem marcou a chave quando ela não fazia nada precisa marcar de novo:
   ```js
   if (!stored.perks) settings.toggles.metaphysics = false;
   settings.perks = 1;
   ```
4. **Clique (`purchase`, S:211).** Novo caso:
   ```js
   case 'k': return buyWith(classes.ui.PrestigeBtnController, { id: x.n });
   ```
5. **Permissão (`guard`, S:749-764).** O backup vem por último, só na hora de comprar:
   ```js
   canMetaphysics: () => !settings.observeOnly && !!settings.toggles.metaphysics && !gameChanged() && backup('metaphysics'),
   ```
6. **Agenda e compra (depois de `fedWithoutBonus`, S:395-400):**
   ```js
   const PERKS = [['engeneering', 2, 0], ['diplomacy', 2, 0], ['goldenRatio', 2, 155],
     ['divineProportion', 3, 200], ['chronomancy', 4, 0], ['astromancy', 4, 0]];   // name, game number, kittens
   function perkNow() {   // reads only
     if (!T.metaphysics.researched) return null;
     const run = game.stats.getStat('totalResets').val + 1, k = vil.getKittens();
     const e = PERKS.find(([n, r, kk]) => { const p = game.prestige.getPerk(n); return run >= r && k >= kk && p.unlocked && !p.researched; });
     if (!e) return null;
     const cost = game.prestige.getPerk(e[0]).prices.find(p => p.name === 'paragon').val;
     return cost <= R('paragon').value ? { n: e[0], cost } : null;
   }
   function fedAfterPerk(cost) {   // farmers still feed everyone with the paragon left
     const pr = game.prestige, r = pr.getParagonRatio(), P = R('paragon').value, was = pr.getParagonProductionRatio();
     const part = v => game.getLimitedDR(v * .01 * r, 2 * r), f = (1 + was - part(P) + part(P - cost)) / (1 + was);
     const F = food(), k = vil.getKittens();
     const per = Math.max(F.cons / Math.max(k, 1), .85 * (1 + E('catnipDemandRatio')) * Math.max(1, vil.happiness));
     const need = farmers(Object.assign({}, F, { base: F.base * f, perF: F.perF * f }), k, per * k);
     return need <= (vil.getJob('farmer').unlocked ? Math.max(1, k * .4) : 0);
   }
   ```
   `buyPerks(act)`:
   - começa com `state.perkHint = ''`; sem `perkNow()`, sai;
   - comida insuficiente: `perkHint = 'Metaphysics waits for food: ' + nome`, e sai;
   - `act` falso ou `guard.canMetaphysics()` falso: `perkHint = 'Suggestion: buy Metaphysics ' + nome + ' (' + custo + ' paragon, no undo)'`, e sai;
   - guarda `lastAdore()`, chama `purchase({ k: 'k', n })` e, se comprou, faz `log('metaphysics ' + n)`;
   - se havia `lastAdore()`, regrava `TAP_KEY` com os mesmos dados e `paragon: paragonNow()`. Sem isso, a compra faz o script esquecer o último Adore e repeti-lo antes de um ano.
7. **Chamadas.** `buyPerks(true)` em `follow()`, antes de `buyPastures()` (S:3249). `buyPerks(false)` em `cycle()`, junto de `tap(false, …)` (S:3543).
8. **Painel.** S:3651 mostra `state.hint` e, se houver, `state.perkHint`. Em `VERB` (S:3578), `k: 'Metaphysics:'`. Em `logText` (S:3591), incluir `metaphysics` na expressão e no mapa (`metaphysics: 'k'`).
9. **Nomes em inglês.** Em `tools/gen_names.js`, após a linha de `'x'`: `add('k', game.prestige.perks);`. Rodar `node tools/gen_names.js`. Nunca editar o bloco NAMES à mão.
10. **Teste:** seção 6. **Versão:** próxima versão menor (S:8).

## 6. Testes

**Criar `tools/model/perktest.js` e `tools/harness/perktest.py`**, copiando a estrutura de `taptest.js` e `taptest.py`: um jogo de verdade em memória por caso, saída em uma linha JSON, PASS/FAIL no fim.

Save: `tools/harness/saves/local/k130/s301.sav` (130 gatinhos, 0 paragon, 0 resets; conferido). Não está no git; se sumir, recriar com `k130saves.py`, pelo runner. No `setup`, antes de medir: ciência `metaphysics` pesquisada, `totalResets` = 1, paragon = 60. Para 156 gatinhos, aumentar `mansion` e chamar `game.village.sim.addKitten()` 26 vezes; terminar com `calculateAllEffects()` e `updateCaches()`. Settings: `{ perks: 1, tap: 1, toggles: { metaphysics: true } }`. Rodar 5 ciclos.

| Caso | Muda | Esperado |
|---|---|---|
| `off` | chave desligada | nada comprado; `perkHint` com "Suggestion" |
| `oldTick` | sem `perks: 1` | nada comprado |
| `run1` | `totalResets` = 0 | nada; sem sugestão |
| `noTech` | ciência não pesquisada | nada; sem sugestão |
| `early` | 130 gatinhos | Enlightenment e Diplomacy; sobram 50 paragon |
| `golden` | 156 gatinhos | as três, Enlightenment primeiro; sobra 0 |
| `poor` | 7 paragon | só Enlightenment; sobram 2 |
| `hungry` | campos cortados até faltar comida | nada; `perkHint` fala de comida |
| `years` | `golden` por 10 anos | as três; 0 mortes |

Em todos: 0 mortes, 0 resets, nenhum erro. Onde houve compra, existe backup `metaphysics`.

**Comandos** (pelo `quick`, um por vez, nesta ordem):
```
node tools/core/corerun.js --ticks 8000 --seed 1 --fast-core
bash tools/runner/run.sh t07_perks "python tools/harness/perktest.py" 170 20 --desc "compra de Metaphysics"
bash tools/runner/run.sh t07_same "python tools/harness/same_game.py --ref BASE --seeds 5" 0 --desc "chave desligada = jogo igual"
bash tools/runner/run.sh t07_gate "python tools/harness/gate.py" 0 --desc "gate do passo 7"
bash tools/runner/wait.sh t07_same t07_gate --max 170 --lines 12
```
`STILL RUNNING`: repetir o `wait.sh`. `RUNNER CLOSED`: pedir ao dono para abrir `tools\runner\start_runner.bat`.

## 7. Critérios de aceite
- [x] `t07_perks`: 9 de 9 casos.
- [x] `t07_same`: 5 sementes idênticas até 130 gatinhos. Isso prova que T(130) não mudou e dispensa medi-lo.
- [x] `t07_gate`: PASS, 0 mortes.
- [x] Chave desligada por padrão; nomes em inglês no painel.
- [x] Linha "Comprar Metaphysics" de `docs/MATRIZ_FEATURES.md`: "Script executa" = SIM, com linha do código; "Provada" = "save de teste (`t07_perks`)". A prova em jogo corrido é do passo 9.

## 8. Armadilhas
- **O jogo não confere se a Metaphysics está liberada** (J:js/prestige.js:616 só confere a ciência). O teste de `unlocked` em `perkNow()` é obrigatório.
- `backup()` guarda só as 2 últimas cópias; três compras apagam as anteriores. Aceito neste passo.
- Não editar o bloco MODEL (S:767-2788).

## 9. Se falhar
- **`same_game` diferente:** algo roda com a chave desligada. Conferir se `buyPerks` sai antes de qualquer ação.
- **Mortes em `years`:** não afrouxar o teste. Comparar os fazendeiros previstos em `fedAfterPerk` com os reais.
- **`golden` esperando comida:** ver se é o save (gatinhos demais para os campos). Aumentar campos no `setup`, nunca o limite de 40%.
- **Duas tentativas sem sucesso:** parar e levar ao dono o caso, o esperado e o obtido.

## 10. Não verificado
- Os trechos de código acima não foram executados.
- `PrestigeBtnController` no motor em Node (a de políticas, da mesma família, já funciona).
- `addKitten()` num save de teste e se 156 gatinhos têm comida nele.
- Se, numa partida 2 real, a trava de comida atrasa o Golden Ratio. Medir no passo 9.

## 11. Entrega
Commit na branch: `feat: buy Metaphysics on the owner's schedule`. Marcar o passo 7 no BACKLOG com o commit. CHANGELOG, DECISIONS e HANDOVER ficam para o `/finish`, que só o dono roda.
