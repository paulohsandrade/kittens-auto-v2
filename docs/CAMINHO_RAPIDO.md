# Caminho rápido: planejar em um modelo pequeno, executar no jogo real

Data: 2026-12-24. Estado: **pesquisa com protótipo descartável; nada do script foi alterado.** Fase 0 aprovada (seeds 101-112: 444 vs 667, 0 mortes); próximo: Fase 1.

## Resumo
- **O problema não era a máquina, era o método.** V1 e V2 ajustam *regras* e precisam jogar o jogo inteiro para cada tentativa (~120-160 partidas/h).
- **A saída:** um modelo pequeno do jogo em C++ avalia uma *lista de compras* inteira em ~10 ms. Um algoritmo de busca melhora a lista. Um "seguidor" executa a lista no jogo real.
- **Velocidade medida:** 1,19 milhão de partidas/h neste PC (6 min = 119.019 partidas; no método antigo, cerca de 33 dias).
- **Resultado medido no jogo real (semente 1):** 130 gatinhos no ano **438** (ou 453, conforme a configuração), **0 mortes**. A V2, mesma semente e mesmo dia: ano **640**.
- **Ainda falta provar:** outras sementes e o navegador. É a Fase 0, e ela pode reprovar a ideia.

## 1. Por que V1 e V2 travaram
| Fato | Consequência |
|---|---|
| Uma partida até o ano 600-800 tem 2,4 a 3,2 milhões de ticks | minutos por partida, mesmo no núcleo rápido |
| 69-75% do tempo da V2 é o motor do jogo | otimizar o script tem teto baixo; só o motor já limita a ~850/h |
| 11 processos rendem só 4,1x | mais núcleos iguais ajudam pouco |
| A sorte move o resultado em 42-52 anos | cada comparação justa exige dezenas de partidas |
| Regras locais decidem "a melhor compra agora" | não enxergam que aço cedo vale mais que academia cedo |

Com ~150 partidas/h e tanto ruído, só dava para testar poucas ideias por noite.

## 2. A ideia
O jogo começa sempre igual, tem pouca sorte e, entre duas compras, quase tudo cresce em linha reta. Então:
1. **Modelo:** calcula direto quando a próxima compra será possível e pula até lá (até uma estação por vez). Clima, caça e comércio entram pela média.
2. **Busca:** muda a lista de compras (troca, insere, remove), mantém o que melhora (recozimento simulado).
3. **Seguidor:** no jogo real, compra a lista na ordem, com 12 a 25 itens à vista, e cuida de comida, empregos, caça e comércio pelos valores reais. Veta casa se a comida não for segura.
4. **Juiz:** o jogo real. O modelo só propõe; nunca aprova.

## 3. O que foi MEDIDO
**Velocidade:** 8-11 ms por partida em um núcleo; 1,19 milhão/h com 10 threads (parte vem de abortar cedo listas ruins).

**Partidas inteiras no núcleo real, semente 1, 0 mortes em todas:**

| Gatinhos no ano | 50 | 100 | 150 | 200 | 250 | 300 | 350 | 400 | Ano dos 130 |
|---|---|---|---|---|---|---|---|---|---|
| V2 0.18.1 | 28 | 40 | 45 | 62 | 65 | 73 | 84 | 94 | **640** |
| Plano otimizado, janela 25 | 39 | 60 | 65 | 72 | 82 | 97 | 108 | 115 | **438** |
| Plano otimizado, janela 12 | 39 | 60 | 66 | 74 | 84 | 97 | 107 | 113 | **453** |
| Controle: plano da V2 no seguidor | 29 | 40 | 45 | 61 | 65 | 68 | 79 | 85 | não chegou até o 470 |

O controle mostra que **o ganho vem do plano, não do seguidor**: com a lista da V2, o seguidor repete a curva da V2 até o ano 250 e depois fica pior que ela.

**Precisão do modelo:** para a lista da V2, previu 705-708 (real 640, +10%). Para a lista otimizada, previu 407 (real 438-453, ou seja, otimista em 7-10%). O erro é bem menor que a diferença entre as listas.

**Cuidado:** o ganho previsto pelo modelo (~300 anos) foi ~50% maior que o real (~190-200). A busca pode explorar erros do modelo, e a ordem entre planos parecidos ainda não foi testada.

**O que o plano faz de diferente:** aço, mineração profunda e carvão por volta do ano 67 (no jogo real); oficinas, minas e fundições cedo; academias só depois do ano 50; mais felicidade (templos, especiarias); portos e navios a partir do ano ~105.

**Conferência contra trapaça:** todas as ações passam pelos botões e funções do próprio jogo, que cobram o preço. O seguidor clica em "colher" 10 vezes por ciclo (V2: 20). Nenhum erro registrado.

