# Arquitetura V3.5 / V4 - do "ano 0 até 130" para "qualquer save, qualquer meta"

Projeto de 2026-12-25 (planner), revisto no mesmo dia com as decisões do dono (seção 12). Nada aqui foi implementado. Marcas: **[medido]**, **[fonte]** (lido no código do jogo, pasta `../nuclear-unicorn/kittensgame`), **[a medir]**. Números de limite sem marca são pontos de partida a calibrar.

## Resumo
- **Recomendação:** manter o que deu certo (um modelo pequeno planeja, o seguidor executa) e fazer o modelo **partir do estado atual do jogo**. Hoje ele só sabe começar do ano 0.
- **Ordem:** F0 retomada e segurança → F1 modelo a partir de um save, com prestígio → F2 replanejar no navegador → F3 religião e conselho de reset → F4 energia e Lua → F4b campanha de Metaphysics → F5 resto do espaço → F6 desafios → F7 unicórnios, Leviathans e Time Crystals. V3.5 = F0 a F2; V4 = F3 em diante.
- **500 ms não dá para uma busca do zero.** Uma avaliação do plano leva 35-40 ms em C++ [medido]; em 500 ms cabem umas 12. O campeão precisou de cerca de 449 mil.
- **O que dá:** um primeiro plano bom em até 500 ms, adaptando planos prontos, e melhora contínua em segundo plano, sem travar a tela.
- **Meta:** menos **tempo de jogo restante**, contado em ticks e não em anos do calendário, porque quebrar Time Crystals avança o calendário.
- **Ações sem volta** (Adore, Transcend, Metaphysics, Shatter, pactos, reset, desafios): só sugeridas; cada uma tem chave própria, desligada de início (seção 8).
- **Desafios vêm depois de energia e espaço**, porque quase todos exigem os dois para vencer.
- **Maior gargalo:** confirmar no jogo real (99-241 partidas/hora [medido]), não planejar.

## 1. Onde o pedido difere do código do jogo
| Premissa | O que o código mostra |
|---|---|
| Plano sob medida em < 500 ms | Só como primeiro plano adaptado (seção 5). |
| Falta de energia é como falta de comida | Não mata gatinhos. Corta `productionRatio` e `magnetoRatio` na proporção produção/consumo, com piso de 25% (`resources.js:1098`, `buildings.js:181`), e para a antimatéria (`game.js:4382`). Limite rígido **por escolha**. |
| Metafísica reduz o preço dos prédios | Só dos prédios da aba Bonfire (`buildings.js:2568`). Espaço usa a razão fixa (`space.js:1402`); religião também (`religion.js:1885`). |
| Black Obelisk → Dark Paracosm | São os dois extremos: Obelisk pede TT 1; Dark Paracosm pede TT 27 e 230 mil relíquias. Há nove melhorias no meio. |
| Ordem estrita TAP | Certa no meio da partida. **Antes de um reset** é melhor Praise → Transcend → Adore: a fé parada quase toda se perde, então vira Worship antes [deduzido das fórmulas, a simular]. |
| Adore é decisão manual | Com Apocrypha comprada, o reset já faz um Adore automático (`_resetInternal`). |
| Desafios são regras a escrever | O jogo já os traz como dados (`effects`, `stackOptions`, `checkCompletionCondition` em `challenges.js`). Lemos daí e escrevemos só as exceções. |

## 2. Módulos
```
jogo (só leitura) -> [1 Leitor] -> snapshot -> [2 Modelo + regras] <-> [3 Planejador]   (Web Worker)
                                       |                                    | plano
                                       v                                    v
                              [5 Guarda de segurança] ---veta---> [4 Seguidor] -> botões do jogo
                                                                       |
                                                                  [6 Painel]
```
1. **Leitor:** transforma o jogo em um objeto simples. Nunca altera nada.
2. **Modelo:** `criar(snapshot)`, `avançar`, `avaliar(plano, meta)`. Não conhece navegador nem jogo.
3. **Planejador:** adapta e melhora planos.
4. **Seguidor:** o atual (janela 13, caça, trocas, empregos), recebendo o plano de fora.
5. **Guarda:** comida, energia, reservas, ações sem volta e pausa. Funciona **sem** o planejador e tem a palavra final.
6. **Painel:** estado, próximo passo, motivo, tempo restante, alertas, chaves.

