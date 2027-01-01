# EXPERIMENTS (buscas e validações; resumo no topo)
- 2027-01-01 passo 13, falta de ouro: no motor real o plano da busca gastava o ouro em trocas por especiarias para a cervejaria. Sem cervejarias e com casas da moeda no começo (t13_exp): 170 em 3/3 (888/954/902 anos, TT 0). Com a 3.18.1: plano antigo (t13_r_m1) 782 anos medianos, 3 TT, 3/3; plano da busca (t13_r_s2) 716/1090/1280 anos, 170, 3 perks, TT 0, worship ~83 mil sem converter (no M1 fica ~0,01). Gate PASS. 0 mortes.
- 2027-01-01 passo 13 (commit f8e9d19): buscador pontua a nota e posiciona a rota da Lua. Modelo: sementes 1/2 = nota 515.9/512.8, 170 gatinhos, 3 perks. Motor real (t13_j, plano da semente 2): FAIL, partida 2 = 716 anos/170/3 perks na semente 1; sementes 2 e 3 param em 146 e 142 gatinhos aos 1500 anos; 0 mortes; TT 0 (M1: 771-784 anos, 3 TT, 3/3). Plano não virou oficial. Pendentes: Parte 0.2 (nota vazia no resumo.json), 0.3, 1.3 (harbors). Saída em t13/ e tools/harness/out/g2-s2.plan.
- 2026-12-29, botão Moon (`moon.py`, 20 saves k130, 200 anos, job f42a-moon2): lista completa em 86-109 anos (mediana 97), geólogos máximo mediano 109; média por ano de geólogos/carvão/ferro: comprando 21/8.781/13.763, pronto 0/2.270/16.720 (carvão cheio). 0 mortes, 0 déficit. A 1ª rodada (f42a-moon) teve déficit em 4/20: compra zerava o petróleo e o jogo desligava um magneto.
- 2026-12-29, defeitos do ano 109 (`defectvalue.py`, seeds de 101, até k130, ganho em anos contra a base; não chegar conta 800). 24 seeds (base 396,1): líder `engineer` +5,6 (17/24 melhores), `surplus` +0,7 (11/24), trocas `full` -15,8 (23/24 chegam), `promote` -32,5 (21/24 melhores, só 21/24 chegam; ≈+20 nas que chegam), combinada promote+engineer+surplus -122,3 (16/24 chegam). Só 8 seeds: `store` -0,6, `surplus+spare` -8,1, trocas `need` -85,2, líder `scientist` -55,6, `resume` (mais casas) 0/8 chegam. 0 mortes, 0 erros. Jobs defect8, defect24.
- 2026-12-28, correção do `food()` (`relax_script.py 24`, seeds 101-124 até k130, job food_k130_24): 3.6.0 394,0 x 3.6.1 396,1, 0 mortes, 0 erros (diferença dentro do ruído).
- 2026-12-26, divisão de trabalho (`laborvalue.py`, `laborplan.py`, `laborscreen.py`; `LABOR` vazio = desligada): `room` (resto da fila pede só o que cabe no armazém) em 36 partidas de validação com replanejamento, custo 78,2 x 78,6 da base, melhor em 19/36; jogo novo, 8 seeds, 78,9 x 79,8 gatinhos. `lead` (1º item que empregos aceleram lidera) e `faith` (15% de sacerdotes quando falta fé) também sem ganho; `focus` (resto da fila quase ignorado) trava o jogo, removida. 0 mortes. A triagem de 20 saves no modelo indicava -4%; não se repetiu na validação. Jobs labor_*.
- 2026-12-26, filas por material e sobras (`queuevalue.py`, 4 seeds 400k ticks / 2 seeds do ano 200): gatinhos base 60,2/61,5; filas 60,0/61,5; 1ª regra de sobras 48,5/55,0 (gastava estoque reservado); corrigida 60,2/61,0; 0 mortes. Ano 200: ferro no máximo 38% do tempo, ciência 25%, minerais 15%.
- 2026-12-26, F1 3.3.2 (revertida; commits `4c7ecf7`, `4a8ed31`, revert `f6d1361`): previsão +50 treino mediana 1,1% p90 7,7% (200 saves), validação mediana 1,2% p90 10,7% (90 saves); gate fresh 41,25, late 61,0; 0 mortes. O ganho no treino não se repetiu na validação. Jobs f1p2*.
- 2026-12-25, liberar estoque segurado (`tools/harness/relax.py`, champion.plan, seeds 101-108, janela 25, núcleo Node): ano médio dos 130 = 408,8 sem a regra, 392,8 com fator 0,5 (melhor nas 8 seeds), 401,8 com fator 1; 0 mortes. No script desde a 3.3.0; o script real (`relax_script.py`, mesmas seeds) deu 392,8 contra 408,8, 0 mortes, e `gate.py` passou. O planner em segundo plano ainda avalia planos sem a regra.
- 2026-12-25, V3.5 veredito (`9d8547c`): gate late 61,5; fresh24 não repetido; paridade 0,0000%; previsão +50 em 90 saves válidos (ninguém parado após assumir): mediana 0,0%, p90 7,7% (sem `bad-idle`: 6,2%); `plannervalue` 20 saves: replan melhor em 15/20, extra vs busca longa mediana -4,1% p90 3,5%, 0 mortes; fallback sem Worker p95 2,1-3,2 ms; cliques A/B/C ok (1 save); navegador 60 min, maior bloco 24 ms. Jobs v35*.
- 2026-12-25, F0-F2 (V4, dev): gate late 61,5; fresh 42,75 (vagos 32,5); fresh24 406,1; paridade 0,0000%; previsão +50 mediana 0,0%, p90 7,8% (champion 6,2 / bad 12,5 / prestige 3,9); Worker p95 449 ms, bloco do script p95 31 ms; `plannervalue` 12 saves: replan 0/12 melhor que base, extra vs offline 0,0% — inválido: `req 0`, replanejamento não rodou. Fallback p95 7 ms (meta 4). `modelpredict` 1 morte no jogo. Runner: f2gate, f2obs, f2par, f2pred, f2events, f2time, f2browser, f2value.
- 2026-12-24, Fase 3: V3 3.0.0 (seguidor + plano campeão embutido, `tools/embed_plan.js`, `tools/harness/v3test.py`). 24 seeds 301-324: 406,1 médio, pior 420,5, 0 mortes; navegador seed 301: 411; reload y100 -1,0 / y250 +2,7 anos; gate só reprova `late` (52 vs 62,5); retomada de save de outra estratégia cresce devagar. Não liberado (loader inalterado).
- 2026-12-24, Fase 2 aprovada na rodada 1: busca 45 min (449k partidas); campeão 1923de chega a 130 no ano 408,9 (11 seeds 201-211, 0 mortes), best1 441,3 nas mesmas seeds; meta <= 420.
- 2026-12-24, Fase 0 (`fase0.py`, seeds 101-112, mesmo dia, Eldermass): plano 444,1 anos vs V2 667,0 (+222,9), 12/12, 0 mortes. APROVADA.
- 2026-12-24, protótipo do plano otimizado, só seed 1: ano 438 (janela 25) e 453 (janela 12) contra 640 da V2, 0 mortes; modelo previu 407. Fora do runner; detalhes em `CAMINHO_RAPIDO.md`.
- 2026-12-24, Fase 4 rodada 1: `faithShare` 0,05 -> 0,02 aplicado (0.18.1). 24 seeds novas: 663,5 vs 684,2 anos, 0 mortes.

