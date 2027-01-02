# Conhecimento do Kittens Game

Fatos do jogo, achados empíricos e o contrato externo. O plano atual está em `docs/PROPOSTA_V4.md`.
Partes: **A** mecânicas (A2 = números conferidos no código em 2026-12-23), **B** achados de estratégia, **C** contrato externo, testes e pegadinhas da API.
Código do jogo (fonte da verdade): `../nuclear-unicorn/kittensgame`. Confira lá antes de confiar neste texto ou no wiki.

## Resumo
- **Comida é o risco.** O inverno pode render só 0.10x nos campos; o primeiro tick de fome já pode matar. Decidir antes de comprar a casa (A2, "Clima" e "Previsão de catnip").
- Sem luxos, a vila para de ganhar produção por volta de 27-28 gatinhos (A2, "Felicidade e trabalho").
- Maiores alavancas: Concrete Huts, primeira Factory e Fascism; planejar a cadeia inteira (B, "Alavancas grandes").
- Titânio vem das Zebras e cresce ao quadrado até 243 navios: avaliar lotes inteiros (A2, "Trocas e caça").
- Armazém demais atrasa (B, "Armazenamento").
- Diferenças de 20-30 anos com poucas seeds são ruído (B, "Armadilhas de métricas").
- Antes de programar: C, "Contrato externo" e "Pegadinhas da API".

## Objetivo (decisão do dono)
- Meta da campanha (2027-01-02): a Quest de Metaphysics, Runs 1 a 7+, com **0 mortes**. Detalhes em `docs/PROPOSTA_V4.md`.
- **T(130)** é marco e teste de regressão. Gatinhos ou tecnologias em anos intermediários são só sinais.
- Run 1 (130 gatinhos, >= 60 paragon). Auto-reset desligado por padrão no jogo real, ligado nas simulações. Stained Glass é pulado por padrão (opção para comprar). Basilica: permitida quando serve à cultura.
- Poluição ligada e desligada devem funcionar.

## A. Mecânicas

### Tempo
- 5 ticks/s reais; 10 ticks/dia; 100 dias/estação; 4 estações = 4000 ticks/ano.
- Caches de efeitos atualizam a cada 5 ticks e após compras. Aceleração de tempo muda só o calendário, não a produção.
- **Data real importa:** de 15 a 31 de dezembro o jogo do navegador dá um presente grátis (Eldermass, +10 de felicidade). Medições feitas nessa janela não são comparáveis com outras datas.

### Comida e mortes
- Catnip/tick = (campos × clima da estação + trabalho dos farmers × (1+bônus de job)) × multiplicadores globais (ratios, religião, paragon, poluição) + produção automática.
- **Inverno = 0.25x só nos campos, ou 0.10x se for frio** (ver A2, "Clima"). Farmers rendem igual o ano todo. Primavera = 1.5x nos campos. Campo base 0.125/tick.
- Cada gatinho come 0.85 catnip/tick. Em 10 anos, ~400k comidos contra ~85k gastos no resto: o início é uma economia de COMIDA (cerca de metade da vila planta).
- Fome: se catnip + produção < 0, morre no máximo 1 gatinho a cada 5 s; a vila não cresce enquanto passa fome. O contador real é `game.deadKittens`.
- **Mortes no ano 0** são o risco clássico: numa partida nova, reagindo só a cada 20 ticks, observou-se ~6 gatinhos mortos no ano 0 (primeiro inverno). Verifique mortes sempre, em todas as seeds.

### Felicidade
- Acima de 5 gatinhos, cada um tira ~2% (0.58 de felicidade com 26) e isso multiplica toda a produção de job. Superlotação também penaliza.
- Cada recurso raro/luxo com estoque > 0 dá +10%. Unicórnios não são consumidos. Furs: -0.01/tick por gatinho; spice: 0.001.
- Luxo não é barato cedo: com 25-30 gatinhos, ~7-9 hunters só pagam os +10% sem upgrades de caça.