**Texto do painel.** Tudo em inglês, com os nomes visíveis no jogo, nunca IDs. Os nomes vêm de `res/i18n/en.json`, gerados junto com as tabelas, e não do `$I` vivo, que segue o idioma do jogador. Os IDs enganam: `engeneering` = "Enlightenment", `singularity` = "Event Horizon", `winterIsComing` = "Winter Has Come". O motivo circula como código mais dados (`{motivo:'falta', item, recurso}`): o log escreve em português, o painel em inglês. Um teste percorre todos os motivos e reprova ID ou texto em português na tela.

**Uma fonte só.** Hoje há fórmulas em `sim.h`, no script e no jogo. Regra nova:
- **Dados** (preços, razões, efeitos, requisitos): gerados do jogo por `dump.js`/`gen.js`, com saída em JS e em C++. No navegador, o Leitor manda os preços e razões vivos por cima da tabela.
- **Fórmulas:** o modelo em JS é o oficial, igual no Node e no Worker, e é colado no script por uma ferramenta (como `embed_plan.js` já faz com o plano).
- **C++:** fica só na busca longa offline. Um teste compara os dois em 1.000 pares plano/snapshot (diferença ≤ 0,1%). Se o JS ficar até 2x mais lento, aposentar o C++.

**Regras (mutadores):** um pacote declarativo `{id, ativo(snapshot), efeitos, exceções, proíbe, vitória}`. Prestígio, políticas e desafios entram todos por aqui, sem `if` espalhado.

## 3. Snapshot
```
{ schema: 1,
  versao:   { saveVersion, revisao, hashTabelas, flags },
  tempo:    { tick, ano, estacao, dia, festival, evento, calor, fluxo },
  recursos: { nome: { valor, maximo, porTick } },
  itens:    { "b:hut": { val, on, estagio, liberado, precos, razao } },   // prédios, técnicas, melhorias, políticas, religião, espaço
  vila:     { gatinhos, maximo, felicidade, empregos, habilidadeMedia, lider },
  religiao: { fe, worship, epifania, TT },
  prestigio:{ paragon, burnedParagon, karma, perks },
  energia:  { prod, prodInverno, consumo },
  comercio: { raca: { liberada, embaixadas, energia, duracao } },
  desafios: { nome: { ativo, pendente, concluidos } },
  desconhecidos: [ ... ] }
```
- `desconhecidos` lista o que o modelo não entende. Se um item assim pesar na produção, o painel avisa "previsão pouco confiável".
- `porTick` calibra o modelo: a razão real/modelo por recurso vira um fator de correção, limitado a 0,7-1,4. Fora disso é erro de modelo, não ajuste.
- `energia.prodInverno` vem pronta do jogo (`resources.js:770`).

**O que muda no `sim.h`** (hoje fixo para uma primeira partida): estado inicial; habilidade calculada pelo ano absoluto; troca de titânio após o ano 20 e de especiaria após 80 mil ticks; felicidade +10 de dezembro; razões de preço fixas; teto de urânio de 250; ausência de paragon. Tudo passa a vir do snapshot.

## 4. Objetivo
`custo = ticks restantes até a meta(estado)` (4.000 ticks = 1 ano; cerca de 13 minutos reais a 5 ticks/s).
- **Meta é uma pergunta de sim/não:** `gatinhos ≥ 130`, `técnica X`, `prédio X ≥ n`, `desafio X vencido`, `paragon do reset ≥ n` (o jogo já tem `getResetPrestige`, só leitura).
- **Meta inalcançável no modelo:** usar a mais próxima alcançável e dizer isso no painel.
- **Campanha:** a meta é uma lista de Metaphysics; o custo é a soma dos ticks de todas as partidas.
- **Metas longas:** dividir em marcos, com horizonte de 30-60 anos por busca e uma estimativa do valor do que sobra no fim. Sem essa estimativa, o plano ficaria míope.
- **0 mortes** é restrição, não parcela do custo.

## 5. Planejamento no navegador
**Medição [medido, 1 thread, plano campeão, janela 13]:** 50 anos = 3 ms; 100 = 7,6; 200 = 14,7; até o fim = 35 ms. O estado ocupa 1,7 KB, então guardar cópias no meio do plano é barato: mudar o passo 300 não obriga a recalcular os 299 anteriores.

