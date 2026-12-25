# Arquitetura V3.5 / V4 - do "ano 0 até 130" para "qualquer save, qualquer meta"

Projeto de 2026-12-25 (planner). Nada aqui foi implementado. Marcas: **[medido]**, **[fonte]** (lido no código do jogo, pasta `../nuclear-unicorn/kittensgame`), **[a medir]**. Números de limite sem marca são pontos de partida a calibrar.

## Resumo
- **Recomendação:** manter o que deu certo (um modelo pequeno planeja, o seguidor executa) e fazer o modelo **partir do estado atual do jogo**. Hoje ele só sabe começar do ano 0.
- **Ordem:** F0 retomada e segurança → F1 modelo a partir de um save, com prestígio → F2 replanejar no navegador → F3 religião e conselho de reset → F4 energia → F5 espaço → F6 desafios → F7 unicórnios, Leviathans e Time Crystals. V3.5 = F0 a F2; V4 = F3 em diante.
- **500 ms não dá para uma busca do zero.** Uma avaliação do plano leva 35-40 ms em C++ [medido]; em 500 ms cabem umas 12. O campeão precisou de cerca de 449 mil.
- **O que dá:** um primeiro plano bom em até 500 ms, adaptando planos prontos, e melhora contínua em segundo plano, sem travar a tela.
- **Meta:** menos **tempo de jogo restante**, contado em ticks e não em anos do calendário, porque quebrar Time Crystals avança o calendário.
- **Ações sem volta** (Adore, Transcend, Shatter, pactos, reset, desafios): só sugeridas, até o dono ligar cada uma.
- **Desafios vêm depois de energia e espaço**, porque quase todos exigem os dois para vencer.
- **Maior gargalo:** confirmar no jogo real (99-241 partidas/hora [medido]), não planejar.

## 1. Onde o pedido difere do código do jogo
| Premissa | O que o código mostra |
|---|---|
| Plano sob medida em < 500 ms | Só como primeiro plano adaptado (seção 5). |
| Falta de energia é como falta de comida | Não mata gatinhos. Corta `productionRatio` e `magnetoRatio` na proporção produção/consumo, com piso de 25% (`resources.js:1098`, `buildings.js:181`), e para a antimatéria (`game.js:4382`). Tratamos como limite rígido **por escolha**. |
| Metafísica reduz o preço dos prédios | Só dos prédios da aba Bonfire (`buildings.js:2568`). Espaço usa a razão fixa (`space.js:1402`); religião também (`religion.js:1885`). |
| Black Obelisk → Dark Paracosm | São os dois extremos: Obelisk pede TT 1; Dark Paracosm pede TT 27 e 230 mil relíquias. Há nove melhorias no meio. |
| Ordem estrita TAP | Certa no meio da partida. **Antes de um reset** é melhor Praise → Transcend → Adore: a fé parada quase toda se perde, então vira Worship antes [deduzido das fórmulas, a simular]. |
| Adore é decisão manual | O reset já faz um Adore automático se Apocrypha estiver comprada (`game.js`, `_resetInternal`). O botão rende 1% a mais. |
| Desafios são regras a escrever | O jogo já os traz como dados (`effects`, `stackOptions`, `checkCompletionCondition` em `challenges.js`). Lemos daí e escrevemos só as exceções. |

A página da wiki confirma a TAP e recomenda juntar 1,5-2x o custo antes de um Transcend; ela mesma admite que as tabelas podem não ser ótimas. Usar como ponto de partida, não como regra.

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
6. **Painel:** estado, próximo passo, motivo, tempo restante, alertas.

**Uma fonte só.** Hoje há fórmulas em `sim.h`, no script e no jogo. Regra nova:
- **Dados** (preços, razões, efeitos, requisitos): gerados do jogo por `dump.js`/`gen.js`, com saída em JS e em C++. No navegador, o Leitor manda os preços e razões vivos por cima da tabela.
- **Fórmulas:** o modelo em JS é o oficial, igual no Node e no Worker, e é colado no script por uma ferramenta (como `embed_plan.js` já faz com o plano).
- **C++:** fica só na busca longa offline. Um teste compara os dois em 1.000 pares plano/snapshot (diferença ≤ 0,1%). Se o JS ficar até 2x mais lento [a medir], aposentar o C++.
- WASM fica fora: o dono já o descartou para o motor, e não há compilador instalado.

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
- **Metas longas:** dividir em marcos, com horizonte de 30-60 anos por busca e uma estimativa do valor do que sobra no fim. Sem essa estimativa, o plano ficaria míope.
- **0 mortes** é restrição, não parcela do custo.

## 5. Planejamento no navegador
**Medição [medido, 1 thread, plano campeão, janela 13]:** 50 anos = 3 ms; 100 = 7,6; 200 = 14,7; até o fim = 35 ms. O estado ocupa 1,7 KB, então guardar cópias no meio do plano é barato: mudar o passo 300 não obriga a recalcular os 299 anteriores.

