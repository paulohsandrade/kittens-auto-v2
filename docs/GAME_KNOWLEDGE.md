# Conhecimento do Kittens Game

Fatos do jogo, achados empíricos e o contrato externo. Não descreve nenhuma solução: a arquitetura é livre.
Código do jogo (fonte da verdade): `../nuclear-unicorn/kittensgame`. Confira lá antes de confiar neste texto ou no wiki.

## Objetivo (decisão do dono)
- Minimizar o tempo total até 130 gatinhos, **T(130)**, em anos do jogo, com **0 mortes**.
- Gatinhos ou tecnologias em anos intermediários são só sinais. Mudança que perde gatinhos no ano 400 mas chega antes a 130 é vitória.
- Run 1 (130 gatinhos, >= 60 paragon). Reset automático: nenhum (padrão) / só religião / completo. Stained Glass é pulado por padrão (opção para comprar). Basilica: permitida quando serve à cultura.
- Poluição ligada e desligada devem funcionar.

## A. Mecânicas

### Tempo
- 5 ticks/s reais; 10 ticks/dia; 100 dias/estação; 4 estações = 4000 ticks/ano.
- Caches de efeitos atualizam a cada 5 ticks e após compras. Aceleração de tempo muda só o calendário, não a produção.
- **Data real importa:** de 15 a 31 de dezembro o jogo do navegador dá um presente grátis (Eldermass, +10 de felicidade). Medições feitas nessa janela não são comparáveis com outras datas.

### Comida e mortes
- Catnip/tick = (campos × clima da estação + trabalho dos farmers × (1+bônus de job)) × multiplicadores globais (ratios, religião, paragon, poluição) + produção automática.
- **Inverno = 0.25x só nos campos.** Farmers rendem igual o ano todo. Primavera = 1.5x nos campos. Campo base 0.125/tick.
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

## C. Contrato externo (simulador, testes e Tampermonkey)

### Entrega
- Um único script `kittens-auto.js`, injetado na página do jogo por `loader.user.js` (que hoje baixa do repositório antigo no GitHub, branch `main`).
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
- `classes.ui.btn.TechButtonController`, `UpgradeButtonController`, `classes.ui.PolicyBtnController`
- `com.nuclearunicorn.game.ui.ReligionBtnController`
- `game.workshop.craft(nome, unidades)`, `game.village.assignJob/unassignJob/makeLeader`, `game.religion.praise()`, `game.calendar.observeHandler()`
- O núcleo Node sem navegador só tem o que o harness simula: um acesso não portado lança erro (de propósito).

### Referências de desempenho
- **T(130) de referência: ~580-605 anos.** Exatos: 605.8 (desvio 42.5, 24 seeds, núcleo rápido) e 608.7 (desvio 52, 12 seeds, jogo real no navegador), 0 mortes, janela Eldermass. Com pesos ajustados chegou a ~571 no jogo real.
- **Velocidade de referência: 159 partidas/h reais** (partida nova até 130, núcleo rápido em Node, 11 em paralelo, 6 núcleos físicos); ~556 "equivalentes" com corrida de seeds (descartar cedo as variantes ruins).
- Núcleo Node: igual ao navegador em 5 de 5 comparações A/B (mesmo sinal, tamanho 0.7-1.4x). Triagem sim, veredito final no jogo real.
- Custo por ciclo da automação antiga: ~1-2.5 ms no Chromium; o motor do jogo ~0.25 ms/tick. A automação é o gargalo (65% do tempo), não o motor.
