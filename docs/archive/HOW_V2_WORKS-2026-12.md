# Como o v2 funciona, como simulamos e como o melhoramos

Guia técnico para um Opus 5.6 que nunca viu este projeto. Retrato de `kittens-auto.js` **0.18.1** em 2026-12-24, feito por leitura do código (nenhum teste foi rodado para escrevê-lo). Se o guia e o código divergirem, vale o código. Os números de linha envelhecem: use grep pelo nome da função.

## 0. Resumo

- **O que é:** um userscript (Tampermonkey) que joga Kittens Game sozinho.
- **Objetivo:** minimizar **T(130)**, o ano do jogo em que a vila chega a 130 gatinhos, com **0 mortes**. Menor é melhor.
- **Como decide:** não há rede neural nem lista fixa de compras. É um planejador guloso com modelo econômico: converte tudo em trabalho de gatinho, estima quanto tempo cada compra economiza até os 130 e refaz o plano inteiro a cada 4 s.
- **Como medimos:** o código-fonte real do jogo roda em Node, sem navegador, com um integrador que pula ticks sem mudar o resultado.
- **Como evolui:** uma pessoa/IA desenha a estratégia por fases; depois uma busca automática ajusta 16 parâmetros. A lógica não evolui sozinha.
- **Unidades:** 1 ano = 400 dias = 4000 ticks. 5 ticks = 1 s. Um ciclo do script = 20 ticks = 4 s.

Regras invioláveis: o script e os testes **nunca mutam o jogo para medir** (nada de "comprar para ver"); qualquer morte reprova a mudança; um job pesado por vez.

## 1. O script (`kittens-auto.js`)

### 1.1 Esqueleto

```
setInterval(4000 ms) → cycle() → plan = planejar()   só leitura, devolve {actions, food, goal, key}
                               → agir(plan)          único ponto que altera o jogo
```

- `planejar()` monta uma lista de ações descritivas. `agir()` executa cada uma por `DO[a.type]`, com try/catch individual: uma ação que falha não derruba as outras.
- O plano é recalculado do zero a cada ciclo. A memória entre ciclos é pequena: meta atual (`mem.goal`), lote de navios, última troca de empregos, divergência de comida.
- `once()`/`clearMemos()` guardam contas repetidas dentro de um plano. `zeroprobe.js` prova que `planejar()` não altera o jogo nem consome números aleatórios.
- Configuração: `localStorage['kgAuto.settings.v2']` é mesclado sobre `DEFAULTS`. **Vem com `enabled:false`.**
- Interface: `window.kgAuto = {VERSION, cycle, planejar, state, settings, logLines, mem}`. Com `KGA_MANUAL` não há timer, e o simulador chama `cycle()` à mão.

### 1.2 Ordem de `planejar()`

A ordem é a prioridade: cada etapa reserva recursos num mapa `spent`, e a seguinte só vê o que sobrou.

1. Comida (`analyseFood`), depois o valor de concreto, fascismo e frota.
2. Observar o céu; colher catnip à mão antes da primeira casa.
3. Tecnologias, em ordem fixa (`TECHS`): compra as que couberem; a primeira pendente vira `nextTech`.
4. Meta de construção/upgrade (`chooseGoal`), comprada se houver recursos e a comida permitir.
5. Crafts da meta (`planCrafts`), depois aço, equipamento, cultura, templo, navios, concreto, religião, comércio e caça.
6. Catnip livre vira madeira ou campos; fundições ligam/desligam conforme ouro, carvão e ferro.
7. Empregos (`planJobs`) e líder (`chooseLeader`).

### 1.3 Comida: a restrição que garante 0 mortes

`forecast()` simula o estoque de catnip pelo resto da estação atual e mais 5, com hipóteses pessimistas: vila cheia, fazendeiros sem habilidade, sem luxos, clima ruim (−0,15 após o ano 3). A reserva é o maior entre `foodReserve` × capacidade e 200 ticks de consumo.

