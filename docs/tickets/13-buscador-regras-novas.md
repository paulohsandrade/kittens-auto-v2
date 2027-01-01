# Ticket 13: Buscador com as regras novas

| | |
|---|---|
| Situação | Depois do 12 |
| Fase / tamanho | A / um chat de código e um de busca |
| Depende de | 11, 12 |
| Libera | 20, 21, 22 |
| Rota | sonnet + `quick`; busca longa pelo runner |

Linhas conferidas no commit `37267ad`. `RP:` = `tools/harness/runplan.js`.

## 1. História
Como dono, quero que o buscador ache a melhor ordem de compras da partida 2 **com** a Lua, as Metaphysics e o worship na conta. Hoje ele ignora os três.

## 2. Situação hoje
- `evaluate()` (RP:28): nota = anos até a meta; `stopAtTarget` corta a partida ao chegar em 170, antes de perks e fecho.
- `poolOf()` (RP:52): pula `k:` e só aceita itens abertos aos 130.
- Início: `HOUSING` + resto. Com `--from-start`, a ordem inteira.
- Dois achados abertos:
  - o plano feito para 130 **acaba as casas em 137**: `mk` chega ao fim da lista;
  - **harbors 39 de 68**: cabem no armazém e não são comprados; nunca explicado.

## 3. Regras
1. Nota = `M.runScore(anos até o fim real da partida, ...)`, com as portas do ticket 12 (gatinhos e perks). Sem porta: penalidade como hoje (`years + 50 × gatinhos que faltam`) **mais 50 por perk que falta**.
2. **Lua na busca:** os itens da rota podem mudar de lugar na ordem.
3. **Perks:** o *momento* continua na agenda do dono (assim que possível; Golden Ratio aos 155). A busca influi neles mexendo na Lua e nos gatinhos. Não inventar outro critério de compra.
4. A melhor ordem do modelo só vira plano oficial depois de passar no motor real.

**Fora do escopo:** partidas 3 e 4 (mesmo comando depois; o 21 e o 28 cuidam); planner no script.

## 3b. Parte 0: o que a REVISÃO 1 deixou em aberto
1. [x] **Data do PC (FEITO 2027-01-01):** causa confirmada = presente de 15 a 31/12 (`game.js:6379`); testes fixados fora dele (`tools/harness/datecheck.py`, job `dc_on`/`dc_off`). Passo original: ler `game.js:6203` e `:6379`. Repetir a partida 1 (semente 1, até 130) com a data fixa em 20/12 e em 10/01, só no simulador. Se der ~373 e ~400, fixar no `corerun.js` uma data fora de 15 a 31/12 e refazer as referências de dezembro antes de comparar. Se não der, anotar e procurar outra causa.
2. **Anos por etapa:** a `jornada.py` passa a pedir `--eval` ao `corerun` e gravar `kgAuto.state.msYears` no `resumo.json` (o script já anota ciências, melhorias, Moon Mission e k130). Faltam 155 gatinhos e o ano de cada perk: acrescentar só leitura. Conferir se o valor ainda existe depois do reset do script.
3. Repetir o M1 (3 sementes, ~8 min) e responder qual etapa come mais anos entre 130 e 170. Urânio ou óleo: pôr a Lua mais cedo como ponto de partida extra da busca. Outra etapa: deixar a busca decidir.

## 4. Parte 1: os dois achados (antes de mexer na busca)
1. Rodar a partida 2 com `docs/plans/camp/g2.plan` e imprimir `C.diag()` a cada 50 anos.
2. **Casas:** responder com número: quantas entradas de `b:hut`, `b:logHouse`, `b:mansion` o plano tem, e quantas faltam para `mk` 170.
3. **Harbors:** para a primeira entrada de harbor não comprada, anotar por que `avancar` a pula: fora da janela de 24; estoque reservado por entrada anterior; `feasible` falso; energia. Hipótese a testar primeiro: ela está sempre **fora da janela**, atrás de entradas que não andam.
4. Escrever a causa em `docs/EXPERIMENTS.md`, uma linha cada. Se for defeito do modelo, corrigir só se o script fizer igual; senão, anotar.

## 5. Parte 2: a busca
1. **`evaluate()`**: chamar `C.play` sem `stopAtTarget`; a partida acaba pelas regras do 12. Calcular a nota com o estado depois de `closeRun`.
2. **`poolOf()`**: acrescentar os itens da rota da Lua mesmo fechados (`C.MOON`, exportar). `k:` segue fora.
3. **`change()`** (mutação): regra nova, chance de 5%: mover **todos** os itens da Lua juntos, mantendo a ordem entre eles, para um ponto aleatório. Mover um a um quebra a rota.
4. **Ponto de partida extra:** `docs/plans/camp/g2.plan`, via `--order`.
5. **Saída:** a linha `RUNPLAN` ganha `perks=`, `metaphysics=ano`, `tt=`, `nota=`.
6. **Teste curto:** `runplan.py --game 2 --goal 170 --minutes 2 --seed 1 --order docs/plans/camp/g2.plan`. A nota final não pode ser pior que a do início.