**Etapas**
1. **Até 500 ms, primeiro plano:** pegar 4-8 planos de uma biblioteca (por fase do jogo, prestígio e políticas), retirar o já feito e o bloqueado, incluir requisitos que faltam, avaliar e enviar o melhor.
2. **Até 10 s, conserto:** mudanças pequenas só nos próximos 30-60 anos.
3. **Até 2 min, melhora:** a mesma busca do `sa.cpp`, a partir do plano atual. Depois o Worker dorme.

Parar em qualquer momento é seguro.

**Mensagens**
| Direção | Mensagem |
|---|---|
| página → Worker | `iniciar{tabelas, biblioteca}`, `planejar{id, snapshot, meta, planoAtual, limiteMs}`, `avaliar{id, snapshot, plano}`, `cancelar{id}` |
| Worker → página | `pronto`, `plano{id, tickBase, itens, custo, custoAtual, final}`, `avaliado{id, custo}`, `erro{id, motivo}` |

O Worker trabalha em blocos de até 50 ms para conseguir ouvir `cancelar`.

**Plano velho.** Ao chegar, a página descarta o plano se o `id` não for o último, se houve evento forte (seção 6) ou se algum item ficou bloqueado. Senão, desconta o que foi comprado e troca apenas se o ganho previsto for maior que **1 ano e 2% do restante**.

**Permissões do navegador.** O script cria o Worker por Blob URL, como o próprio jogo faz (`game.js:5263`); o site respondeu sem cabeçalho CSP [medido]. Falta testar no navegador real.

**Se o Worker falhar** (não criar, erro, 5 s sem resposta): seguir o plano atual e avisar. Uma nova tentativa; depois, só a etapa 1 em fatias de até 4 ms por quadro. Nunca rodar a busca longa na página.

**Custo na tela:** ler o snapshot em até 5 ms, no máximo a cada 10 s.

## 6. Intervenção do jogador: absorver ou recalcular
O seguidor registra cada ação sua. Diferença sem registro = mão do jogador (ou outro script). Os cliques são agrupados por 10 s.

**Medida do estrago:** `atraso = maior valor, entre os recursos gastos, de (gasto / produção por ano)`, contando só recursos usados nos próximos 13 itens.

| Classe | Exemplos | Ação |
|---|---|---|
| **A. Absorver** | item do plano comprado antes; fora do plano com atraso < 0,5 ano; mudança de emprego | marcar como feito e seguir |
| **B. Conferir** | fora do plano com atraso ≥ 0,5 ano; venda de prédio; 3 ou mais compras estranhas em 1 ano | `avaliar` o plano atual a partir do novo estado |
| **C. Recalcular já** | política que bloqueia item do plano; reset; desafio iniciado; TT mudou; Shatter ou salto > 1 ano; save carregado; morte; meta trocada | cancelar a busca e `planejar`; a guarda segue ativa |

**Em B, e também a cada 5 anos de jogo:** recalcular se o custo previsto piorou mais que **max(2 anos, 3% do restante)** em **duas conferências** com 1 ano entre elas. O 3% vem do erro atual do modelo (até 2,8% [medido]): abaixo disso é ruído.

**Contra vai-e-vem**
- Mínimo de 5 anos de jogo entre recálculos comuns; a classe C ignora esse prazo.
- Três recálculos em 20 anos sem ganho: dobrar os limites e avisar "o modelo não entende este save".
- **Respeitar o jogador:** se ele vender ou desligar algo, o script não refaz por 10 anos, salvo risco de morte.

## 7. Sistemas novos
**Prestígio (F1, só leitura).** Paragon: +1% de produção por ponto, com retorno decrescente até 200%; armazenamento +0,1%. Burned paragon: teto de 100% na produção, armazenamento +0,05% (`prestige.js:557-576`); muda no "futuro sombrio". Razões de preço vêm vivas do jogo. Compras: ver a campanha abaixo.

**Campanha de Metaphysics (F4b).** Alvo do dono: as dez abaixo em ~7-10 partidas (130 → 170 → 220+), mais Adjustment Bureau.