Dela saem:

- o **mínimo de fazendeiros** (testa de 0 para cima até ficar seguro);
- `free`, o catnip que pode ser gasto;
- `gate(extra)`: "posso ter mais N gatinhos?", com no máximo `farmerMax` da vila na fazenda. Nenhuma casa é comprada sem passar aqui.

O modelo se confere: se sua taxa diverge mais de 1% da taxa do jogo em dois ciclos seguidos, liga `veto` (nada de casas nem cadeias) até voltar a bater.

### 1.4 Preço em trabalho: a moeda comum

`unitLabour_()` diz quantos **gatinho-ticks** custa uma unidade de cada recurso, o que permite comparar uma cabana com uma tecnologia.

| Recurso | Preço |
|---|---|
| Madeira, minério, ciência, carvão | 1 / produção de um trabalhador |
| Ferro | madeira + minério queimados / saída da fundição |
| Viga, laje, andaime | matéria-prima / (1 + bônus de craft) |
| Titânio | lajes gastas nas trocas com zebras / retorno esperado (cresce com navios) |
| Catnip e demais | 0 (a comida é tratada como restrição, não como preço) |

Quando o preço passa da capacidade, `storageFor_()` soma o custo do armazém mais barato que resolve. Depois de `mechanization`, ferro e carvão passam a custar pelo ritmo de construção, porque ali são eles o gargalo.

### 1.5 Escolha da meta

```
chooseGoal = (sem veto && (chainStep || concreteStep || factoryStep || chain2Step || capStep))
             || chooseUpgrade || opção simples
```

1. **Cadeias** (feitas à mão): sequências que destravam moradia, de armazéns até `ironwood` (`HOUSE_CHAIN`); depois metal e titânio; depois concreto, fábrica e capacidade de ciência.
2. **`chooseUpgrade`**, o coração econômico:
   - `houses_()` lista as casas mais baratas até 130; `timeLeft()` soma custo / trabalhadores disponíveis em cada população. É a estimativa de quanto falta.
   - Para cada upgrade: `score = tempo economizado × peso / tempo para pagá-lo`.
   - Exige `score` acima de `minGain` (1,15). Para largar a meta atual, a nova precisa superá-la em `switchMargin` (15%), o que evita vaivém.
3. **Simples:** a casa mais barata por gatinho que passe na comida, celeiro, primeira mina/oficina/fundição, biblioteca.

### 1.6 Empregos

`planJobs()` dá primeiro os fazendeiros mínimos, depois caçadores e sacerdotes (`faithShare`). O resto é repartido em proporção ao **trabalho que falta** para a meta e a próxima tecnologia, com piso `scienceFloor` para ciência. Só há troca se passaram `jobDwell` ticks e a mudança supera `jobDeadband`; emergência de comida ignora os dois. Gatinho ocioso sempre recebe emprego.

### 1.7 Subsistemas

- **Frota:** lotes de navios 0/+5/+25/+60/até `shipMax`, escolhidos por trabalho total, pois navios melhoram o titânio por troca.
- **Comércio:** zebras primeiro quando falta titânio, preservando `tradeReserve` do ouro.
- **Políticas:** tradição → monarquia → fascismo. **Religião:** compra quase tudo e louva com fé ≥ 95%.

### 1.8 Os 16 parâmetros ("genoma")

`foodReserve, farmerMax, jobDwell, jobDeadband, scienceFloor, faithShare, prodW, enablerW, luxW, noJobPrice, minGain, switchMargin, storageShare, shipW, shipMax, tradeReserve`. Valores em `DEFAULTS`; faixas e passos em `SPACE` (`tools/harness/tune.py`).

**Mortos:** `growthW`, `cultureW`, `sideDelay` e `storageSlack` existem em `DEFAULTS`, mas nada os lê. Não gaste jogos com eles.

## 2. Como simulamos partidas

### 2.1 O núcleo rápido (`tools/core/`)

