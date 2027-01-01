# Matriz: feature x lugar (2026-12-31)

Feita por leitura do código no commit `191ae98`; nenhum teste foi rodado. `S:` = `kittens-auto.js`, `M:` = `tools/model/model.js`, `PL:` = `tools/model/planner.js`, `C:` = `tools/harness/campaign.js`, `J:` = jogo-fonte.

**Regra de "pronta" (do plano original):** o modelo simula, o planner escolhe, o script executa. Aqui entra uma quarta coluna: **provada**, isto é, aconteceu sozinha no motor real do jogo em Node. Uma célula só vira SIM com arquivo:linha ou nome do job.

## 1. Necessário até a Renaissance

| Feature | Modelo simula | Planner escolhe | Script executa | Provada no motor real |
|---|---|---|---|---|
| Construções, ciências, oficina, craft | SIM | SIM | SIM (S:208-261) | SIM, até 130 |
| Praise | PARCIAL: só o excesso de fé vira worship | regra fixa | SIM, com fé ≥98% (S:3366) | SIM |
| Adore para ganhar TT | SIM, regra `tt` (reset.js:98-101) | regra fixa | **NÃO**: S:401 só faz Adore se o bônus solar se recuperar em 1 ano; não olha o preço do TT | NÃO |
| Transcend | SIM (M:679) | regra fixa | SIM, feito na 3.11.0 (closeRun, S:421-431) | sem prova encontrada |
| Fecho da partida (Praise, Adore, Transcend) | PARCIAL (PLAN.md:58 faz Transcend antes do Adore) | NÃO | **SIM, feito na 3.11.0** (closeRun) | SIM, job t09_m1 |
| Reset | SIM (reset.js `carry`/`afterReset`) | só conselho | **SIM** (script reseta sozinho ao atingir a meta 130/170/220/320; chave `autoReset` desligada por padrão, script 3.12.0; SIM, job t04_jornada) | SIM: `corerun.js --reset-out`, teste `tools/harness/resetrun.py`; SIM, job t09_m1 (inclui auto-reset) |
| Comprar Metaphysics | SIM (`k:`, M:705-713, 1121) | **NÃO** (PL só se a ciência já estiver pesquisada; `campaign.js` usa agenda fixa; `runplan.js` as exclui) | SIM, feito na 3.15.0 (buyPerks, kittens-auto.js:431) | SIM, job t09_m1; save de teste (`t07_perks`) |
| Queimar paragon | SIM na campanha (C:66, 197) | agenda fixa | SIM | NÃO |
| Foguete, missões, Moon Outpost, ciência Metaphysics | SIM (M:379-388) | PARCIAL, com `fullPlan` | SIM até Moon Mission com a chave Moon (3.13.0; ciência Metaphysics ainda fora) | SIM, job t05b_moon 3/3, 0 mortes; SIM, job t09_m1 (Lua) |
| Botão Moon (preparo de óleo, brocas, calcinadoras) | SIM | lista fixa | PARCIAL (S:709-734): para antes do foguete | 97 anos (mediana) só do preparo |
| Decidir depois de 130 gatinhos | SIM | **NÃO**: meta fixa `gatinhos: 130` (PL:146-162); acima disso o custo é ~0 | NÃO | NÃO |
| Dar valor a worship e TT | SIM (`runScore`, `tools/model/model.js`) | SIM (`evaluation`, `tools/model/planner.js`, 3.18.0) | NÃO | NÃO |
| Trocas com zebras (titânio) | SIM (M:1276-1298) | regra fixa | SIM (S:3368-3407) | SIM |
| Outras trocas e exploradores | SIM | só com `fullPlan` | PARCIAL (S:3229-3247, só com `params.races`) | NÃO |
| Embaixadas | SIM (M:836-884) | só com `fullPlan` | SIM (`em`, S:208-261) | só em "Observe only" |
| Caça | SIM | regra fixa | SIM | SIM |
| Reserva de ouro (Solar Revolution) | **DIVERGE**: modelo compra no ano 45, motor no 339 (partida 3) | NÃO | gasta o ouro em trocas (S:3391, 3234) | conserto tentado e rejeitado |
| Empregos | SIM | PARCIAL (item 12: 0,02% de ganho) | regra fixa S:3436 | SIM |
| Padres | opção desligada (`priests:false`, M:71) | NÃO | **1 fixo** | SIM, com 1 |
| Líder e promoção | NÃO (GAME_KNOWLEDGE:231) | NÃO | SIM (S:3212-3226) | SIM |
| Festival | só lê o que veio no save (M:427) | NÃO | **NÃO**, só lê (S:321) | NÃO |
| Megalomania, Adjustment Bureau, Anachronomancy | SIM (gen.js:67-74) | fora da agenda C | NÃO | NÃO |
| Várias partidas seguidas | SIM (`campaign.js`) | agenda fixa | NÃO | SIM (`tools/harness/jornada.py`, t02_j130 6/6) |

## 2. Não necessário até a Renaissance

Unicórnios e zigurate, Cryptotheology, pactos, leviatãs (feed elders), estilhaçar/refinar cristais do tempo, desafios, resto do espaço. Parte já está no modelo; no script são chaves sem efeito. Ficam na segunda leva, como no plano original (BACKLOG item 4). Nenhum aparece na cadeia de compras da quest.

## 3. Fatos do jogo que mandam na quest

- **Perk só com a ciência Metaphysics pesquisada na partida atual** (J: prestige.js:616-635). Ela custa 5 unobtainium + 55 mil de ciência (science.js:276). Logo, toda partida que compra perk precisa do Moon Outpost, inclusive a 2.
- **Cadeia:** engeneering (nome na tela: Enlightenment) → goldenRatio → divineProportion → vitruvianFeline → renaissance; chronomancy → astromancy e anachronomancy.
- **Queimar** move todo o paragon em mãos para a reserva, 1 para 1 (game.js:5460-5462).
- **Festival:** exige Drama; 1.500 catpower, 5.000 cultura, 2.500 parchment por ano; +30 de felicidade e chegada de gatinhos em dobro (village.js:410, 999, 1131, 5528).
- **Adore** usa (TT+1)² e **Transcend** cobra em epiphany (religion.js:1648-1671). Worship necessário, calculado pela fórmula, sem sobra de epiphany e fazendo Adore no TT atual (multiplicador 1,01):

| TT | 0→1 | 1→2 | 2→3 | 3→4 | 4→5 | 5→6 | 6→7 |
|---|---|---|---|---|---|---|---|
| Worship | 12 mil | 12 mil | 26 mil | 90 mil | 396 mil | 1,97 milhão | 10,6 milhões |

## 4. Diferença modelo x motor real

| Partida | Modelo | Motor real | Observação |
|---|---|---|---|
| 1 (130) | 390 | 378,5 (média de 24) | modelo 3% pessimista |
| 2 (170) | 636 | 775,6 | +22%, uma partida só |
| 3 (200) | 365,4 | 475 | +30%, uma partida só |

As partidas 2 e 3 foram sem compra de Metaphysics e sem Lua.

## 5. Como manter

Quem muda uma célula cola a prova na mesma linha e no mesmo commit. "Feito no modelo" preenche só a coluna do modelo.
