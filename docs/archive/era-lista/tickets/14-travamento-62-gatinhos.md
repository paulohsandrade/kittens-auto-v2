# Ticket 14: Travamento em 62 gatinhos

| | |
|---|---|
| Situação | Depois do 13 |
| Fase / tamanho | A / meio chat, com limite de 60 minutos |
| Depende de | nada direto |
| Libera | 15 |
| Rota | sonnet + `quick` |

## 1. História
Como dono, quero saber por que um jogo salvo do ano 100 para em 62 gatinhos, para que meu jogo não trave do mesmo jeito.

## 2. O que se sabe
- Save: `tools/model/corpus/g00_y100.txt` (com `.json` = foto e `.ls` = progresso do script).
- No **modelo**, com `fullPlan` desligado (`relGame: false`, `tools/model/planner.js:58`), o plano campeão para em 62 gatinhos, com ou sem `adapt`. Com `fullPlan`, chega a 130 no ano 418,9.
- Travamento parecido já resolvido (63 gatinhos): entrada com preço em titânio, sem Navigation, reservava estoque. Consertado no modelo e no script (CHANGELOG, item 9b). Método: `docs/plans/travamento-63.md`.
- **Não se sabe se o script trava no jogo de verdade** a partir desse save. É a primeira pergunta.

## 3. Regra de decisão

| Motor real a partir do save | Causa no modelo | Ação |
|---|---|---|
| chega a 130 | só existe com `relGame: false` | anotar a causa; o conserto é ligar `fullPlan` (passo 15). Fechar aqui |
| chega a 130 | existe também no jogo | corrigir o modelo |
| trava | qualquer | defeito de verdade: corrigir script e modelo juntos |

**Fora do escopo:** ligar `fullPlan`; mudar o plano campeão.

## 4. Passos
1. **Motor real**, uma semente (teste rápido permitido pelo `quick`, em segundo plano):
   ```
   node tools/core/corerun.js --load tools/model/corpus/g00_y100.txt --seed 1 --fast-core --stop-kittens 130 --ticks 2400000
   ```
   Anotar gatinhos, ano, `state.target`.
2. **Modelo:** dar argumentos ao `tools/model/stall.js` (hoje a lista de saves é fixa, linha 9): `--saves g00_y100`. Manter o padrão antigo sem argumentos. `stall.py` repassa `sys.argv[1:]`.
3. O relatório já imprime as 14 primeiras entradas presas. Acrescentar, até contar 24 vagas, o **primeiro motivo** de cada uma: fechada (`!open`), limite de estoque (`!feasible`: recurso, preço, limite), comida (`!foodOK`), energia (`!energiaSegura`), esperando recurso (falta e taxa). `energiaSegura` altera `s.short`: guardar e devolver.
4. **Comparar as duas versões** (`relGame` falso e verdadeiro) no mesmo ano em que a primeira para: qual entrada está presa só na primeira?
5. **Isolar:** o que `relGame` liga e resolve? Suspeitas, na ordem: trocas e exploradores; requisito de prédio; preço com líder. Testar uma por vez com cópia do `sim`.
6. Aplicar a regra da seção 3.

```
bash tools/runner/run.sh t14_stall "python tools/harness/stall.py --saves g00_y100" --desc "por que para em 62"
bash tools/runner/run.sh t14_photo "python tools/harness/phototest.py" 0 --desc "fotos" 
bash tools/runner/run.sh t14_parity "python tools/harness/modelparity.py" 0 --desc "paridade ano 0"
bash tools/runner/run.sh t14_gate "python tools/harness/gate.py" 0 --desc "portao"
bash tools/runner/wait.sh t14_stall t14_photo t14_parity t14_gate --max 170 --lines 12
```
Os três últimos só se o modelo ou o script mudar. Mudou `model.js`: `node tools/embed_model.js`.

## 5. Critérios de aceite
- [ ] Causa nomeada: qual entrada, qual recurso, qual regra. Uma frase em EXPERIMENTS.
- [ ] O save chega a 130 no motor real.
- [ ] No modelo: chega a 130 com `fullPlan` desligado, **ou** está escrito que o conserto é o passo 15, com o motivo.
- [ ] Se houve mudança: `phototest` sem piora, `modelparity` 0,0000%, `gate` PASS.

## 6. Armadilhas
- O item no começo da fila não é a causa: ele só está na frente. Olhar as 24 vagas.
- `stall.js` só lê; manter assim.

## 7. Se falhar
Passou de 60 minutos sem causa: escrever o que foi descartado, deixar o save como teste do passo 15 e seguir com o aviso ao dono.

## 8. Entrega
Commit: `fix: stall at 62 kittens` ou `docs: cause of the stall at 62 kittens`.

Causa (2027-01-01): dois achados. (a) Modelo com regras antigas (relGame false) para em 62/62 em 600 anos; com regras do jogo chega a 130 no ano 326. (b) Motor real (corerun, seed 1): não trava de vez mas rasteja, 80 gatinhos no ano 700. u:titaniumBarns, esperando titânio (25), segura o scaffold; x:ship nunca é fabricado (8,73 navios parados), então falta titânio para a mansion. Correção testada só em cópia: após a linha do uranium (kittens-auto.js ~3614), `if (n2.titanium && !moon.includes(x)) continue;` -> 130 gatinhos no ano 564, 0 mortes. Falta: outras seeds, gate, espelhar em model.js, aprovação do dono.