## 6. Parte 3: a busca longa e a prova
```
bash tools/runner/run.sh t13_s1 "python tools/harness/runplan.py --game 2 --goal 170 --minutes 30 --seed 1 --order docs/plans/camp/g2.plan --out docs/plans/camp5/g2.plan" 0 --desc "busca partida 2"
bash tools/runner/run.sh t13_s2 "python tools/harness/runplan.py --game 2 --goal 170 --minutes 30 --seed 2 --order docs/plans/camp/g2.plan --out tools/harness/out/g2-s2.plan" 0 --desc "outra semente de busca"
bash tools/runner/run.sh t13_j "python tools/harness/jornada.py --runs 2 --targets 130,170 --seeds 3 --plans docs/plans/camp5 --out t13" 0 --desc "prova no motor real" --base t09_m1
bash tools/runner/wait.sh t13_s1 t13_s2 t13_j --max 170 --lines 12
```
Se a semente 2 vencer, copiar o arquivo dela para `camp5` antes da Jornada. Copiar também `g3.plan` e `g4.plan` de `docs/plans/camp` para `camp5`: os passos 16 a 20 jogam as partidas 3 e 4 com essa pasta, e sem arquivo a Jornada cairia no plano da partida 1.

## 7. Critérios de aceite
- [ ] Plano da partida 2: ≥170 gatinhos e as 3 perks, no modelo e em **3 sementes do motor real**, 0 mortes.
- [ ] Motor real: mediana da **nota do 11** na partida 2 menor que a do M1 (~581: 782 anos com 3 TT), refeita se a Parte 0 mudar a base. Só anos não serve: um plano sem TT poderia vencer.
- [x] Parte 0: causa da diferença de data (presente de dezembro, 2027-01-01).
- [ ] Parte 0: tabela de anos por etapa (ainda aberta).
- [ ] Os dois achados (casas e harbors) com causa escrita.
- [ ] As duas sementes de busca diferem em menos de 10% (senão, 30 min é pouco: anotar para o 21).

## 8. Armadilhas
- Avaliar a partida inteira custa mais que parar em 170: menos avaliações por minuto. Anotar avaliações/min antes e depois (era ~540/min).
- Planos `.plan` são grandes: nunca imprimir o arquivo na conversa.
- `--years 1000` é o teto da partida; com a Lua, ela pode bater nele. Ver `metaphysics=` antes de concluir que não dá.

## 9. Se falhar
- Modelo bom, motor real ruim: não ajustar o plano à mão. Guardar o par de números para o passo 20 e reportar.
- Nenhuma perk comprada após 30 min: começar de uma ordem que já chega à Lua (`g2.plan`) e reduzir a chance de apagar itens da rota a zero.

## 10. Não verificado
- Se `withRequirements` reordena itens da Lua movidos para antes dos requisitos. Provável; conferir no teste curto.

## 11. Entrega
Commit: `feat: order search with moon, perks and TT score`, mais o plano em `docs/plans/camp5/`. Matriz: "Várias partidas seguidas" e "Comprar Metaphysics" no planner = PARCIAL (busca offline).

## Nota 2027-01-01
- runplan.js: itens `sp:` não passam mais à frente do 1º `r:apocripha`/`r:transcendence` (commit 6c852b6). Busca t13_s2b: modelo TT 4, nota 542.0. Jornada t13rs3: partida 2 com TT 0 nas 3 sementes (anos 850/966/888, 0 mortes).
- Causa provável (não confirmada): `r:apocripha` só abre com worship >= 100000 (preço 5000 ouro + 5000 fé). No fim da rs3 worship ~110k e ouro 13 (rm1: ouro 12094, comprado). O script não reserva ouro para item `r` fora da janela (kittens-auto.js:3589-3693).
- Proposta pendente de aprovação do dono: reservar 5000 ouro quando Apocrypha está no plano e ainda não comprado.

## Encerrado 2027-01-01
- Fica o plano oficial `docs/plans/camp/g2.plan`. O plano da busca (s2b, modelo nota 542/TT 4) deu TT 0 no motor real.
- Causa: a reserva de ouro (3.18.2/3.18.3) bloqueava Praise e templos; corrigida na 3.18.4 (commit `d9153bb`).
- Validação t13_rm4: TT 3 nas 3 seeds, 0 mortes, P2 1061/786/787 anos (mediana 787; antes 807). Seed 1 (1061) mais lenta que 821, não investigado. Gate PASS.
- Para o passo 20: pôr no modelo o gasto de ouro nas trocas, a reserva de ouro e a regra do Praise.