**Etapas**
1. **Até 500 ms, primeiro plano:** pegar 4-8 planos de uma biblioteca (por fase do jogo, prestígio e políticas), retirar o já feito e o bloqueado, incluir requisitos que faltam, avaliar e enviar o melhor.
2. **Até 10 s, conserto:** mudanças pequenas só nos próximos 30-60 anos.
3. **Até 2 min, melhora:** a mesma busca do `sa.cpp`, a partir do plano atual. Depois o Worker dorme.

Sempre existe um plano válido, e parar em qualquer momento é seguro.

**Mensagens**
| Direção | Mensagem |
|---|---|
| página → Worker | `iniciar{tabelas, biblioteca}`, `planejar{id, snapshot, meta, planoAtual, limiteMs}`, `avaliar{id, snapshot, plano}`, `cancelar{id}` |
| Worker → página | `pronto`, `plano{id, tickBase, itens, custo, custoAtual, final}`, `avaliado{id, custo}`, `erro{id, motivo}` |

O Worker trabalha em blocos de até 50 ms para conseguir ouvir `cancelar`.

**Plano velho.** Ao chegar, a página descarta o plano se o `id` não for o último, se houve evento forte (seção 6) ou se algum item ficou bloqueado. Senão, desconta o que foi comprado e troca apenas se o ganho previsto for maior que **1 ano e 2% do restante**.

**Permissões do navegador.** O script roda na própria página (`@grant none`) e cria o Worker por Blob URL. O próprio jogo faz isso para seu relógio (`game.js:5263`), e `kittensgame.com/web/` respondeu sem cabeçalho CSP em 25/12 [medido]. Falta testar no navegador real.

**Se o Worker falhar** (não criar, erro, 5 s sem resposta): seguir o plano atual e avisar. Uma nova tentativa; depois, só a etapa 1 em fatias de até 4 ms por quadro. Nunca rodar a busca longa na página.

**Custo na tela:** ler o snapshot em até 5 ms, no máximo a cada 10 s. O cálculo em si não ocupa a thread da página.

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
**Prestígio (F1, só leitura).** Paragon: +1% de produção por ponto, com retorno decrescente até 200%; armazenamento +0,1% por ponto. Burned paragon tem teto de 100% na produção e armazenamento de 0,05% por ponto (`prestige.js:557-576`); as duas regras mudam no "futuro sombrio". Razões de preço vêm vivas do jogo. Comprar metafísica: nunca; no máximo, sugerir.

**Religião (F3).**
- Estado: fé, Worship, epifania, TT. Fórmulas em `religion.js:1549-1691`.
- Teto do Solar Revolution: retorno decrescente com limite `10 + 0,05 × TT × obeliscos` (10 = 1.000%), mais TT se Atheism foi vencido.
- Ganho do Adore: `Worship / 1 milhão × (TT+1)²`, e o Worship volta a zero.
- **Regra do Adore no meio da partida:** só se a fé em estoque, mais 1 ano de produção, devolver ≥ 90% do bônus solar anterior, **e** o modelo prever ganho. Transcend: só com epifania ≥ 1,5x o custo, ou se a partida estiver no fim.
- TAP é uma ação única para o planejador, para ele nunca parar no meio.

**Energia (F4).** Consumo ≤ 95% da produção **de inverno**. Compra que passe disso exige antes uma fonte de energia. Se faltar, desligar consumidores na ordem de menor valor. É ação reversível, mas conta como intervenção se o jogador religar.

**Espaço (F5).** Foguetes são itens com preço, requisito e **tempo de viagem** (`routeDays`); prédios têm requisito de planeta alcançado. O preço em óleo cresce 1,05 por unidade, diferente dos demais. Antimatéria entra como produção anual, não por tick.

**Unicórnios, Leviathans e Time Crystals (F7).**
- Cadeia: Unicorn Tomb → Ivory Tower → Ivory Citadel → Sky Palace → Unicorn Utopia → Sunspire. Marker e Graveyard → Necropolis têm liberação própria. A escolha é por retorno: tempo para recuperar as lágrimas gastas.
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
- **Quando sugerir:** somar o custo previsto da partida com o desafio e dividir pelo ganho permanente nas próximas 3 partidas. Sugerir só o melhor e só no momento do reset.

## 8. Ações sem volta
Todas começam em **"só sugerir"**, com chave própria no painel: Transcend, Adore, Shatter, sacrifícios, pactos, Leviathans, gastar relíquias, políticas exclusivas fora do plano aprovado, desafio e reset. Antes de Transcend, Adore, Shatter em lote ou pacto, o script guarda uma cópia do save. **Reset e início de desafio são sempre clicados pelo dono.** Adore tem "desfazer" por 20 s; Transcend não tem.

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

**Paridade, em três níveis:** fórmula (mesmo estado, mesma taxa: ≤ 0,5%); trajetória (+50 anos); ordem (o melhor plano no modelo também é o melhor no jogo). O terceiro é o mais importante: a busca explora erros do modelo, e o campeão previa 385 e deu 409.