### Poluição e consumo
- Há níveis de poluição: reduz catnip (razão negativa), tira felicidade e atrasa a chegada de gatinhos. Fábricas, calciners, reatores etc. emitem.
- Smelter consome 0.05 wood + 0.1 minerals/tick: nunca cedo sem necessidade. Desligar consumidor é melhor que vender.
- Factory usa 2 de energia. Refinar (100 catnip = 1 wood) ajuda só no começo.

### Moradia
- Preço do hut cresce x2.5 (hut #6 = 488 wood, #7 = 1220): wood é o gargalo (~2.8k wood em 10 anos).
- Log House exige Construction (1300 science). Mansion = 25 titanium + 185 slab + 75 steel (Architecture).
- Upgrades que reduzem a razão de preço do hut: Ironwood Huts (-0.5; 15k wood, 3k iron, 30k science), **Concrete Huts** (-0.30; 3000 titanium, 125k science, 45 concrete), Unobtainium (-0.25), Eludium (-0.1).

### Cadeias de desbloqueio
- **Fascism** (log houses -50% de custo, zera a infelicidade por gatinho; custa 15000 culture) exige: (Monarchy OU Autocracy) E pelo menos 1 **Factory**. Bloqueia Liberalism e Communism. Republic bloqueia Monarchy, Autocracy e Fascism.
- Políticas: Writing libera Liberty/Tradition; Tradition libera Monarchy e Autocracy (Liberty libera Autocracy e Republic). Civil Service fica antes na árvore (libera Currency e os líderes), não libera Monarchy diretamente.
- **Factory** vem de Mechanization (115k science + 45 blueprints). Preço 2000 titanium + 2500 plate + 15 concrete, razão 1.15.
- Uma única Factory, só como chave do Fascism, costuma valer muito.
- Uma tecnologia é liberada por QUALQUER um dos seus pré-requisitos que a lista.
- Electricity: 75k science + 85 compendiums. Biology: 85k + 100. Industrialization: 100k + 25 blueprints. Geodesy: 250 titanium, 90k science, 500 starchart, Archeology.
- Solar/fé: comprar upgrades de religião ao liberar; Transcendence em 125k faith, depois Solar Chant, Golden Spire, Sun Altar. No reset a ordem é Transcend -> Adore -> Praise.

### Comércio, navios e titânio
- Primeira raça aparece no ano 20; explorar custa 1000 catpower. Cada troca: 50 catpower + 15 gold + o preço da raça.
- Exploradores (1000 catpower): sorteio entre lizards/sharks/griffins; o modelo (`ex:um`, só com fullPlan) só envia quando a raça é certa (nagas/zebras/spiders/dragons pela condição, ou a última das três); o que as zebras liberam (caravanserai, políticas) não é modelado.
- Ouro antes das Zebras vem só de smelters com Gold Ore (0.001/tick cada). Rodar smelter só por ouro dá prejuízo.
- **Zebras são a fonte de titânio da run 1.** Exigem >= 1 trade ship; compram 50 slabs; standing -0.3.
- Titânio por troca: chance 15% + 0.35% por navio; quantidade (1.5 + 0.03 × navios) × volume de troca.
- Ship = 25 starchart + 150 plate + 100 scaffold (Navigation). Com Cargo Ships, também aumenta o armazenamento dos harbors (retornos decrescentes, limite 2.25). Spiders: 100 navios + 125k de science máxima.
- Lizards: 1000 minerals -> ~500 wood (melhor no verão, +35%). Griffins: 500 wood -> ~250 iron (15% de falha). Sharks: 100 iron -> catnip.

### Ciência, cultura e armazenamento
- **Compendium:** cada um guardado dá +10 de teto de science, limitado ao teto dado pelos prédios (no máximo dobra). Custa 9000 science + 55 manuscripts: só vale quando os compendiums já são necessários.
- Manuscripts aumentam o teto de culture com retornos decrescentes (~sqrt(200 × quantidade)). Tradition dobra esse armazenamento.
- Science máxima: Library 250 (+observatories com Titanium Mirrors), Academy 500, Observatory 1000 (1500 com Astrolabe), Temple 400 (+Scholasticism), Biolab 1500.
- Culture máxima: Library 10, Academy 25, Amphitheatre 50, Chapel 200, Temple 75 (só com Basilica), Ziggurat +8% sobre tudo. Basilica exige worship >= 10000; Ziggurat exige megaliths.
- Culture não tem renda até haver amphitheatre/temple/chapel; amphitheatre precisa de parchment (furs).
- Chegar a 15000 culture só com prédios é caríssimo (centenas de anos de trabalho da vila): planeje.
- Só dão bônus por estarem guardados: compendium, manuscript, tanker (+500 oil), ship (harbors). Os demais craftáveis são apenas ingredientes.
- Blueprint = 25000 science + 25 compendiums. Megalith = 25 beam + 50 slab + 5 plate.

### Retornos decrescentes
- O jogo usa duas curvas (`getLimitedDR` com limite; `getUnlimitedDR` tipo raiz quadrada). Vários bônus (harbors por navio, teto por manuscript, paragon, poluição) passam por elas: calcule com a função do jogo, não com regra linear.
- Preços de prédios crescem exponencialmente (razões 1.15, 2.5 etc.).

## A2. Números conferidos no código (2026-12-23)

### Clima (`calendar.js`, `getWeatherMod`)
- Depois do ano 3, cada estação nova tem 17.5% de chance de ser fria (-0.15) e 17.5% de ser quente (+0.15). Soma no modificador da estação e só afeta catnip.
- **Pior inverno = 0.10x.** Piores outras estações: primavera 1.35, verão e outono 0.85. Planeje sempre com o frio.
- Com Communism, inverno frio zera os campos.

### Previsão de catnip
- `calcResourcePerTick(res, estação)` **ignora a estação pedida** e usa o clima atual: não serve para prever o inverno.
- Conta fechada, só com leituras baratas (E = `game.getEffect`):
  1. `E(catnipPerTickBase) × clima + village.getResProduction().catnip × (1 + E(catnipJobRatio))`
  2. multiplicar por `1 +` cada um: `E(catnipGlobalRatio)`, `E(catnipRatio)`, `E(catnipRatioReligion)`, `E(catnipSuperRatio)`, `prestige.getParagonProductionRatio()`, `bld.pollutionEffects.catnipPollutionRatio`, Solar Revolution (× `1 + solarRevolutionPollution`), `getCMBRBonus()`
  3. somar `E(catnipPerTickProd) + E(catnipPerTick)` e o consumo dos gatinhos (negativo)
- Bateu com o jogo em 5 saves (anos 50, 100, 200, 300, 600). Ficaram de fora espaço, steamworks e ciclos: inclua se passarem a existir.
- Mesmos saves, saldo na primavera -> inverno normal -> inverno frio, com os farmers da hora: y50 +12.6 -> -4.9 -> -7.0; y300 +13.9 -> -8.8 -> -11.5; y600 (primavera fria) +14.8 -> -6.2 -> -9.1.

### Consumo, fome e crescimento
- Acima de 100% de felicidade o consumo sobe: × `1 + (felicidade - 1) × (1 + catnipDemandWorkerRatioGlobal) × (1 - livres/gatinhos)`. Pasture reduz a demanda em 0.5% cada.
- Luxos por gatinho por tick: furs 0.01, ivory 0.007, spice 0.001. Stoicism corta metade.
- A espera entre mortes (25 ticks) começa zerada: **o primeiro tick de fome já pode matar**.
- Vaga livre enche a 0.01 gatinho/tick (1 a cada 100 ticks); festival dobra, poluição atrasa.
- Farmer sem bônus rende 1 catnip/tick × felicidade e come 0.85: **abaixo de 85% de felicidade não se sustenta**. A proteção tem de agir antes de comprar a casa.

### Felicidade e trabalho
- 100 - 2 × (gatinhos - 5) × (1 + unhappinessRatio) + efeitos + 10 por recurso não comum em estoque + 30 no festival - 2 por gatinho sem casa. Mínimo 25%.
- Sem luxos, o trabalho total da vila (n × felicidade) **tem pico em ~27-28 gatinhos**: dali em diante mais gente sem felicidade não produz mais.
- Bônus de habilidade por experiência: <100 0; <500 1.25%; <1200 2.5%; <2500 4.5%; <5000 7.5%; <9000 12.5%; acima 18.75%. Ganha 0.01/tick no emprego atual (100 = 2.5 anos) e esquece as outras a 0.001/tick.
- Líder de rank 0 não multiplica; rank r: (r + 1) / 1.4 (Autocracy dobra). Theocracy derruba líder com o emprego errado.
- Emprego acima do limite é esvaziado pelo próprio jogo. Limite de engineers = número de Factories.

### Preços
- `preço = val × razão^(quantidade) × (1 - reduções)`. Reduções passam por `getLimitedDR`: os primeiros 75% do limite valem inteiros, o resto rende cada vez menos.
- Razão do hut com os quatro upgrades, em ordem: 2.5 -> 2.0 -> 1.7 -> 1.45 -> ~1.35. Poluição alta encarece huts: conta como `nível - 8` huts a mais.
- Hut 5 wood, +2 gatinhos. Log House 200 wood + 250 minerals, 1.15, +1. Mansion 1.15, +1. Campo 10 catnip, 1.12.
- Barn 50 wood, 1.75: catnip +5000, wood +200, minerals +250, coal +60, iron +50, titanium +2, gold +10.
- Warehouse 1.5 beam + 2 slab, 1.15: wood +150, minerals +200, coal +30, iron +25, titanium +10, gold +5; catnip só com Silos (+750).
- Harbor 50 slab + 75 plate + 5 scaffold, 1.15: catnip +2500, wood +700, minerals +950, coal +100, iron +150. Os tetos ainda recebem multiplicadores de upgrades.

### Políticas (custo em culture, salvo indicação; não encarecem entre si fora do desafio Pacifism)
| Política | Custo | Efeito e bloqueios |
|---|---|---|
| Tradition / Liberty | 150 | excludentes. Tradition: manuscript por 20 parchment + 300 culture. Liberty: +1 gatinho |
| Monarchy | 1500 | ouro -10%, traço do líder × 1.95; bloqueia Autocracy, Republic, Communism |
| Republic | 1500 | bloqueia Fascism |
| Diplomacy | 1600 | -5 catpower por troca; bloqueia Isolationism |
| Stoicism | 2500 | metade do luxo; bloqueia Epicurianism; libera Mysticism, Rationality |
| Mysticism | 3000 | +5% culture e fé; bloqueia Rationality |
| Environmentalism | 2000 | +3 felicidade |
| Clear Cutting | 2000 **science** | +30% wood, -2 felicidade, +5% poluição; bloqueia Strip Mining e Environmentalism |
| Strip Mining | 2000 **science** | +30% minerals, -2 felicidade, +5% poluição |
| Fascism | 15000 | log house -50%, sem infelicidade por gatinho |

### Trocas e caça
- Titânio por troca bem-sucedida: 0.225 sem navios, 2.25 com 100, ~8.8 com 243 (a chance chega a 100%). **Cresce ao quadrado até 243 navios e em linha reta depois**; ajuda a explicar por que lotes parciais perdem.
- Não muda com estação, `tradeRatio` nem com o bônus de 1.25. O volume de troca multiplica também o preço em slabs.
- Zebras também dão iron 300 (verão +15%, inverno -20%) e plate 2 (65% de chance). Qualquer troca: ~35% spice, ~10% blueprint.
- Standing negativo = chance de a troca falhar; positivo = chance de bônus.
- Caça (100 catpower menos desconto), média por saída: furs 40 + 32.5 × hunterRatio; ivory em 45% das saídas, 25 + 20 × hunterRatio; unicórnio 5%.

## B. Achados empíricos de estratégia
Medidos com uma automação anterior. São pistas, não leis.

### Ordem e prioridades
- Início: coletar + campos + refinar até lenhadores superarem o refino. Farmers no mínimo que mantém catnip levemente positivo, com reserva cheia para o inverno. Depois do início, não refinar.
- Portão de moradia por equilíbrio anual de comida (saldo do ano + déficit do inverno cabe no estoque), não pela previsão de estoque: essa travava a expansão logo após o inverno.
- Pesquisa morre de fome se nunca vira prioridade: garanta scholars.
- Trabalhadores não devem pular de job o tempo todo (tempo mínimo, zona morta, suavização).
- Ouro primeiro para trocas com Zebras. Festivais são caros demais na primeira run.
- Políticas que funcionaram: Tradition, Monarchy, Diplomacy, Stoicism (metade da demanda de luxo), Clear Cutting, Mysticism, Fascism. Nomear líder (traço wise) após Civil Service ajudou (~-20 anos, só em simulação).
- Praise quando bloqueado: só se o outro preço demora mais que reencher a fé; efeito nulo na prática.

### Alavancas grandes (maiores ganhos de T(130))
- Sondagem no ano 150: folga enorme. Antecipar Architecture, Concrete Huts e a cadeia do Fascism valia milhares de anos estimados. No ano 250 a folga já é pequena (dezenas de anos).
- Construir a primeira Factory + investir no teto de cultura/ciência para o Fascism + guardar para os huts: T(130) médio ~604 contra ~742 sem.
- Planejar a cadeia inteira de um marco (e não só o próximo item): ~-20 anos, ruidoso.
- Precificar recursos sem job (compendium, blueprint etc.) pelo tempo de renda deles: sem isso há um muro depois de Industrialization (anular esse preço custou +90 anos).
- Escolher o próximo alvo pelo "quanto o T(130) cai se isso estiver pronto agora" foi muito melhor que por ordem fixa de tempo de espera (+190 anos sem isso).

### Armazenamento: não superinvestir
- Sem limite de quantidade, mas com orçamento de trabalho: ciência pode exigir dezenas de observatories (100k science ~ 32 anos de trabalho da vila por gatinho extra).
- Cortar pela metade o orçamento de trabalho gasto em armazenamento: -42 anos (só no simulador, melhor de 26 variantes, não confirmado no jogo real). Reduzir a fatia para metas secundárias: -34 anos (idem).
- Desligar a compra de "reforços" de armazenamento (craftáveis guardados como teto) pareceu 32-38 anos mais rápido (~2 erros padrão): suspeite deles.
- Ofícios que consomem o próprio recurso que armazenam (manuscript->culture, compendium->science) só quando o item é necessário.

### Navios: efeito não monotônico
- Sondagem no ano 250 (101 navios): +10 navios = +10 anos, +50 = **-662 anos** (prejuízo), +150 = +46 anos. Lotes pequenos ou médios podem atrapalhar; avalie o lote inteiro.
- Valorizar demais o ganho dos navios leva a excesso e poucas mansions. >= 150 navios no ano 400 com ~17 mansions deu +17 gatinhos no ano 450. Sobras de starchart/plate/scaffold limitam: subir só o teto de navios não muda nada.

### Armadilhas de métricas
- Gatinhos em y100/y200 **não** preveem T(130).
- Menos tempo ocioso não significa mais rápido (duas melhorias de ociosidade pioraram ~+20 anos).
- Mais tecnologias no ano X pode custar gatinhos e ainda assim adiantar T(130) (ou o contrário).
- Ruído entre seeds: desvio de ~40-50 anos no T(130). Diferenças de ~20-30 anos com poucas seeds são ruído; efeitos pequenos pedem ~50 seeds.
- O vencedor de uma busca com muitas variantes está inflado por viés de seleção: confirme em seeds novas e no jogo real.
- Simulador rápido exagerou ganhos (~2x) em ajuste de pesos: simulação é triagem, o jogo real decide.
- Censurar em y800 (partida que não chega a 130) só confirma a ordem, não o tamanho do efeito.
- Intervalo de reação: de 20 para 100 ticks "melhorou" no simulador (607 -> 595 anos, 0 mortes), mas no jogo real piorou +18 anos (n=6). Agir só quando um evento "acorda" a automação deu 2-3x de velocidade mas mudou o T(130) em -22 a -36 anos: não é equivalente.
- Urânio para a Moon Outpost (t06_meta3): dragões dão ~1,8 urânio por 250 titânio + 15 ouro, lento demais (ouro falta). 1 accelerator faz ~15/ano e enche o armazém. O jogo deixa o reator desligado quando é construído sem urânio: precisa ligar.

## C. Contrato externo (simulador, testes e Tampermonkey)

### Entrega
- Um único script `kittens-auto.js`, injetado na página do jogo por `loader.user.js` (que baixa do repositório `kittens-auto-v2` no GitHub, branch `main`).
- Guarda de carga única: `window.__kgAutoLoaded = VERSION`; `const VERSION = 'x.y.z'` no código.

### API que o harness usa
- `window.KGA_MANUAL === true`: o script NÃO cria timer; o harness chama o ciclo.
- `window.kgAuto = { VERSION, cycle, state, settings, logLines, mem }`
  - `cycle()`: uma rodada de decisão, síncrona. Padrão: a cada 20 ticks (4000 ms).
  - `state`: objeto simples e serializável. `state.target` = `{ name }` ou `null` (meta atual); `state.msYears.k130` = ano em que chegou a 130 (é a medida do T(130)); `state.spent` = `{ categoria: { recurso: total } }` (relatório de gastos, opcional).
  - `settings`: objeto; `settings.enabled`, `settings.modules.observe` (clicar eventos astronômicos). Persistido em `localStorage['kgAuto.settings.v2']`, que o harness preenche antes de carregar.
  - `logLines`: array, mais recente primeiro. Erros vão para `console.error` com o prefixo `[KG Auto]` (o harness conta como falha).
  - `mem`: `{ caches: {}, lastPlanAt }`: memória fora de `state` que afete decisões (usada pelo teste de equivalência).
- Todo acaso do script deve usar `Math.random` (semeado pelo harness): mesma seed = mesma partida.

### Controllers e ações do jogo
Agir como um jogador, pelos mesmos caminhos da interface:
- `classes.ui.btn.BuildingBtnModernController` / `StagingBldBtnController` (prédios e estágios)
- `com.nuclearunicorn.game.ui.TechButtonController` e `UpgradeButtonController` (mesmo caminho); `classes.ui.PolicyBtnController`
- `com.nuclearunicorn.game.ui.ReligionBtnController`
- `game.workshop.craft(nome, unidades)`, `game.village.assignJob/unassignJob/makeLeader`, `game.religion.praise()`, `game.calendar.observeHandler()`
- O núcleo Node sem navegador só tem o que o harness simula: um acesso não portado lança erro (de propósito).

### Pegadinhas da API
- **Política pede confirmação:** sem `game.opts.noConfirm`, o controller abre uma janela e devolve `require-confirmation` sem comprar. No núcleo Node essa janela é uma função vazia: a política nunca é comprada e não aparece erro. O caminho da fila do jogo pula isso passando `{ boughtByQueue: true }` como evento. Resolver e testar no navegador antes de depender do Fascism.
- `village.getEffectLeader(traço, objeto)` **altera o objeto passado** (scientist, wise): nunca passe dados do jogo.
- `bld.getPrices` e `science.getPrices` criam listas novas (seguras, mas a de tecnologia é lenta: guarde em cache).
- `game.getEffect` e `game.getResourcePerTick(res, true)` são leituras em cache, baratas; o cache atrasa até 5 ticks.
- `game.updateCaches()` muda o estado e custa ~0.25 ms: nunca chamar do script.
- `workshop.craft(res, n)` arredonda n para cima, rende n × (1 + craftRatio) e devolve `false` se faltar recurso.
- `diplomacy.tradeMultiple(raça, n)` confere os recursos; `trade(raça)` não confere.
- `buyItem` devolve `{ itemBought, reason }`: sempre conferir.

### Ferramentas: o que saber antes de usar
- `corerun.js` com o script vazio: 8000 ticks sem erros. Em saves do script antigo, `deaths` já vem com 3: use `deaths - startDeaths`.
- O núcleo rápido (`integrate.js`) recalcula os caches só quando algo muda ou a cada 20 ticks; `wake.js` usa `state.target.prices` se existir.
- `race.py` (`ka.py tune --core`) joga do zero até 130, mas o padrão é `--cycle-every 100`: passe 20.
- `tune.py --t130` parte de um save do ano 300 do script antigo, não do zero.
- `cmaes.py` lê os pesos de um bloco `pw: { ... },` do `kittens-auto.js` por expressão regular.
- `tune.py`: `'chave': ('mul', min, max)`, `('int', min, max)` ou `('add', min, max, passo)`; ponto na chave = grupo aninhado. `HARD` é o limite que a busca nunca passa.

### Referências de desempenho
- **T(130) de referência atual: 378,5 anos (24 seeds, no simulador, medido na 3.7.0).** Os números a seguir são da v2 antiga (~580-605 anos). Exatos: 605.8 (desvio 42.5, 24 seeds, núcleo rápido) e 608.7 (desvio 52, 12 seeds, jogo real no navegador), 0 mortes, janela Eldermass. Com pesos ajustados chegou a ~571 no jogo real.
- **Velocidade de referência: 159 partidas/h reais** (partida nova até 130, núcleo rápido em Node, 11 em paralelo, 6 núcleos físicos); ~556 "equivalentes" com corrida de seeds (descartar cedo as variantes ruins).
- Núcleo Node: igual ao navegador em 5 de 5 comparações A/B (mesmo sinal, tamanho 0.7-1.4x). Triagem sim, veredito final no jogo real.
- Custo por ciclo da automação antiga: ~1-2.5 ms no Chromium; o motor do jogo ~0.25 ms/tick. A automação é o gargalo (65% do tempo), não o motor.
- Motor com script vazio (2026-12-23): 159 mil ticks/s com 46 gatinhos, 117 mil com 73, 104 mil com 117.
- Leituras: todos os recursos direto ~1 µs; `getResourcePerTick` de todos ~8 µs; preços de todos os prédios 1-2 µs com fórmula própria contra 18-29 µs com `bld.getPrices`.

## Não modelado (cérebro novo, `world.after`, ticket 06)
Paridade (`brain.py predict`, b st t u r zu tu): produção 100% de 464 pares, teto 100% de 594; nenhuma exceção medida. Fora da conta:
- Energia: o saldo (`resPool.energyProd/energyCons`) não é recalculado; falta de energia nova não reduz a produção prevista.
- `upgrades` de um item para não-prédios (desafios, outras melhorias): não recalculados; só prédios e empregos.
- Ações por tick de prédios (automação, conversões que gastam estoque) não são simuladas.
- Exploradores: um `ex` abre no `W2` toda raça elegível; o jogo revela uma por viagem (o ticket 08 precisa contar uma viagem por raça).
- `after` encadeado: a troca de estágio e os itens que um `upgrades` recalcula usam a quantidade real, sem as unidades compradas antes na cadeia.

## Não modelado (planner, fullPlan)
- Todo item de `tables.js` (b,t,p,u,r,x,c,z,a,sm,sp,k) é candidato; perks, zigurate e obelisco só quando já abertos no save; itens de vez única já comprados nunca.
- Fora: líder/promoção e empregos como ação do plano; o que os exploradores zebra liberam (caravançarai, políticas); criação (craft) não é item do plano (o modelo faz sozinho).
