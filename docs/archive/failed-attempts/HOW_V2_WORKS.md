# Como o v2 funciona, simula e evolui

Retrato de `kittens-auto.js` **0.18.1** em 2026-12-24, por leitura do código (nenhum teste rodado). Se guia e código divergirem, vale o código. Números de linha envelhecem: use grep pelo nome da função.

## 0. Resumo

- **O que é:** userscript (Tampermonkey) que joga Kittens Game sozinho.
- **Objetivo:** minimizar **T(130)**, o ano em que a vila chega a 130 gatinhos, com **0 mortes**. Menor é melhor.
- **Como decide:** planejador guloso com modelo econômico (sem rede neural). Converte tudo em trabalho de gatinho e refaz o plano a cada 4 s.
- **Como medimos:** o código-fonte real do jogo roda em Node (integrador sem mudar o resultado). **Como evolui:** pessoa/IA desenha a estratégia por fases; busca automática ajusta 16 parâmetros.
- **Unidades:** 1 ano = 400 dias = 4000 ticks; 5 ticks = 1 s; ciclo do script = 20 ticks = 4 s.

Regras invioláveis: o script e os testes **nunca mutam o jogo para medir** (nada de "comprar para ver"); qualquer morte reprova a mudança; um job pesado por vez.

## 1. O script (`kittens-auto.js`)

### 1.1 Esqueleto

```
setInterval(4000 ms) → cycle() → plan = planejar()   só leitura: {actions, food, goal, key}
                               → agir(plan)          único ponto que altera o jogo
```

- `agir()` executa cada ação por `DO[a.type]`, com try/catch individual. O plano é recalculado do zero a cada ciclo.
- `zeroprobe.js` prova que `planejar()` não altera o jogo nem consome aleatórios.
- Config: `localStorage['kgAuto.settings.v2']` sobre `DEFAULTS`. **Vem com `enabled:false`.**
- Interface `window.kgAuto` (cycle, planejar, state, settings, logLines, mem). Com `KGA_MANUAL` não há timer; o simulador chama `cycle()` à mão.

### 1.2 Ordem de `planejar()`

Cada etapa reserva recursos num mapa `spent`; a seguinte só vê o que sobrou. Ordem: comida (`analyseFood`), tecnologias (`TECHS`), meta (`chooseGoal`), crafts e compras, fundições, empregos (`planJobs`), líder (`chooseLeader`).

### 1.3 Comida: a restrição que garante 0 mortes

`forecast()` simula o catnip pelo resto da estação e mais 5, com hipóteses pessimistas (vila cheia, fazendeiros sem habilidade, clima −0,15 após o ano 3). Reserva = maior entre `foodReserve` × capacidade e 200 ticks de consumo. Dela saem o mínimo de fazendeiros, `free` e `gate(extra)`. Nenhuma casa é comprada sem `gate`.

Se a taxa diverge mais de 1% da do jogo em dois ciclos seguidos, liga `veto` (nada de casas nem cadeias) até voltar a bater.

### 1.4 Preço em trabalho

`unitLabour_()` diz quantos **gatinho-ticks** custa cada recurso (grep no script para as fórmulas; catnip vale 0 porque é restrição). Acima da capacidade, `storageFor_()` soma o armazém mais barato que resolve.

### 1.5 Escolha da meta

```
chooseGoal = (sem veto && (chainStep || concreteStep || factoryStep || chain2Step || capStep))
             || chooseUpgrade || opção simples
```

1. **Cadeias** (à mão): moradia de armazéns até `ironwood` (`HOUSE_CHAIN`); depois metal, titânio, concreto, fábrica e ciência.
2. **`chooseUpgrade`** (coração econômico): `score = tempo economizado × peso / tempo para pagá-lo`; exige `score` > `minGain` (1,15). Para trocar a meta atual, a nova precisa superá-la em `switchMargin` (15%).
3. **Simples:** casa mais barata que passe na comida, celeiro, primeira mina/oficina/fundição, biblioteca.

