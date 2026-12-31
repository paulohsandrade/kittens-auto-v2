# Ticket 18: Festival

| | |
|---|---|
| Situação | Depois do 17 |
| Fase / tamanho | A / um chat |
| Depende de | 2, 11, 13 |
| Libera | 20, 21 |
| Rota | sonnet + `quick` |

Linhas conferidas no commit `37267ad`. `S:` = `kittens-auto.js`; `M:` = `tools/model/model.js`; `J:` = `../nuclear-unicorn/kittensgame`.

## 1. História
Como dono, quero saber se fazer festivais ajuda. O jogo dá felicidade e gatinhos mais rápido; o script nunca fez um.

## 2. Fatos (jogo)
- Exige a tecnologia Drama. Botão `FestivalButtonController` (J:village.js:5528).
- Preço: 1.500 de catpower, 5.000 de culture, 2.500 parchment.
- `holdFestival` (:1131): 400 dias (1 ano). Outro festival antes do fim só reinicia o ano, a não ser com a perk Carnivals.
- Efeitos: +30% de felicidade (:999) e chegada de gatinhos ×2 (:410).
- Parchment custa 175 furs cada: 2.500 são até 437 mil furs, sem contar o bônus de craft. **Parece caro.** O mesmo parchment faz manuscritos, que o plano usa.
- Chegada em dobro só ajuda quando há casa vazia, o que é raro: normalmente falta casa, não gatinho.
- O modelo zera o festival (M:1487) e a foto ignora a taxa de gatinhos durante ele (`phototest.js:106`). O script só lê (S:321, 810).

Minha previsão: não compensa no começo; talvez depois de 150 gatinhos, com sobra de culture e furs.

## 3. Regras
1. Festival só entra se a **nota do 11** melhorar.
2. Só com sobra: catpower, culture e parchment acima do que a janela do plano pede.
3. Chave no painel: `festival`, desligada até a decisão.
4. Nunca fazer um festival com outro em andamento.

**Fora do escopo:** perk Carnivals; luxos; festival no planner como item do plano.

## 4. Conta antes de código (30 min, pode encerrar o passo)
Com `tools/harness/out` da última Jornada (partidas 2 e 3) ou um `corerun --trace`, responder:
1. Em quantos anos há 2.500 parchment + 5.000 culture + 1.500 catpower parados sem uso na janela?
2. Quantos furs por ano sobram com o estoque cheio?
3. +30% de felicidade dá quanto de produção? (No jogo, a felicidade multiplica a produção dos empregos.)

Se a sobra existir em **menos de 10% dos anos** das partidas 2 e 3, fechar aqui: registrar em EXPERIMENTS "festival não cabe até a partida 3" e reabrir no 28, com 320 gatinhos.

## 5. Implementação, se a conta passar
1. **Script**, depois das compras em `follow()`:
   ```js
   // a festival is only paid with stock the window does not need (docs/tickets/18)
   function festival() {
     if (!settings.modules.festival || !T.drama.researched || game.calendar.festivalDays > 0) return;
     const C = new classes.village.ui.FestivalButtonController(game), m = C.fetchModel({});
     if (m.prices.some(p => R(p.name).value - (need[p.name] || 0) < p.val)) return;
     if (buyWith(...)) tally('festival');
   }
   ```
   O fragmento é um guia: conferir em J:village.js como o botão monta `fetchModel` e `buyItem`, como a leitura das chaves é feita no script, e usar `buyWith`. Não fabricar parchment para o festival.
2. **Modelo**, atrás de opção `festival` (padrão falso): comprar com a mesma regra; `s.festival` em dias, diminuindo com o tempo; felicidade usa o `hap` que já aceita festival (~M:961); chegada ×2 em `.01 * s.nasc` (M:1365). Trocar a linha que zera (M:1487) só quando a opção estiver ligada.
3. `node tools/embed_model.js`; versão menor.
4. **Teste curto:** num save com Drama e recursos editados em cópia descartável, um ciclo: um festival, recursos descontados, contador em 400; segundo ciclo: nenhum.

## 6. Medir
```
bash tools/runner/run.sh t18_off "python tools/harness/jornada.py --runs 3 --targets 130,170,220 --seeds 6 --plans docs/plans/camp5 --out t18_off" 0 --desc "sem festival"
bash tools/runner/run.sh t18_on "python tools/harness/jornada.py --runs 3 --targets 130,170,220 --seeds 6 --plans docs/plans/camp5 --settings docs/plans/t18-on.json --out t18_on" 0 --desc "com festival" --base t18_off
bash tools/runner/run.sh t18_photo "python tools/harness/phototest.py" 0 --desc "fotos"
bash tools/runner/run.sh t18_parity "python tools/harness/modelparity.py" 0 --desc "paridade"
bash tools/runner/run.sh t18_gate "python tools/harness/gate.py" 0 --desc "portao"
bash tools/runner/wait.sh t18_off t18_on t18_photo t18_parity t18_gate --max 170 --lines 12
```
Se a versão não mudou desde o 17, `t18_off` pode ser o job do vencedor do 17.

## 7. Critérios de aceite
- [ ] As três perguntas da seção 4 com número em EXPERIMENTS.
- [ ] Se implementado: ligado por padrão só com nota ≥ 1% melhor numa partida e sem piorar a outra.
- [ ] 0 mortes: mais gatinhos comem mais; conferir o inverno após cada festival.
- [ ] Fotos sem piora, `modelparity` 0,0000%, `gate` PASS.

## 8. Armadilhas
- Chegada em dobro com pouca comida mata. Se `follow()` tem uma trava de comida para comprar casa, usá-la aqui também.
- Felicidade alta muda o consumo de luxo? No jogo, só o efeito de razão muda; não verificado em todas as versões.

## 9. Se falhar
Resultado neutro ou pior: deixar a chave desligada e o código simples no lugar, ou remover se passar de 20 linhas. Passo concluído com a resposta.

## 10. Entrega
Commit: `feat: festivals from spare stock` ou `docs: festival does not pay up to run 3`. Matriz: linha "Festival".