Tudo pelo runner, 1 job por vez. O corpus inteiro só ao fechar cada fase; no dia a dia, 20 saves.

## 10. Fases
Tamanho: P = 1-2 tarefas; M = 3-5; G = 6 ou mais.

**F0 - Retomada e segurança (P/M).** Consertar a retomada (item 1 do BACKLOG); Leitor; painel com pausa e modo "só observar"; cópia do save; aviso de versão e de outro script.
*Pronto:* gate `late` ≥ 61; 24 seeds com média ~406; 0 mortes; modo observar com 0 ações em 50 anos.
*Risco:* remendos na retomada que a F2 tornará inúteis. Limite de 2 rodadas.

**F1 - Modelo a partir de um save (G).** Modelo JS oficial, prestígio, metas, corpus.
*Pronto:* do ano 0, mesmo resultado do `sim.h` (≤ 0,1%); metas de previsão da seção 9; velocidade em JS medida.
*Risco:* **o maior do projeto.** Saves estranhos caem em estados que o modelo nunca viu. Se o JS passar de 3x o tempo do C++, reduzir horizonte e biblioteca.

**F2 - Replanejar no navegador (M/G).** Worker, etapas, classes A/B/C.
*Pronto:* todas as medidas da seção 9; 60 min no navegador sem quadro > 50 ms causado pelo script; no máximo 1 recálculo por 5 anos sem intervenção.
*Risco:* trocar de plano sem parar; o planejador explorar erros do modelo.

**F3 - Religião e conselho de reset (M).** TAP, 2ª partida, "resetar agora ou esperar".
*Pronto:* fórmulas ≤ 0,5%; sequência de 2 partidas melhor que resetar sempre aos 130, em ≥ 80% de 20 casos.
*Risco:* o valor de um reset aparece na partida seguinte, e um horizonte curto o ignora.

**F4 - Energia (M).** *Pronto:* 0 dias em déficit causado pelo script; técnicas de energia em 20/20 seeds. *Risco:* oscilar liga/desliga; o inverno.

**F5 - Espaço (G).** *Pronto:* Helios em 20/20 seeds; previsão p90 ≤ 8%. *Risco:* a lista de itens cresce muito e a busca fica mais lenta; compensar com marcos.

**F6 - Desafios (M).** Winter, Anarchy, Energy, Black Sky e Pacifism.
*Pronto:* cada um vencido em 10/10 seeds; adicionar um desafio não mexe no planejador. *Risco:* exceções espalhadas pelo jogo (79 linhas do código consultam se um desafio está ativo).

**F7 - Unicórnios, Leviathans, Time Crystals (G).** Dividir em três: unicórnios; TC e Shatter; Leviathans e relíquias. Depois, Atheism, 1000 Years e Unicorn Tears. Pactos ficam só em alerta.
*Pronto:* definido ao chegar lá, com saves reais desse estágio. *Risco:* muito sorteio e pouca referência para comparar.

Cada fase sai sozinha e pode ser a última: a anterior continua útil.

## 11. O que faltou na lista
1. **Aba em segundo plano (crítico).** O jogo usa um Worker como relógio e continua rodando; o script usa `setInterval` de 4 s, que navegadores podem frear para cerca de 1 vez por minuto, uns 30 dias de jogo [a medir]. Risco para a comida. O pulso deve vir do nosso Worker; até lá, a F0 aumenta a reserva quando a aba está oculta.
2. **Jogo fechado.** Com a opção ligada, o jogo avança até 10 anos ao voltar (40 com paragon) sem o script (`time.js:250`). Tratar como classe C e oferecer "deixar seguro para sair".
3. **Jogo atualizado.** Comparar o hash das tabelas; se mudou, usar preços vivos e pausar ações sem volta.
4. **Outro script ligado.** Dois automatizadores brigam. Detectar e pausar.
5. **O `loader.user.js` ainda baixa o script antigo.** Sem trocá-lo, nada disto chega ao jogo real. Exige autorização.
6. **Explicar o motivo** de cada compra e recálculo no painel; sem isso, não há como confiar nas sugestões.
7. **Bônus de dezembro:** o +10 de felicidade acaba em 31/12. Os 406 anos foram medidos com ele; é preciso nova referência sem ele.
8. **Políticas já escolhidas** podem impedir o plano campeão; a biblioteca precisa de variantes.

Embaixadas e novas raças entram na F5, quando houver retorno. Fora por enquanto: mapa, Dark Paracosm, holyGenocide e compra de metafísica.

## 12. Perguntas ao dono
1. **Meta depois dos 130?** Padrão: menor tempo somado da 1ª e da 2ª partida.
2. **Resetar com menos de 130, se o cálculo mandar?** Padrão: pode sugerir, nunca clicar.
3. **Depois da F2, ligar no save real?** Padrão: sim, uma semana em "só observar" antes.
4. **O que o script pode fazer sozinho em religião?** Padrão: Praise sim; Adore e Transcend só sugeridos.