### 1.6 Empregos e subsistemas

- **Empregos:** `planJobs()` dá fazendeiros mínimos, depois caçadores e sacerdotes (`faithShare`); o resto segue o **trabalho que falta** para a meta e a próxima tecnologia, com piso `scienceFloor`. Troca só após `jobDwell` ticks e se supera `jobDeadband`; emergência de comida ignora os dois. Gatinho ocioso sempre recebe emprego.
- **Frota:** lotes 0/+5/+25/+60/até `shipMax`. **Comércio:** zebras quando falta titânio, com `tradeReserve` do ouro preservado.
- **Políticas:** tradição → monarquia → fascismo. **Religião:** louva com fé ≥ 95%. Detalhe completo: `grep` no script.

### 1.7 Os 16 parâmetros ("genoma")

`foodReserve, farmerMax, jobDwell, jobDeadband, scienceFloor, faithShare, prodW, enablerW, luxW, noJobPrice, minGain, switchMargin, storageShare, shipW, shipMax, tradeReserve`. Valores em `DEFAULTS`; faixas em `SPACE` (`tools/harness/tune.py`).

**Mortos:** `growthW`, `cultureW`, `sideDelay`, `storageSlack` estão em `DEFAULTS`, mas nada os lê. Não gaste jogos com eles.

## 2. Como simulamos

### 2.1 Núcleo rápido (`tools/core/`)

`loadgame.js` carrega o código real de `../nuclear-unicorn/kittensgame` em Node, com DOM falso. `corerun.js` roda **uma partida por processo**: semeia RNG (mulberry32) → `KGA_MANUAL` → repete `integ.run(20 ticks); kgAuto.cycle()` → para em `--ticks`, `--stop-kittens` ou `--stop-when`. Mesma seed + mesmo script = mesma partida.

`integrate.js` é um **integrador por eventos**: entre fronteiras (dia, estação, recarga, gatinho novo, recurso perto de zero), um núcleo compilado; casos difíceis chamam `slow()` (tick completo). Mortes por fome passam sempre pelo código do jogo. Alvo: **igualdade com o tick a tick**. Desempenho: ~100–129 partidas/h com 11 processos.

### 2.2 Por que confiar

L0 tabelas do jogo · L1 preços/efeitos vs Chromium (24 estados, 1e-9) · L2 integrador vs tick a tick · L3/L4 vila/eventos · L5 ciclos gravados no navegador real · L6 pares A/B (ainda com opções do script **antigo**). `same_game.py` exige saves idênticos entre duas versões (use em toda otimização que "não muda nada").

### 2.3 Navegador real e portão

`kg.py` abre o jogo no Chrome via Playwright, sem rede externa. `gate.py` é o portão antes de jogar de verdade: seeds 1–4 até o ano 50 e 1–2 a partir do ano 200, contra `baselines.json` (tolerância 1,5 gatinho).
### 2.4 Comandos

```
node tools/core/corerun.js --ticks 8000 --seed 1 --fast-core
bash tools/runner/run.sh NOME "python tools/harness/seeds.py ..." --desc "o que testa"
bash tools/runner/wait.sh NOME --max 170 --lines 12
```

Baterias vão pela fila (`start_runner.bat` aberta pelo dono); resultado em `tools/runner/results/NOME.txt`. Use `--stop-when navigation|titanium|ironwood|concrete|k130` para não simular além do necessário.

## 3. Como o v2 evolui

Dois laços. **Quase todo o ganho veio do primeiro.**

### 3.1 Laço externo: estratégia por fases (humano + IA)

1. Rodar muitas seeds e localizar o gargalo pelos marcos (`seeds.py --detail/--timeline`).
2. Confirmar a mecânica no código-fonte e registrar em `GAME_KNOWLEDGE.md`.
3. Mudar a regra, com critério de pronto numérico escrito antes.
4. Validar em 20–24 seeds, 0 mortes; registrar em EXPERIMENTS/CHANGELOG, inclusive o que falhou.

