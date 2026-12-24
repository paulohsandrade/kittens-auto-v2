# Arquitetura do `kittens-auto.js` v2

**Estado: APROVADA pelo dono em 2026-12-23** (desenho, 20 parâmetros iniciais e regra do tempo por ciclo). Nenhum código escrito ainda; próxima etapa: Fase 1 (seção 8).
Fatos do jogo: `docs/GAME_KNOWLEDGE.md`. Os pontos marcados *(estimativa)* não foram medidos.

## Resumo
1. Cada ciclo tem duas metades: `planejar()` só lê e devolve uma lista de ações; `agir()` é a única parte que toca no jogo.
2. A comida tem veto sobre tudo. O risco é barrado **antes de comprar a casa**, não depois que o estoque cai.
3. Tudo é medido em uma moeda só: tempo de trabalho de gatinho.
4. A meta é o que mais reduz o tempo restante até 130, já descontado o próprio custo.
5. Armazém não tem valor próprio: só entra para destravar uma meta concreta.
6. 20 parâmetros numéricos ficam expostos ao otimizador; as regras de segurança ficam fora dele.

## Requisitos (do dono)
- Zero sondas que mudam o jogo. Só leitura; agir só na decisão real.
- 0 mortes. Qualquer morte reprova a mudança.
- No máximo 0,15 ms por ciclo **em média**, contando só o script (seção 7), para rodar centenas ou milhares de partidas por hora com `--core`.
- Exatamente o mesmo arquivo no Tampermonkey e no núcleo Node.

## Fluxo de um ciclo

| Etapa | O que faz | Frequência |
|---|---|---|
| 1. Leitura | copia recursos, prédios e efeitos para vetores simples | todo ciclo |
| 2. Comida | prevê o estoque, define farmers mínimos, catnip livre e vetos | todo ciclo |
| 3. Preços | custo de cada recurso em trabalho de gatinho | a cada 100 ticks ou evento |
| 4. Meta | dá nota aos candidatos e escolhe um | a cada 100 ticks ou evento |
| 5. Empregos | distribui os gatinhos livres | todo ciclo |
| 6. Gastos | compra a meta, fabrica, troca, caça | todo ciclo |

Eventos que forçam as etapas 3 e 4: compra feita, mudança de estação ou de clima, gatinho novo, tecnologia ou raça liberada, veto novo da comida.
O ciclo continua a cada 20 ticks. Reagir só a cada 100 piorou o jogo real.

**Teste da regra "zero sondas":** tirar um retrato do jogo antes e depois de `planejar()` em todos os saves; qualquer diferença reprova. `Math.random` também não pode ser chamado dentro de `planejar()`.

### Estado interno
Tudo que influencia decisões fica em `state` ou `mem` (serializável), nunca em variável escondida: horário da última troca de emprego, meta atual, último plano. Sem isso o teste de equivalência (L5) falha.

## 1. Comida: como se garantem 0 mortes

### Previsão
Taxa de catnip em qualquer estação, em conta fechada:

```
taxa(clima, farmers, gatinhos) =
  (campos × clima + trabalho_farmers × (1 + JobRatio)) × multiplicadores + automático − consumo
```

Conferida contra a taxa do próprio jogo em 5 saves (anos 50, 100, 200, 300 e 600; 32 a 117 gatinhos): bateu em todos. A fórmula completa está em GAME_KNOWLEDGE, "Previsão de catnip".

### Simulação no papel
Percorre o resto da estação atual e as 5 seguintes, com 1000 ticks cada:

```
estoque = min(teto, estoque + taxa × ticks)
seguro  = estoque ≥ reserva ao fim de cada estação
reserva = foodReserve × teto (nunca menos que 200 ticks de consumo)
```

Hipóteses sempre pessimistas, fora do alcance do otimizador:
- clima frio em toda estação que começa depois do ano 3 (primavera 1,35; verão e outono 0,85; inverno 0,10);
- todas as casas cheias imediatamente;
- os gatinhos novos comem e não trabalham;
- felicidade recalculada com a vila cheia e **sem luxos**;
- farmer novo sem habilidade;
- prédios que gastam catnip continuam ligados.

### O que sai daí
1. **Portão de moradia.** Hut, Log House ou Mansion só passa se, com os gatinhos extras, a simulação continuar segura usando no máximo `farmerMax` da vila como farmers. Se não passar, campos, barn e bônus de catnip ganham valor porque destravam a casa.
2. **Farmers mínimos.** O menor número que deixa a simulação segura, achado por contagem direta.
3. **Catnip livre.** O máximo que se pode gastar hoje sem a simulação encostar na reserva. Campos, refino e trocas só usam isso.
4. **Emergência.** Se a simulação falhar, os farmers sobem na hora, ignorando `jobDwell`; refino e consumidores de catnip param.