| Paragon | Metaphysics (abre com) |
|---|---|
| 5 | Diplomacy; Enlightenment; Adjustment Bureau (abre a aba Challenges) |
| 10 | Megalomania (Enlightenment): libera Marker e Black Pyramid |
| 25 | Chronomancy |
| 50 | Golden Ratio (Enlightenment); Astromancy (Chronomancy) |
| 100 | Divine Proportion (Golden Ratio) |
| 125 | Anachronomancy (Chronomancy) |
| 250 | Vitruvian Feline (Divine Proportion) |
| 750 | Renaissance (Vitruvian Feline) |

- **A conta** [fonte]: as dez somam 1.370 (1.375 com Adjustment Bureau). Um reset rende `gatinhos - 70`: 130 → 60, 170 → 100, 220 → 150; fora isso, só 1 por milênio. Para pagar tudo, a **média** precisa ser 207 gatinhos em 10 partidas ou 266 em 7; subindo de 130 em linha reta, a última teria ~284 ou ~401. Sem Renaissance faltam só 620: média 132 em 10 partidas ou 159 em 7.
- **Trava** [fonte]: só se compra Metaphysics **depois de pesquisar a técnica "Metaphysics" naquela partida** (55 mil science e 5 unobtainium). O unobtainium regular começa no Lunar Outpost, aonde o plano atual não chega. Por isso a Lua vem antes da campanha, e não dá para comprar no início da partida.
- **Gastar não é queimar** [fonte]: comprar apenas consome paragon. "Burn your paragon" converte **todo** o saldo em burned paragon, sem volta, e ele não compra mais nada. Só avaliar a queima quando nenhuma compra próxima precisar do saldo.
- **Quando comprar:** o plano trata cada Metaphysics como item com momento livre, e a busca testa todos: assim que der, terço final, última hora ou guardar. Sem "terço final" fixo. Exemplo com 60 paragon: Golden Ratio corta 31% da produção e só compensa na próxima Mansion com ~27 já feitas (~16, com 150 paragon) [aproximação]. Isso apoia comprar tarde, como o dono sugeriu; mas o armazenamento também cai, e a casa pode deixar de caber.
- O paragon ganho no reset só pode ser gasto na partida seguinte.
- **Dois níveis de planejamento.** *De dentro:* a busca atual, que em uma simulação já dá a curva "ticks até N gatinhos" para vários N. *De fora:* escolhe N e compras de cada partida, guardando as melhores sequências por estado `(paragon, burned, Metaphysics, karma, epifania, TT, bens herdados)`. Recalcula a cada reset.
- **Outras candidatas**, pela mesma conta: Codex Vox (25), Logos (50) e Agrum (75), para craft; Ambassadors (100) e zebras, para comércio.
- **Sefirots (depois):** cada uma dá +5% no efeito do paragon. Vale a partir do **paragon mínimo P** em que `1,05 × bônus(P - custo) ≥ bônus(P)`. Para Malkuth (500): ~800 para a produção, mas 10.500 para o armazenamento [calculado]. Usar o que estiver limitando a partida. Exige antes Carnivals, Numerology e Numeromancy (325).

**Religião (F3).**
- Estado: fé, Worship, epifania, TT. Fórmulas em `religion.js:1549-1691`.
- Teto do Solar Revolution: retorno decrescente com limite `10 + 0,05 × TT × obeliscos` (10 = 1.000%), mais TT se Atheism foi vencido.
- Ganho do Adore: `Worship / 1 milhão × (TT+1)²`, e o Worship volta a zero.
- **Regra do Adore no meio da partida:** só se a fé em estoque, mais 1 ano de produção, devolver ≥ 90% do bônus solar anterior, **e** o modelo prever ganho. Transcend: só com epifania ≥ 1,5x o custo, ou se a partida estiver no fim.
- TAP é uma ação única para o planejador, para ele nunca parar no meio.

**Energia (F4).** Consumo ≤ 95% da produção **de inverno**. Compra que passe disso exige antes uma fonte de energia. Se faltar, desligar consumidores na ordem de menor valor.

**Espaço (F5).** Foguetes são itens com preço, requisito e **tempo de viagem** (`routeDays`); prédios têm requisito de planeta alcançado. O preço em óleo cresce 1,05 por unidade, diferente dos demais. Antimatéria entra como produção anual, não por tick.

