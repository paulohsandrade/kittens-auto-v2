# Ticket 09: Marco M1, partidas 1 e 2 sem ajuda (REVISÃO 1)

| | |
|---|---|
| Situação | Depois do 8 |
| Fase / tamanho | A / um ou dois chats; quase só medição |
| Depende de | 1 a 7 (o 8 só age na partida 4) |
| Libera | Fase A2 (10 em diante), após a REVISÃO 1 com o planner |
| Rota | sonnet + `quick`; revisão com `planner` |

## 1. História
Como dono, quero ver o script jogar duas partidas seguidas no motor real, sem nenhuma ajuda: 130 gatinhos, reset, Lua, três Metaphysics, 170 gatinhos, reset. É a primeira prova de que a campanha existe fora do papel.

## 2. Meta do marco
Em **3 sementes**:

| Partida | Exigido |
|---|---|
| 1 | ≥130 gatinhos; o script reseta |
| 2 | ciência Metaphysics; Enlightenment, Diplomacy e Golden Ratio compradas; ≥170 gatinhos; o script reseta |
| Todas | 0 mortes, 0 erros, 0 déficit de energia |

TT: anotar, não exigir. Tempo: anotar, não exigir. O marco prova que **funciona**; a rapidez vem depois.

Referência do modelo: partida 1 em ~390 anos; partida 2 até 170 em 636 anos (775,6 no motor real, com plano escrito à mão).

**Fora do escopo:** melhorar planos (13), mexer na nota (11), corrigir o planner (10).

## 3. Situação e risco conhecido
- No motor real o script segue uma ordem fixa. A `PLAN` padrão para em **137 gatinhos** na partida 2 (casas acabam). Por isso a partida 2 usa `docs/plans/camp/g2.plan`, que o modelo levou a 170.
- `g2.plan` já traz itens da Lua e `t:metaphysics`; a chave Moon também os empurra. Item já feito é pulado (`done`), então não há compra dupla.
- `g2.plan` também traz Apocrypha e Transcendence, com o armazém de fé e ouro delas. É a primeira chance real de TT.

## 4. Passos
1. **Conferir a base:** `jornada.py --check` e `gate.py` verdes na `dev`.
2. **Settings do marco:** `{"tap":1,"perks":1,"autoReset":1,"burn":1,"resetAt":[130,170,220,320],"toggles":{"praise":true,"adore":true,"transcend":true,"moon":true,"metaphysics":true,"reset":true,"burnParagon":true}}`. Gravar em `docs/plans/settings-campanha.json` e fazer dela o padrão de `jornada.py`. É o que o dono ligará no passo 32.
3. **Primeira corrida**, uma semente, para achar o que quebra cedo:
   ```
   bash tools/runner/run.sh t09_s1 "python tools/harness/jornada.py --runs 2 --targets 130,170 --seeds 1 --plans docs/plans/camp --out t09a" 0 --desc "M1, 1 semente"
   bash tools/runner/wait.sh t09_s1 --max 170 --lines 12
   ```
4. **Se parar antes de 170**, usar o save da parada (`tools/harness/saves/local/jornada/t09a/`) e classificar:

   | Sintoma | Causa provável | Ação |
   |---|---|---|
   | Gatinhos param, casas todas feitas | ordem sem casas suficientes | acrescentar `b:mansion`/`b:logHouse` ao fim de uma **cópia** `docs/plans/m1/g2.plan`; anotar |
   | Gatinhos param, casas faltando, material sobrando | armazém menor que o preço | acrescentar armazém na cópia |
   | Nada comprado por 100 anos | item segurando recurso | ver `state.target` e `mem.head`; é defeito, corrigir |
   | Metaphysics nunca sai | passo 5 ou 6 | voltar ao ticket dele |
   | `perkHint` "waits for food" para sempre | comida | mais campos/pastos na cópia; nunca afrouxar os 40% |
   | Mortes | qualquer | parar e achar a causa antes de seguir |

   Regra: plano se conserta com plano; defeito, com código. Não mudar limites de segurança.
5. **Três sementes:** mesmo comando com `--seeds 3 --out t09b`, job `t09_m1`.
6. **Diagnóstico para a revisão:** por semente, anos de k130, Rocketry, Moon Mission, Outpost, Metaphysics, cada Metaphysics comprada, 155 e 170 gatinhos; worship e TT no reset; paragon das partidas 2 e 3. Uma tabela só, no CHANGELOG.
7. **Atualizar a matriz:** marcar "Provada no motor real" com `t09_m1` em Reset, Auto-reset, Fecho, Lua, Metaphysics.

## 5. Critérios de aceite
- [ ] `t09_m1`: `JORNADA: PASS` nas 3 sementes, com a tabela da seção 2.
- [ ] Repetir uma semente dá o mesmo resultado (determinístico).
- [ ] `gate` PASS com o script final.
- [ ] Tabela da seção 4.6 pronta.

## 6. REVISÃO 1 (com o planner)
Levar: a tabela, a lista de consertos de plano e estas perguntas.
1. Qual etapa come mais anos entre 130 e 170? Se for urânio ou óleo, o 13 precisa pôr a Lua mais cedo.
2. O TT saiu na partida 2? Se não, o que faltou: worship, fé ou ouro?
3. O tempo real ficou a quantos % do modelo? Acima de 25%, o passo 20 sobe na ordem?
4. Os passos 14 a 19 ainda fazem sentido nesta ordem?

O planner completa ou corrige os tickets 10 a 20 com o que apareceu.

### Respostas (2027-01-01, jobs `t09_m1` e `t09c`)
1. **Sem resposta.** O job só grava o ano final. Indício, de outra situação (saves de 130 da partida 1, 0 paragon, `t06_meta3`): Electronics a Rocketry ~157 a 161 anos; Moon Mission a Metaphysics ~189 a 203. Não prova a partida 2. Medir na Parte 0 do 13.
2. **Sim, 3 TT nas 3 sementes.**
3. **+23%** (mediana 782 x 636; faixa +21% a +23%). Abaixo de 25%: o 20 não sobe. Ressalva: os 636 são sem compra de Metaphysics.
4. **Ordem mantida.** O M1 não traz motivo para trocar. O 17 parte de 3 TT com 1 padre; o 16 precisa medir a base de novo.

**Data do PC: causa confirmada (2027-01-01).** A diferença de 31/12 (373/373/374 anos, `t02_j170`) para 01/01 (400/393/394) vem do presente de 15 a 31 de dezembro (`isEldermass()`, `game.js:6379`: caixa de elder grátis, +10 felicidade). Os testes agora fixam fora desse período; `KA_ELDERMASS=1` liga no corerun. Números medidos em 15 a 31/12 ficam ~7% otimistas; os demais seguem válidos. Detalhe no CHANGELOG e no ticket 13, Parte 0.

## 7. Se falhar
- Duas rodadas de conserto do mesmo sintoma sem avanço: parar. Entregar o save, a tabela e a hipótese; é caso de `planner`, não de mais tentativas.
- Uma semente de três falha por azar de comércio: não trocar a semente. Anotar e tratar como defeito de robustez.

## 8. Não verificado
- Se as Metaphysics cabem no paragon: 60 da partida 1 pagam 5 + 5 + 50 exatos, com reset em 130. Reset em 129 não paga. O passo 4 garante `>= 130`.
- Tempo de computador da partida 2 (o ticket 2 mede).

## 9. Entrega
Commit: `test: milestone M1, two games unaided`. Avisar o dono em uma linha: passou ou não, e em quantos anos.