Não reimplementamos o jogo: `loadgame.js` carrega os arquivos reais de `../nuclear-unicorn/kittensgame` em Node com um DOM falso. `corerun.js` roda **uma partida por processo**:

```
carrega jogo → semeia o RNG (mulberry32) → [save] → instala o script com KGA_MANUAL
→ repete: integ.run(20 ticks); kgAuto.cycle()
→ para em --ticks, --stop-kittens ou --stop-when → imprime uma linha JSON
```

Mesma seed + mesmo script = mesma partida. A seed controla clima, eventos, caça e trocas.

O ganho vem de `integrate.js`, um **integrador por eventos**: entre eventos, os recursos seguem um núcleo numérico plano e compilado; o segmento termina antes de cada fronteira (dia, estação, recarga de cache, gatinho novo, recurso perto de zero). Nos casos difíceis chama `slow()`, um tick completo com as funções do próprio jogo. Mortes por fome passam sempre pelo código do jogo. O alvo é **igualdade com o tick a tick**, não aproximação.

Desempenho: cerca de 100–129 partidas/h com 11 processos. O motor gasta 69–75% do tempo; o script, 22–29%. Perto de 11% dos ticks ainda são lentos, por madeira/minério perto de zero: é o próximo alvo.

### 2.2 Por que confiar nele

| Nível | Compara |
|---|---|
| L0 | tabelas extraídas do código do jogo |
| L1 | preços, efeitos e capacidades vs Chromium (24 estados, tolerância 1e-9) |
| L2 | integrador vs tick a tick |
| L3 / L4 | vila / estatística de eventos |
| L5 | reprodução de ciclos gravados no navegador real |
| L6 | pares A/B (ainda com opções do script **antigo**) |

`same_game.py` compara duas versões do código e exige saves idênticos: use-o em toda otimização que "não muda nada".

### 2.3 O navegador real

`kg.py` abre o jogo no Chrome via Playwright, sem rede externa e com o mesmo RNG. `gate.py` é o portão antes de jogar de verdade: seeds 1–4 do zero até o ano 50 e seeds 1–2 a partir do ano 200, comparadas com `baselines.json` (tolerância 1,5 gatinho). O `--sim` do `kg.py` é um simulador antigo por saltos; serve só para triagem.

### 2.4 Comandos

Rápido, uma seed, direto:

```
node tools/core/corerun.js --ticks 8000 --seed 1 --fast-core
```

Qualquer bateria vai pela fila, com a janela `start_runner.bat` aberta pelo dono:

```
bash tools/runner/run.sh NOME "python tools/harness/seeds.py ..." --desc "o que testa"
bash tools/runner/wait.sh NOME --max 170 --lines 12
```

O resultado fica em `tools/runner/results/NOME.txt`. Use `--stop-when navigation|titanium|ironwood|concrete|k130` para não simular além do necessário.

## 3. Como o v2 evolui

São dois laços. **Quase todo o ganho veio do primeiro.**

### 3.1 Laço externo: estratégia por fases (humano + IA)

1. Rodar muitas seeds e localizar o gargalo pelos marcos (`seeds.py --detail/--timeline`).
2. Confirmar a mecânica no código-fonte do jogo e registrar em `GAME_KNOWLEDGE.md`.
3. Mudar a regra, com um critério de pronto numérico escrito antes.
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

As médias vêm de conjuntos de seeds diferentes; só compare de fato números pareados.

### 3.2 Laço interno: busca de parâmetros

**a) Corrida — `race.py` (`ka.py tune --core`). O método em uso.** Cria a configuração atual mais um passo para baixo e um para cima em cada gene (até 33 variantes). Todas jogam as mesmas seeds, e o corte é sucessivo (padrão: 4 seeds → ficam 9 → 12 seeds → ficam 3 → 36 seeds). A atual nunca é cortada, pois é a referência. Morte desqualifica; quem não chega a 130 vale 800. A triagem usa ciclo 40 (mais barato); a etapa final, ciclo 20 (o real). É retomável.