**Unicórnios, Leviathans e Time Crystals (F7).**
- Cadeia: Unicorn Tomb → Ivory Tower → Ivory Citadel → Sky Palace → Unicorn Utopia → Sunspire. Marker e Black Pyramid vêm de Megalomania; Unicorn Graveyard, de Black Codex (25 paragon). A escolha é por retorno: tempo para recuperar as lágrimas gastas.
- Sorteios (alicórnios, visitas, trocas) entram pela média, com verificação em várias seeds.
- Leviathans: a visita dura 5 anos + 1 por energia e não acumula (`diplomacy.js:705`). Alimentar sem necrocórnio os manda embora.
- **Shatter ou guardar:** comparar a produção ganha por cristal com a de uma Chronosphere, que custa 1 TC (razão 1,25) mais 2.500 unobtainium, e gasta 20 de energia. Shatter só rende recursos com `shatterTCGain > 0`; acima do limite de calor, fica mais caro. Num reset, TC só passa com Anachronomancy.
- **Pactos:** apenas alerta. Déficit de necrocórnio zera as habilidades dos gatinhos.

**Desafios (F6).**
| Desafio | Vence quando | Depende de |
|---|---|---|
| Winter | chega a Helios | espaço |
| Anarchy | constrói AI Core (125 de antimatéria) | energia e espaço |
| Energy | várias fontes de energia | energia e espaço |
| Atheism | **reset** com cryochamber ou stasis pod ativo | Time Crystals |
| Black Sky | Space Beacons > vitórias | espaço |
| Pacifism | **reset** com o tratado espacial | espaço |
| 1000 Years | chega ao ano 1000 usando Shatter (o calendário para no 500) | Time Crystals |
| Unicorn Tears | 1 necrocórnio | unicórnios |
| Post-Apocalypse | poluição zero | fim de jogo |

- **Iniciar um desafio reseta o jogo**, zera as Chronospheres e guarda bens em reserva.
- **Retorno:** `(ticks poupados nas próximas 10 e 20 partidas) - (ticks a mais desta partida)`. Mostrar os dois horizontes; decidir por 10 e desempatar por 20. O ganho de cada repetição é marginal, porque quase todos os bônus têm retorno decrescente.
- **Só três motivos para descartar:** (1) lento demais para pouco ganho; (2) teto de repetições; (3) menos prioritário que o gargalo da fase: paragon no começo, motor de relíquias no fim de jogo, ciclo positivo de Chronospheres depois. O painel mostra qual.
- **Teto** [fonte]: não achei limite de vitórias nos desafios que li; o que satura é o efeito (`LDRLimit`, `capMagnitude`). "Teto" vira: a próxima vitória melhora menos de 1% do efeito.
- **Quando sugerir:** só no momento do reset, e só o melhor.

## 8. Ações sem volta: uma chave para cada
| Chave no painel | Início | Observação |
|---|---|---|
| Auto-Praise | **ligada** | |
| Auto-Adore, Auto-Transcend | desligadas | independentes; TAP completa só com as três ligadas. Com uma desligada, o script para antes dela e sugere |
| Auto-Metaphysics, Auto-Burn Paragon | desligadas | separadas: gastar não é queimar |
| Auto-Shatter, Auto-Refine Time Crystals, Auto-Sacrifice | desligadas | F7 |
| Auto-Cryptotheology, Auto-Pacts, Auto-Feed Leviathans | desligadas | F7 |
| Auto-Policies | desligada | só para políticas fora do plano aprovado |
| Auto-Reset, Auto-Start Challenge | desligadas | só agem com a meta da partida cumprida |

- **Reset antes dos 130: o script pode sugerir, nunca clica**, mesmo com Auto-Reset ligada.
- Desligada = o painel sugere, com motivo e ganho. O plano é calculado **com as chaves como estão**.
- Antes de cada ação dessas (menos Praise), o script guarda uma cópia do save. Adore tem "desfazer" por 20 s; Transcend não tem.
- **Testes internos:** a campanha em Node recebe `autorizacoes` com tudo ligado, inclusive reset antecipado, e joga várias partidas sozinha. Essa opção vem de fora do script; o gate reprova a versão se ela estiver embutida ou se algum padrão mudar.