## 4. O que NÃO está provado
- **Só uma semente.** A busca não usa semente, então não decorou a semente 1, mas o seguidor foi corrigido olhando para ela.
- **Só no núcleo rápido**, não no navegador.
- **Bônus de dezembro (+10 felicidade) ativo** em todas as partidas da tabela. Compare só entre elas, não com os 605/663 anos de outras datas.
- Versões iniciais do seguidor deixaram gatinhos morrer (até 20). A regra de comida foi corrigida, mas precisa de muitas sementes.
- As partidas inteiras rodaram direto, até 3 ao mesmo tempo, fora do runner. Isso foge da regra do projeto; daqui em diante, tudo pelo runner.

## 5. Alternativas avaliadas
| Caminho | Veredito |
|---|---|
| Reescrever o motor inteiro com paridade | Não. O teto já calculado (~840-1.170/h) é mil vezes menor que o do modelo, com meses de paridade |
| GPU (RTX 3050) | Não agora. Partidas cheias de decisões diferentes rendem mal em GPU, e a CPU já passa de 1 milhão/h |
| Nuvem | Não agora. O gargalo deixou de ser velocidade; passou a ser a fidelidade do modelo |
| Aprendizado por reforço (PPO) | Não. Pede muitos milhões de passos e um simulador rápido; a busca direta na lista é mais simples e já funcionou |
| Continuar ajustando pesos da V2 | Não. A CMA-ES da V1 rendeu 14,6 anos reais; este caminho rendeu ~190-200 em uma semente |

### Comparação com [ARCHITECTURE_V3_ROADMAP.md](ARCHITECTURE_V3_ROADMAP.md)
Os dois documentos concordam no centro: simulador macro + busca de sequência, sem GPU. As diferenças:
- **Fase 1 de lá (motor a 1.000+ jogos/h) deixa de ser urgente.** O modelo já faz 1,19 milhão/h; o motor real só confirma finalistas. Vale depois, para baratear as confirmações.
- **Tamanho do problema:** lá se estimam 150-250 compras por partida; a partida real medida teve mais de 1.000. Olhar só 5-7 compras à frente pode ser curto; aqui a busca avalia a partida inteira.
- **O que aproveitar de lá:** a busca em feixe curta serve bem para *replanejar* dentro do script quando a sorte desviar do plano (Fase 3). Sementes pareadas servem para a Fase 0.

**Decisão anterior revista:** o "porte para C++" foi descartado em 2026-12-24. Isto não é um porte: é um modelo aproximado e pequeno. Mesmo assim, reabre o assunto e precisa do seu OK.

**Lições antigas que pesam contra, e a resposta:**
- *"Ordem fixa custou +190 anos" (V1):* aquela ordem foi escrita à mão. Esta foi buscada entre 119 mil, e tem janela flexível.
- *"O otimizador explorou erros do simulador" (V1: −32,8 no simulador, −14,6 real):* o risco continua. Por isso todo plano passa pelo jogo real e cada erro achado corrige o modelo.

## 6. Plano, com critério de parada
| Fase | O que fazer | Segue se | Para se |
|---|---|---|---|
| **0. Prova** | Plano atual e V2 em 12 sementes, pelo runner, mesmo dia | média ≥ 100 anos melhor que a V2 e 0 mortes | ganho < 50 anos, ou mortes que a regra de comida não resolva |
| **1. Modelo fiel** | Comparar modelo e real em 5 planos diferentes; corrigir as maiores diferenças | erro ≤ 5% e mesma ordem de qualidade entre os planos | o modelo ordena os planos errado |
| **2. Busca longa** | Várias buscas de 1 h; os 10 melhores planos vão ao jogo real | melhor plano real ≤ 420 | sem ganho em 3 rodadas seguidas |
| **3. Script V3** | Seguidor limpo + lista embutida, 0 mortes, retomar um save no meio | passa nos testes e no navegador | — |
| **4. Depois dos 130** | Mesmo método para a próxima meta (energia, reset) | — | — |

Entre 50 e 100 anos de ganho na Fase 0: corrigir o seguidor e repetir uma vez.

**Referência:** seu jogo casual foi estimado em 325-430 anos. O plano já encosta nessa faixa, e a busca ainda melhorava quando parou aos 6 minutos.

## 7. Reproduzir
Pasta [prototipo-plano-rapido](prototipo-plano-rapido/): `sim.h` (modelo), `sa.cpp` (busca), `follow.js` (seguidor), `best1.plan` (plano otimizado), `v2_s1.plan` (lista da V2), `real_*.txt` (saída das partidas). Código de rascunho: serve de prova, não de base para a V3.
- Busca: `sa.exe v2_s1.plan saida.plan 6 10 12 1` (minutos, threads, janela, semente da busca)
- Jogo real: `node follow.js 1 best1.plan 470 25` (semente, plano, ano máximo, janela)