- 2026-12-24, Fase 1 aprovada: sim.h corrigido (clearCutting/stripMining x1,3 e -2 felicidade; zebras falham 30% das trocas; ouro/cultura/fé com bônus de política/solar; catpower sem +900). Modelo/real (seeds 1,101,102): best1 453,0/453,4; mid1 599,1/597,5; mid2 544,4/529,7; mid3 483,5/485,5; lista V2 769/não chega; mesma ordem, 0 mortes.

## Wake 200 x ciclo 20: REPROVADO para triagem (2026-12-24, job `wake200ord`, b022a2b)
4 variantes x seeds 1-24, 0 mortes. Ano médio até 130 (ciclo 20 / wake 200): atual 664,1 / 670,2; farm30-dwell800 658,6 / 685,1; storage70-gain15 656,8 / 680,6; ships60 não chega.
Ordem trocada além do erro (atual x storage70: -7,3 no ciclo 20, +10,3 no wake). Wake 200 só separa variantes muito ruins.
Achado a confirmar em seeds novas: `storageShare`=0,7 + `minGain`=1,5 ganha 7,3 (+-3,8) anos da atual no ciclo 20.

## Rodada 1 (2026-12-24)
Todas as partidas: núcleo Node, do zero até 130 gatinhos, teto 800, eldermass=1. Anos = média do ano em que chega a 130.

Busca `race1` (`ka.py tune --core --race-seeds 3 8 16 --keep 5 2 --cycle-every 40`): 33 variantes, 168 partidas, 1,30 h, sem desclassificação por morte.
- Etapa 3 (16 seeds, ciclo 20): `faithShare`=0,02 664,4; `shipW`=2 670,2; atual 679,8.

Validação `val1` (`validate.py --set faithShare=0.02`, seeds 101-124, ciclo 20):
| | média | chegou a 130 | mortes |
|---|---|---|---|
| atual (0,05) | 684,2 | 23/24 | 0 |
| campeã (0,02) | 663,5 | 24/24 | 0 |
Diferença pareada: -20,8 anos (erro padrão 7,3); melhor em 20 seeds, pior em 4.
Referência do script antigo: 605,8 (outra medição); ainda faltam ~58 anos.

## Decisões técnicas
- `growthW`, `cultureW`, `sideDelay`, `storageSlack` estão nos DEFAULTS mas o script não os lê: fora da busca.
- Corrida reduzida (3/8/16 seeds em vez de 4/12/36) para caber na janela de 2 h.
- `shipW`=2 ficou em 2º e não foi combinado com a campeã: candidato para a próxima rodada.