### Autoconferência
A cada ciclo, a fórmula com o clima atual é comparada com a taxa em cache do jogo (`getResourcePerTick('catnip', true)`); se não bater, confirma com o cálculo ao vivo do jogo (`calcResourcePerTick`, só leitura), porque o cache atrasa quando um luxo acaba. Se divergir mais de 1% **em dois ciclos seguidos** (o cache do jogo atrasa até 5 ticks), o script registra erro, bloqueia moradia e usa a menor das duas taxas. Assim uma mecânica esquecida para o crescimento em vez de matar.

### Ano 0
- Coletar catnip e comprar campos até o portão liberar o primeiro hut.
- Sem farmers, um gatinho pede ~7,3 campos na média do ano, mais o estoque do inverno (850 catnip por gatinho, menos os campos). O portão calcula isso sozinho; não há regra especial.
- Farmer sem bônus rende 1 × felicidade e come 0,85. Ele ajuda pouco e não substitui campos.

A proteção é por construção, mas só os testes em muitas seeds confirmam.

## 2. Preço de cada recurso
`v[r]` = quantos gatinho-ticks custa uma unidade.

| Origem | Preço |
|---|---|
| Emprego | 1 ÷ produção por trabalhador por tick, com os bônus atuais |
| Fabricado | soma dos ingredientes ÷ (1 + bônus de fabricação) |
| Troca | custo total da troca ÷ quantidade esperada |
| Caça | catpower gasto ÷ quantidade esperada |
| Só renda de prédio (culture, starchart, gold...) | `noJobPrice` × trabalhadores ÷ renda por tick |

- Vale a origem mais barata disponível.
- Recurso que já sobra depois de reservar a meta custa quase zero.
- Sem renda nenhuma: o preço é o do prédio ou tecnologia que cria a renda. Nunca infinito nem zero.
- Blueprint tem duas origens: fabricar ou os 10% de chance em cada troca bem-sucedida.

## 3. Escolha da meta

### Tempo restante até 130
`T` = soma, do próximo gatinho até o 130º, de `custo da vaga ÷ trabalho disponível com essa população`.
- As vagas são compradas sempre pela mais barata entre Hut, Log House e Mansion, com os preços crescendo.
- O trabalho disponível desconta farmers e usa a felicidade daquela população.

### Nota de um candidato
```
ganho = T(sem) − T(com)            nota = ganho ÷ tempo para pagar o custo da cadeia inteira
```
- "Com" significa refazer a conta com o efeito do candidato: mais produção, casa mais barata, mais felicidade, mais teto.
- **A cadeia inteira entra no custo.** Concrete Huts inclui tecnologia, titânio, concreto e o armazém que faltar. Fascism inclui Monarchy, a primeira Factory e os 15000 de culture.
- Uma tecnologia vale o que ela destrava, menos o que ainda falta pagar para usar.
- Só vira meta quem tem nota ≥ `minGain`. Trocar de meta exige vantagem de `switchMargin`.
- Os pesos `growthW`, `prodW`, `enablerW`, `cultureW` e `luxW` multiplicam o ganho da categoria.

A soma até 130 é recalculada só para candidatos que mudam preço de casa ou felicidade; para os que só dão produção basta a derivada por recurso. Isso mantém a etapa barata.

### Políticas
- Caminho fixo: **Tradition → Monarchy → Fascism**.
- Nunca comprar o que bloqueia esse caminho: Liberty, Autocracy, Republic, Liberalism, Communism.
- As outras (Diplomacy, Stoicism, Clear Cutting, Mysticism) entram pela nota.
- A compra de política pede confirmação na interface: ver GAME_KNOWLEDGE, "Pegadinhas da API". Resolver isso na v1.

### Navios
O titânio por troca cresce mais que proporcionalmente com os navios até 243. Avaliar um navio por vez engana.
- Comparar lotes inteiros: 0, +5, +25, +60 e "até `shipMax`".
- `custo(lote) = navios × preço + trocas que ainda faltam × custo por troca com aquela frota`.
- Vence o menor custo total para o titânio que as metas ainda pedem. Pode ser zero.
- Lote escolhido fica firme até terminar ou a necessidade de titânio mudar muito.