## 9. Validação
**Corpus de saves** (jogos próprios em Node, nunca o save de um jogador):
- 60 partidas gravando nos anos 25, 50, 100, 200 e 300 = 300 saves.
- Origem: 1/3 plano campeão alterado (10-40% dos itens removidos, trocados ou adiados); 1/3 estilos ruins (sem armazém, só ciência, políticas erradas, jogador parado); 1/3 com prestígio de 0 a 300 paragon e scripts antigos.
- **70% para ajustar, 30% guardados** só para aprovar cada fase.

**Medidas**
| O quê | Meta |
|---|---|
| Mortes | 0 |
| Custo extra contra busca offline de 5 min do mesmo save (amostra de 40), jogado no motor real com seeds iguais | mediana ≤ 3%; p90 ≤ 8% |
| Ganho sobre o seguidor sem replanejar | melhor em ≥ 80% dos saves |
| Tempo do primeiro plano / leitura | p95 ≤ 500 ms / ≤ 5 ms |
| Previsão de +50 anos contra o jogo | mediana ≤ 3%; p90 ≤ 6% |

**Paridade, em três níveis:** fórmula (mesmo estado, mesma taxa: ≤ 0,5%); trajetória (+50 anos); ordem (o melhor plano no modelo também é o melhor no jogo). O terceiro importa mais: a busca explora erros do modelo (o campeão previa 385 e deu 409).

**Campanha:** jogar 10 partidas seguidas no motor real é caro. O planejador de fora é validado no modelo; o motor real confirma 3 seeds de 3 partidas encadeadas e, só no fim da fase, 1 campanha inteira.

Tudo pelo runner, 1 job por vez. Corpus inteiro só ao fechar a fase; no dia a dia, 20 saves.

## 10. Fases
Tamanho: P = 1-2 tarefas; M = 3-5; G = 6 ou mais.

**F0 - Retomada e segurança (P/M).** Consertar a retomada (item 1 do BACKLOG); Leitor; painel com pausa e modo "só observar"; cópia do save; aviso de versão e de outro script.
*Pronto:* gate `late` ≥ 61; 24 seeds com média ~406; 0 mortes; modo observar com 0 ações em 50 anos.
*Risco:* remendos na retomada que a F2 tornará inúteis. Limite de 2 rodadas.

**F1 - Modelo a partir de um save (G).** Modelo JS oficial, prestígio, metas, corpus.
*Pronto:* do ano 0, mesmo resultado do `sim.h` (≤ 0,1%); metas de previsão da seção 9; velocidade em JS medida.
*Risco:* **o maior do projeto.** Saves caem em estados que o modelo nunca viu. Se o JS passar de 3x o tempo do C++, reduzir horizonte e biblioteca.

**F2 - Replanejar no navegador (M/G).** Worker, etapas, classes A/B/C.
*Pronto:* todas as medidas da seção 9; 60 min no navegador sem quadro > 50 ms causado pelo script; no máximo 1 recálculo por 5 anos sem intervenção. Passou, liga **direto no save real** e segue para a F3. Antes: trocar o `loader.user.js` (com autorização), guardar cópia do save e testar o Worker no navegador. Volta para "só observar" se houver morte, erro ou previsão com mais de 8% de erro em 50 anos.
*Risco:* trocar de plano sem parar; o planejador explorar erros do modelo.

**F3 - Religião e conselho de reset (M).** TAP, chaves da seção 8, "resetar agora ou esperar".
*Pronto:* fórmulas ≤ 0,5%; sequência de 2 partidas no modelo melhor que resetar sempre aos 130, em ≥ 80% de 20 casos.
*Risco:* o valor do reset só aparece na partida seguinte.

**F4 - Energia e Lua (M/G).** Energia, óleo, urânio, Orbital Launch, Moon Mission, Lunar Outpost, técnica Metaphysics.
*Pronto:* 0 dias em déficit causado pelo script; Metaphysics pesquisada em 20/20 seeds. *Risco:* oscilar liga/desliga; o inverno; aumento da lista de itens.

**F4b - Campanha de Metaphysics (G).** Planejador de fora, compra dentro da partida, tabela de custo por partida.
*Pronto:* no modelo, vence "sempre 130" e "sempre 170" no tempo somado; previsão de cada partida confirmada no motor real com erro ≤ 5%; 0 mortes. *Risco:* o erro do modelo se soma entre partidas; recalcular a cada reset. Acima de ~170 gatinhos nada foi medido.