**b) Validação — `validate.py --set gene=valor`.** Obrigatória. O campeão enfrenta o atual em **seeds nunca usadas** (101–124), pareado, ciclo 20. Só é "melhor" com todas as partidas jogadas, sem morte nem partida incompleta, e média da diferença < −2 erros-padrão. Seeds já usadas para validar deixam de ser inéditas: troque-as na próxima rodada.

**c) Busca em etapas — `tune.py`, modo padrão.** O processo mais "evolutivo" no sentido clássico: base → varredura de cada gene → combinação das direções boas → **mutação aleatória** dos 5 genes mais importantes, com pais sorteados entre os melhores e conferência em seeds separadas.

**d) CMA-ES — `cmaes.py` (`ka.py tune --t130`).** Evolui uma distribuição gaussiana sobre os 16 genes: população 12, 3 seeds rotativas por geração, conferência em seeds 11–14. Captaria interações entre genes, que a corrida (um gene por vez) não vê. **Nem c) nem d) rodaram de ponta a ponta com o v2.**

### 3.3 Exemplo completo: rodada 1

33 variantes, seeds 3 → 8 → 16 (ficam 5 e 2), 168 partidas, 1,30 h. Vencedor: `faithShare` 0,05 → 0,02. Validação em 24 seeds novas: 663,5 contra 684,2, diferença **−20,8 ± 7,3** anos; melhor em 20, pior em 4; 0 mortes. Virou o padrão da 0.18.1.

Próximos candidatos: `shipW = 2` (segundo lugar) e `storageShare 0,7 + minGain 1,5` (−7,3 ± 3,8 nas seeds 1–24, ainda abaixo do critério).

### 3.4 Regras estatísticas

- Sempre **pareado por seed**: o desvio entre partidas (~40 anos) engole efeitos de 5–20 anos.
- O melhor de 33 parece melhor do que é (maldição do vencedor). Por isso a validação é separada.
- Um atalho de triagem precisa preservar a **ordem** das variantes (`cycle_order.py`). O `wake 200` foi rejeitado por isso: uma variante 7,3 anos melhor no ciclo 20 aparecia 10,3 pior.
- Não mude script nem `tools/core` no meio de uma corrida: a impressão digital muda e ela recomeça.

## 4. Armadilhas e estado conhecido

- **`cmaes.py:37` tem um defeito:** o `mkdir` está dentro do comentário da linha. A pasta não é criada, então o primeiro salvamento deve falhar (visto na leitura, não executado).
- **Impressão digital:** a de `tune.py`/`cmaes.py` não inclui `tools/core`; a de `race.py` inclui. Após mudar o motor, não reaproveite o estado das duas primeiras.
- **`loader.user.js` ainda baixa o script antigo.** O v2 nunca foi testado no jogo real do dono.
- **Portão:** não rodou na 0.18.1. Na 0.18.0, a parte do zero falhou (28,0; mínimo 31) e a tardia passou (61,0). O v2 é otimizado para T(130), não para o ano 50.
- **Textos desatualizados:** o CLAUDE.md chama o script de "esqueleto vazio" e diz que o espaço de busca está vazio; o cabeçalho do script diz "Phase 3a"; o ARCHITECTURE fala em replanejar a cada 100 ticks, mas é a cada ciclo; o PERF_PROFILE recomenda o `wake`, já rejeitado.

## 5. Por onde começar a ler

1. `HANDOVER.md` (próximo passo) e `GAME_KNOWLEDGE.md` (mecânicas).
2. No script: `planejar` → `analyseFood` → `unitLabour_` → `chooseUpgrade` → `planJobs` → `agir`.
3. `tools/core/corerun.js`, depois `integrate.js`.
4. `tools/harness/race.py` e `validate.py`.
5. `EXPERIMENTS.md`, por grep, antes de propor uma ideia: ela pode já ter sido rejeitada.