### Armazéns
- Só entram se o preço da meta (× `storageSlack`) não cabe no teto.
- Escolhe a combinação mais barata que faz a meta caber, e só a quantidade exata.
- O custo é somado à meta. Se passar de `storageShare` do custo dela, a meta perde a vez.
- **Lembrete do dono (Fases 2 e 3): descontar o bônus dos compendiums no teto de science.** O teto do jogo já inclui `min(10 × compendiums, limite dos prédios)`, e gastar compendiums (tecnologia, blueprint) derruba esse teto. Ao checar se a meta cabe, contar só os compendiums que ainda estarão guardados quando a science for paga; nunca somar o bônus duas vezes.
- Não fabricar "reforços" (compendium, manuscript, navio) só para subir teto.
- Exceção de comida: barn pode entrar quando é o teto de catnip que impede o inverno seguro.

### Religião, líder e festivais
- Priests recebem `faithShare`. Depois de theology vem o 1º templo (slabs e plates do que a meta não usa; fundição ligada enquanto falta ouro). O ouro vai primeiro para o templo, depois para upgrades de religião (comprados assim que dá para pagar), depois para trocas; praise quando a fé vai estourar.
- Líder após Civil Service, pela lista `leaderTraits` (engineer = "Artisan", scientist, merchant, wise). Civil Service não vira meta: só junta ciência quando nada mais pede.
- Sem festivais e sem Stained Glass na run 1.

## 4. Empregos
1. Farmers mínimos da etapa 2.
2. `scienceFloor` para scholars e `faithShare` para priests, se existirem usos.
3. O resto se divide para que todos os recursos que faltam à meta fiquem prontos ao mesmo tempo: fração do emprego ∝ falta × `v[r]`.
4. Recurso no teto não recebe gente.

Contra o vai e vem: ninguém muda antes de `jobDwell` ticks, nem se a diferença for menor que `jobDeadband`. Só a emergência de comida ignora isso.

## 5. Gastos
- Os recursos da meta e da cadeia dela ficam reservados.
- Outra compra passa se atrasar a meta em no máximo `sideDelay` do tempo que falta.
- Recurso a ponto de estourar o teto é usado: fabricar o que a meta pede, senão a compra de melhor nota.
- `tradeReserve` do ouro fica para as Zebras depois que elas aparecem.
- Todas as compras passam pelos controllers da interface, na decisão real.

## 6. Genoma: 20 parâmetros
Valores iniciais são *(estimativa)*, nunca testados em partidas.

| Parâmetro | Tipo | Inicial | Faixa | Controla |
|---|---|---|---|---|
| `foodReserve` | add 0,05 | 0,10 | 0,05–0,40 | reserva mínima de catnip, fração do teto |
| `farmerMax` | add 0,05 | 0,50 | 0,35–0,75 | fatia máxima de farmers aceita ao crescer |
| `jobDwell` | int | 200 | 40–1000 | ticks mínimos no emprego |
| `jobDeadband` | add 0,04 | 0,08 | 0–0,30 | diferença mínima para mudar de emprego |
| `scienceFloor` | add 0,04 | 0,12 | 0–0,35 | mínimo de scholars |
| `faithShare` | add 0,03 | 0,05 | 0–0,25 | fatia de priests |
| `growthW` | mul | 1 | 0,3–3 | peso de ter gatinhos mais cedo |
| `prodW` | mul | 1 | 0,3–3 | peso de produção |
| `enablerW` | mul | 1 | 0,3–3 | peso do que barateia casas |
| `cultureW` | mul | 1 | 0,25–4 | peso de culture |
| `luxW` | mul | 1 | 0,25–4 | peso de luxos e caça |
| `noJobPrice` | mul | 1 | 0,25–4 | preço dos recursos sem emprego |
| `minGain` | mul | 1,15 | 1–2,5 | ganho mínimo sobre o custo |
| `switchMargin` | add 0,10 | 0,15 | 0–0,60 | vantagem exigida para trocar de meta |
| `sideDelay` | add 0,02 | 0,03 | 0–0,20 | atraso tolerado por compra paralela |
| `storageShare` | add 0,10 | 0,35 | 0,05–1 | teto do custo da meta gasto em armazém |
| `storageSlack` | mul | 1,05 | 1–1,5 | folga acima do preço |
| `shipW` | mul | 1 | 0,25–4 | peso do titânio dos navios |
| `shipMax` | int | 243 | 0–300 | teto de navios |
| `tradeReserve` | add 0,10 | 0,80 | 0–1 | ouro guardado para as Zebras |

**Fora do genoma:** clima frio no pior caso, casas cheias, sem luxos, piso da reserva, veto da comida. O otimizador não pode trocar segurança por velocidade.

