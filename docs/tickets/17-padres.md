# Ticket 17: Quantos padres

| | |
|---|---|
| Situação | Depois do 16 |
| Fase / tamanho | A / um chat, quase todo de medição |
| Depende de | 2, 3, 11, 13 |
| Libera | 20, 21 |
| Rota | sonnet + `quick` |

Linhas conferidas no commit `37267ad`. `S:` = `kittens-auto.js`.

## 1. História
Como dono, quero saber se mais padres fazem worship suficiente para virar TT sem atrasar os gatinhos. Hoje é 1, escolhido antes de worship valer algo.

## 2. Situação hoje
- Script (S:3450-3454): 1 padre com Theology e mais de 40 gatinhos. Com `settings.params.labor` contendo `faith`, sobe até 15% dos gatinhos quando falta fé para um item.
- Modelo (`tools/model/model.js` ~:1276): a mesma regra (`o.priests && leadFaith > 0 ? floor(kk*.15) : 1`).
- Cada padre: 0,0015 de fé por tick (6 por ano) antes dos bônus.
- Fé vira worship no `praise`, com 98% do estoque. No fim, Adore vira epiphany e Transcend vira TT (ticket 3).
- A regra dos 15% já foi medida **só até 130 gatinhos**, sem valor para TT: sem ganho.
- Referência: o 1º TT custa cerca de 12 mil de worship; o 2º, mais 12 mil; o 3º, 26 mil; o 4º, 90 mil.

## 3. Regras
1. Parâmetro novo `settings.params.priests` = N, igual no script e no modelo. Padrão 1.
2. Os padres saem dos **mesmos** gatinhos livres de hoje (depois de fazendeiros e engenheiros). Nunca mexer em fazendeiros.
3. N vale só quando os gatinhos passam de `40 + 10 × (N − 1)`: com poucos gatinhos, 5 padres pesam demais.
4. Vence a melhor **nota do 11**, nas partidas 2 e 3.
5. Se o melhor N for diferente por partida, aceitar um número por partida (`{2: 3, 3: 5}`), não fórmula nova.

**Fora do escopo:** otimizar todos os empregos; festival (18).

## 4. Implementação, em ordem
1. **Script:** onde está `J.priest = 1; av--`:
   ```js
   const want = settings.params.priests || 1;
   J.priest = Math.min(av, k > 40 + 10 * (want - 1) ? want : 1); av -= J.priest;
   ```
   Manter a linha do `more` como está.
2. **Modelo:** opção `priestCount` em `criar`/`sim`, mesma conta. Sem a opção, nada muda.
3. **Resumo da Jornada:** colunas `worship no fim`, `TT ganhos`, `nota` (o ticket 3 já grava os dois primeiros; conferir).
4. `node tools/embed_model.js`; `modelparity` 0,0000% com o padrão.
5. **Triagem no modelo** (rápida): partida 2 com N = 1, 3, 5 e o mesmo plano. Só para prever; não decide.
6. **Medida no motor real**, seção 5.
7. Gravar o vencedor como padrão nos dois lugares, no mesmo commit.

## 5. Medir
```
bash tools/runner/run.sh t17_n1 "python tools/harness/jornada.py --runs 3 --targets 130,170,220 --seeds 6 --plans docs/plans/camp5 --out t17_n1" 0 --desc "1 padre"
bash tools/runner/run.sh t17_n3 "python tools/harness/jornada.py --runs 3 --targets 130,170,220 --seeds 6 --plans docs/plans/camp5 --settings docs/plans/t17-n3.json --out t17_n3" 0 --desc "3 padres" --base t17_n1
bash tools/runner/run.sh t17_n5 "python tools/harness/jornada.py --runs 3 --targets 130,170,220 --seeds 6 --plans docs/plans/camp5 --settings docs/plans/t17-n5.json --out t17_n5" 0 --desc "5 padres" --base t17_n1
bash tools/runner/wait.sh t17_n1 t17_n3 t17_n5 --max 170 --lines 14
```
Os arquivos de ajustes são cópias de `docs/plans/settings-campanha.json` com `"params": {"priests": 3}` (ou 5). Para as três começarem iguais na partida 2, usar um único save do fim da partida 1 (`--start`, `--start-run 2`).

Tabela: N, anos, gatinhos, worship, TT ganhos, nota, mortes.

## 6. Critérios de aceite
- [ ] Tabela completa das partidas 2 e 3 em EXPERIMENTS.
- [ ] Vencedor pela nota, com vantagem ≥ 1% na mediana; senão fica 1.
- [ ] Partida 1 não piora mais de 1%.
- [ ] 0 mortes, `gate` PASS, `modelparity` 0,0000%.
- [ ] Previsão do modelo e resultado real lado a lado (vai para o 20).

## 7. Armadilhas
- Partida 1 não faz TT (falta Apocrypha e Transcendence): lá, padre a mais só custa. Se 3 ou 5 vencer, considerar valer só da partida 2 em diante.
- Mais fé também adianta templos e Solar Revolution: ganho nos anos, não só no TT.
- Sem Apocrypha o worship se perde no reset: conferir na tabela se ela foi comprada e se `closeRun` rodou.
- `labor` com `faith` soma padres por cima; medir com o padrão atual e não mexer nele.

## 8. Se falhar
Diferença menor que o ruído (1%): fica 1, passo concluído.

## 9. Não verificado
- Se `follow()` mexe em padres em outro ponto (redistribuição quando falta comida).

## 10. Entrega
Commit: `feat: priest count measured with the TT score`.