**F5 - Resto do espaço (G).** *Pronto:* Helios em 20/20 seeds; previsão p90 ≤ 8%. *Risco:* a lista de itens cresce e deixa a busca lenta; compensar com marcos.

**F6 - Desafios (M).** Winter, Anarchy, Energy, Black Sky e Pacifism.
*Pronto:* cada um vencido em 10/10 seeds; adicionar um desafio não mexe no planejador. *Risco:* exceções espalhadas pelo jogo (79 linhas do código).

**F7 - Unicórnios, Leviathans, Time Crystals (G).** Dividir em três: unicórnios; TC e Shatter; Leviathans e relíquias. Depois, Atheism, 1000 Years e Unicorn Tears. Pactos: chave da seção 8.
*Pronto:* definir ao chegar lá, com saves reais. *Risco:* muito sorteio e pouca referência.

## 11. O que faltou na lista
1. **Aba em segundo plano (crítico).** O jogo usa um Worker como relógio e continua rodando; o `setInterval` do script pode ser freado para 1 vez por minuto, uns 30 dias de jogo [a medir]. Risco para a comida. O pulso deve vir do nosso Worker; até lá, a F0 aumenta a reserva quando a aba está oculta.
2. **Jogo fechado.** Com a opção ligada, o jogo avança até 10 anos ao voltar (40 com paragon) (`time.js:250`). Tratar como classe C.
3. **Jogo atualizado.** Comparar o hash das tabelas; se mudou, usar preços vivos e pausar ações sem volta.
4. **Outro script ligado:** pausar.
5. **O `loader.user.js` ainda baixa o script antigo.** Trocá-lo exige autorização.
6. **Bônus de dezembro:** o +10 de felicidade acaba em 31/12. Os 406 anos (~90 horas reais) foram medidos com ele; falta referência sem ele.
7. **Políticas já escolhidas** podem impedir o plano campeão; a biblioteca precisa de variantes.

Embaixadas e novas raças: F5. Fora por enquanto: mapa, Dark Paracosm, Holy Genocide e Sefirots.

## 12. Decisões do dono (2026-12-25)
1. Painel em inglês, com nomes do jogo; o resto em português (seção 2).
2. Depois dos 130: campanha de Metaphysics em ~7-10 partidas, com compras dentro da partida; Sefirots só mais tarde (seção 7).
3. Desafios: retorno em 10 a 20 partidas; três motivos para descartar (seção 7).
4. Reset antes dos 130: sugerir, nunca clicar. Religião com três chaves; toda ação sem volta tem chave; testes internos usam todas (seção 8).
5. Depois da F2: ligar no save real e seguir para a F3 (seção 10).

**Ainda a confirmar**
- Auto-Reset e Auto-Start Challenge existem, desligadas, e só valem com a meta cumprida? (padrão: sim)
- Renaissance (750) conta para fechar a campanha em 7-10 partidas, ou fica logo depois? (padrão: o planejador compara as duas e mostra)

## 13. Fim de jogo: como modelar três mecânicas
Fonte: código do jogo. Nada foi simulado.

**Base comum.** As três são ciclos que se repetem. O modelo simula uma volta e mede ganho por **tick real**, não por ano, porque Shatter avança anos sem gastar tempo.