### Ligação com as ferramentas
- **`tune.py`:** preencher `SPACE`, `DEFAULTS` e `T130`. As faixas da tabela precisam ir também para `HARD`: sem isso o padrão deixa `mul`/`int` chegar a um quarto do mínimo e quatro vezes o máximo, e `add` de 0 a 1 (o que furaria o piso de `foodReserve`).
- **`cmaes.py`:** lê um bloco `pw: { nome: 0, ... },` dentro de `kittens-auto.js` por expressão regular (4 espaços de recuo) e varia cada peso de −3 a 3, com 0 = padrão. Cada parâmetro terá um `pw` equivalente: 0 dá o valor inicial, −3 e +3 dão as pontas da faixa (escala logarítmica para `mul`, linear para os outros).
- **`race.py`** (`ka.py tune --core`): já joga do zero até 130. Remover `chainSlackYears=4` e as variantes `L6_PAIRS`, que são do script antigo. **Passar `--cycle-every 20`**: o padrão dele é 100.
- **`tune.py --t130`** parte de um save do ano 300 do script antigo. Serve só para o fim de jogo; não usar para o genoma inteiro.
- As configurações chegam por `localStorage['kgAuto.settings.v2']`. A leitura atual é rasa (`Object.assign`): grupos aninhados como `pw` precisam de mescla profunda com os padrões.

## 7. Orçamento de tempo
Medido no núcleo Node, 2026-12-23, saves dos anos 100, 300 e 600:

| Operação | Tempo |
|---|---|
| ler todos os recursos direto | 0,8–1,3 µs |
| `getResourcePerTick` de todos | 8–9 µs |
| preços de todos os prédios, fórmula própria | 1,2–1,8 µs |
| preços de todos os prédios, `bld.getPrices` | 18–29 µs |
| `science.getPrices` × 5 | 6–8 µs |
| nota de 60 metas × 25 recursos × 6 níveis | 7 µs |
| `game.updateCaches()` completo | 230–254 µs |

- As leituras e contas básicas somam 10–20 µs. A média de 0,15 ms parece viável *(estimativa)*.
- Cada compra obriga o jogo a recalcular os efeitos (~0,25 ms). **Regra aprovada: ≤ 0,15 ms é a média por ciclo do script; o recálculo do jogo nas compras é medido e informado à parte.** Medir na ferramenta (`corerun.js`), não no script: hoje `timing.cycleMs` soma os dois.
- Motor do jogo com script vazio: 159 mil ticks/s com 46 gatinhos, 117 mil com 73, 104 mil com 117.
- Partida de 600 anos ≈ 2,4 milhões de ticks ≈ 120 mil ciclos: ~20 s de motor + até 18 s de script *(estimativa)*. Dá algumas centenas de partidas por hora em paralelo. Milhares só descartando cedo as variantes ruins.

Regras de código: vetores reaproveitados, sem criar objetos no caminho quente; preços de tecnologia em cache; nenhuma chamada a `updateCaches`.

## 8. Plano de implementação

| Fase | Entrega | Só avança se |
|---|---|---|
| 0 | Documentos; dono aprova | **feito em 2026-12-23** |
| 1 | Leitura, comida, início de jogo; teste "zero sondas" | 0 mortes até o ano 50 em 20 seeds |
| 2 | Preços, metas, empregos, armazéns (com o desconto dos compendiums) | 0 mortes; `gate.py` passa |
| 3 | Trocas, navios, religião, cadeia do Fascism (rever o desconto dos compendiums nas blueprints) | 0 mortes; T(130) medido em 24 seeds |
| 4 | Genoma ligado a `tune.py`, `cmaes.py`, `race.py` | ganho confirmado em seeds novas |
| 5 | Jogo real no navegador; `loader.user.js` apontando para o v2 | dono autoriza |

Referência a bater: T(130) ≈ 606 anos (desvio 42,5). O ruído entre seeds é de 40–50 anos, então diferenças de 20–30 com poucas seeds não provam nada.

**Data das medições:** a referência inclui o presente de Eldermass (15 a 31 de dezembro, +10 de felicidade). Fora dessa janela, compare só com o simulador em data fixa. `race.py` já separa os resultados por Eldermass.

## 9. Alternativas descartadas
- **Simular comprando e desfazendo no jogo:** proibido pelo dono, lento e quebra o integrador do núcleo.
- **Ordem fixa de compras:** custou +190 anos na automação antiga.
- **Reagir à fome quando o estoque cai:** foi a causa das mortes no ano 0; o ciclo de 20 ticks chega tarde.
- **`calcResourcePerTick(res, estação)` para prever o inverno:** ignora a estação pedida.
- **Ciclo de 100 ticks ou só por evento:** mais rápido no simulador, pior ou diferente no jogo real.

## 10. Decisões do dono (2026-12-23)
1. Arquitetura e genoma inicial de 20 parâmetros: aprovados.
2. ≤ 0,15 ms como média por ciclo do script, com o recálculo do jogo medido à parte: aprovado.
3. Descontar o bônus dos compendiums no teto de science nas Fases 2 e 3.