| Etapa | Resultado |
|---|---|
| Fase 1 | 14 gatinhos no ano 50 |
| 2a → 2b → 2c-1 | 18 → 34 → 36,2 no ano 50 |
| 3b / 3c | templo, navegação (mediana ano 197), titânio (212–224), concreto |
| 3d | chega a 130 em 19/24 seeds, média 772,2 |
| 0.18.0 (ferro/carvão) | 24/24, média 678,6 |
| 0.18.1 (parâmetros, rodada 1) | 24/24, média **663,5** |
| Script antigo (meta a bater) | **605,8** (desvio 42,5) |

Médias de seeds diferentes: só compare números pareados.

### 3.2 Laço interno: busca de parâmetros

**a) Corrida — `race.py` (`ka.py tune --core`). Método em uso.** Atual ± um passo em cada gene (até 33 variantes), mesmas seeds; corte sucessivo (4 seeds → 9 → 12 seeds → 3 → 36 seeds). A atual nunca é cortada. Morte desqualifica; quem não chega a 130 vale 800. Triagem com ciclo 40; final com ciclo 20 (o real).

**b) Validação — `validate.py --set gene=valor`.** Obrigatória. Campeão contra o atual em **seeds nunca usadas** (101–124), pareado, ciclo 20. "Melhor" só com todas as partidas jogadas, sem morte, e média da diferença < −2 erros-padrão. Seeds já validadas deixam de ser inéditas.

**c) Busca em etapas — `tune.py`, modo padrão.** Base → varredura → combinação das direções boas → **mutação aleatória** dos 5 genes mais importantes.

**d) CMA-ES — `cmaes.py` (`ka.py tune --t130`).** Gaussiana sobre os 16 genes, população 12, conferência em seeds 11–14. **Nem c) nem d) rodaram de ponta a ponta com o v2.**

### 3.3 Exemplo: rodada 1

33 variantes, seeds 3 → 8 → 16, 168 partidas, 1,30 h. Vencedor: `faithShare` 0,05 → 0,02. Validação em 24 seeds novas: 663,5 contra 684,2, diferença **−20,8 ± 7,3** anos; melhor em 20, pior em 4; 0 mortes. Virou o padrão da 0.18.1. Candidatos seguintes: `shipW = 2`; `storageShare 0,7 + minGain 1,5` (−7,3 ± 3,8, abaixo do critério).

### 3.4 Regras estatísticas

- Sempre **pareado por seed**: o desvio entre partidas (~40 anos) engole efeitos de 5–20 anos.
- O melhor de 33 parece melhor do que é (maldição do vencedor): por isso a validação é separada.
- Atalho de triagem precisa preservar a **ordem** das variantes (`cycle_order.py`): `wake 200` foi rejeitado por isso.
- Não mude script nem `tools/core` no meio de uma corrida: a impressão digital muda e ela recomeça. (`tune.py`/`cmaes.py` não incluem `tools/core` na impressão digital; `race.py` inclui.)

## 4. Armadilhas e estado conhecido

- **`cmaes.py:37`:** o `mkdir` está dentro do comentário da linha; o primeiro salvamento deve falhar (visto na leitura, não executado).
- **`loader.user.js` ainda baixa o script antigo;** o v2 nunca foi testado no jogo real do dono.
- **Portão:** não rodou na 0.18.1. Na 0.18.0, a parte do zero falhou (28,0; mínimo 31) e a tardia passou (61,0). O v2 é otimizado para T(130), não para o ano 50.
- **Textos desatualizados:** CLAUDE.md ("esqueleto vazio"), cabeçalho do script ("Phase 3a"), ARCHITECTURE (replanejar a cada 100 ticks: é a cada ciclo), PERF_PROFILE (recomenda `wake`, rejeitado).

## 5. Por onde começar

`HANDOVER.md`, `GAME_KNOWLEDGE.md`, depois `planejar` → `chooseUpgrade` → `agir` no script. Antes de propor uma ideia, grep em `EXPERIMENTS.md`.