**1. Relic Engines**
- Fontes no modelo: (a) refinar 25 Time Crystals (TC) → `1 + BN × BP` relíquias (BN = Black Nexus; BP = Black Pyramid, efetivo); (b) Space Beacon: `0,01/dia × (1 + 0,1 × BN × BP) × (1 + 0,25 × nível do Entangler)`, reduzido na proporção se o teto de antimatéria for menor que 5.000; (c) Leviathans, 5% por troca, tratados pela média.
- O motor é BN × BP: o retorno é multiplicativo, então os dois sobem juntos. Uma BN a mais rende `BP` por refino; uma BP a mais rende `BN`. Compro a de menor `custo em ticks / ganho marginal` (BN custa relíquias; BP, unobtainium).
- BP pede 5 sorrow e some no reset; BN fica, e relíquias guardadas passam só × ρ (item 2). Logo, BN é investimento permanente, BP é custo de cada partida, e relíquias se gastam antes do reset se ρ < 1.
- Combustível de TC: unobtainium → Leviathans (5.000 por troca, ~0,25 TC). Com Resource Retrieval, cada Shatter devolve recursos de uma fração do ano. O ciclo fecha quando `(1 + calor por Shatter/100) × TC por Shatter > 1`, conta do próprio jogo (`diplomacy.js:1410`).
- Limites: calor (10 por Shatter, 5 após 1000 years; acima do máximo, +1% de custo por unidade), energia, teto de unobtainium, duração da visita. Shatter não parece render relíquia de Beacon [a confirmar].
- Otimização: taxa de crescimento do ciclo. Em cada passo, comparo refinar agora com investir o TC (Resource Retrieval, Chrono Furnace, Chronosphere) pelo tempo de retorno. Perto da meta, paro de investir e só refino.
- Destino das relíquias: a próxima melhoria de Cryptotheology que reduz mais ticks até a meta; cada uma ainda exige o TT mínimo.

**2. Positive-Material Resets**
- Retenção `ρ = 0,015 × Chronospheres`: acima de 1 com 67. Recurso bruto passa como `valor × ρ`. Produto de craft passa como `√valor × ρ × 100`, e só com Flux Condensator pesquisado na partida. TC não usa ρ: passa inteiro com Anachronomancy ou some. Sorrow passa inteiro.
- As Chronospheres somem no reset. A condição real não é só ρ > 1, e sim `ρ × (S - R + G) ≥ S`: S = estoque inicial, R = custo de reconstruir (inclusive as 67), G = produção da partida. Verifico **por recurso**; vale o pior.
- Se G < R, existe um estoque mínimo `S* = ρ(R - G)/(ρ - 1)`. Abaixo dele o ciclo encolhe; acima, cresce. Pouco acima de 67, S* é enorme, então o ótimo costuma ficar mais alto.
- Craft tem ponto fixo: sem gastar nem produzir, o estoque tende a `(100ρ)²`; acima, encolhe. Antes do reset, gasto o excesso de craft ou paro de converter recurso bruto.
- As reduções de preço são o maior multiplicador: a 67ª Chronosphere custa ~113x menos com Enlightenment até Renaissance (razão 1,25 → ~1,164). Logo, vem depois da campanha.
- Estoque herdado acima do teto pode ser gasto, mas não recebe produção até baixar.
- Custo escondido: cada Chronosphere dá 1% de chance por estação de Temporal Paradox, que para a produção comum por 10 dias ou mais (rende Void). Usar a média.
- Otimização: para cada quantidade n de Chronospheres, simulo o ciclo e escolho n e a hora do reset pelo maior `ln(S_final/S_inicial) / ticks`. Iniciar desafio zera as Chronospheres e quebra o ciclo: o custo do desafio inclui refazê-lo.

**3. Fast Paragon Farming**
- Ganho por partida: `P = gatinhos × (1 + bônus de Holy Genocide) - 70`, mais 1 por milênio atravessado. Os primeiros 70 gatinhos são custo fixo.
- Maximizo `P / T` na média de muitas partidas, com T em ticks reais, incluindo a subida. Resetar quando o próximo gatinho render menos paragon por tick que a média do ciclo. Método: chutar a taxa λ, maximizar `P - λT`, corrigir λ e repetir.
- Uma simulação dá a curva `T(gatinhos)` inteira: o ponto de reset sai barato; caro é o plano, que muda com λ.
- Aceleradores: bens herdados (Chronospheres), gatinhos herdados (Cryochambers, 1 cada, até o número de Chronospheres), reduções de preço das casas.
- Milênios por Shatter são uma segunda fonte: comparo `TC por 1.000 anos` com o valor desse TC em relíquias. Com ciclo de TC positivo, ela pode superar os resets.
- O valor do paragon cai: até 150 o bônus de produção é linear, depois satura em 200%; o armazenamento segue linear. Então a meta é "paragon até a compra X", nunca "o máximo possível".

**Ligação entre as três:** o planejador de fora (seção 7) decide qual ciclo rodar pelo maior ganho de tempo até a meta: Paragon → Metaphysics de preço → Chronospheres → ciclo positivo → TC → relíquias.
