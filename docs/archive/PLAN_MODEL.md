# Plano: modelar tudo antes de otimizar (dono, 2026-12-29)

Substitui a ordem de fases de `ARCHITECTURE_V4.md` (seção 10) e o "menor tempo até 130" como juiz. O conteúdo técnico da V4 continua valendo como referência.

## Meta da campanha
- Menor **tempo total de jogo, somando as partidas**, até comprar o conjunto inicial de Metaphysics com Renaissance (~1.375 paragon, `ARCHITECTURE_V4.md` l.142), com **0 mortes**.
- **TT total ≥ número de resets** (TT adiantado conta). Pode pôr como priest todo gatinho que não seja necessário para a comida. Se os resultados forem ruins demais, o dono avisa e recalibra com menos TT.
- A 1ª partida pode passar de 130 gatinhos se isso render mais paragon ou TT depois.
- Da 2ª partida em diante: chegar pelo menos até a Lua, pesquisar Metaphysics e gastar o paragon.
- T(130) vira marco e teste de regressão (hoje 378,5 anos, 24 seeds).

## Como conferir a paridade
- **Foto:** um save, comparar valores do jogo e do modelo (produção, tetos, preços, felicidade, moradia, energia, bônus). **Foto dupla:** com e sem o item (efeito, próximo preço, o que libera).
- **Filme curto (1 a 10 anos, jogo de teste):** chegada de gatinhos, estações, luxos, prédio que desliga sem combustível, comércio, caça. Sorteios só batem na média.
- A foto roda **sem autocorreção** (`criar(snap, { calibrar: false })`). Molde: `tools/model/religiontest.js`.
- Copiar a **fórmula geral** do jogo (efeitos extraídos do próprio jogo), não item por item.
- Saves editados só em cópias descartáveis (dono, 2026-12-29); nunca o save do dono.
- Sem rodar T(130) por mecânica nos blocos 1 a 6.
- Bloco sem paridade em 2 rodadas: marcar o item como "não modelado" (o planner não pode rejeitá-lo por isso) e seguir.

## Três coisas por mecânica
1. O modelo simula o efeito. 2. O planner escolhe (hoje ~96 itens, e a busca só insere o que já está nas listas). 3. O script executa (hoje não compra Lua, perks, Apocrypha, Transcendence).

## Lacunas conhecidas (2026-12-29, por busca no código; confirmar no bloco 1)
O modelo tem preço e pré-requisito de 256 itens, muitos sem efeito: 6 de 33 prédios (calciner, steamworks, magneto, reactor, accelerator, brewery), 55 de 98 upgrades, 42 de 61 políticas. Fora da tabela: energia, poluição, segundo estágio de prédios, engenheiros, líder de verdade, embaixadas, desafios, espaço, ziggurat, cryptotheology, time, pactos. Comércio: só zebras.

## Primeira leva (~12 PRs; o script do dono não muda até o bloco 7)
| # | Bloco | PRs | Pronto quando |
|---|---|---|---|
| 1 | Motor geral e régua da foto | 2 | Itens já modelados com erro ≤ 0,1% nos saves atuais, sem autocorreção; relatório lista o que falta |
| 2 | Energia e indústria: steamworks, magneto, reactor, calciner, accelerator, óleo, urânio | 1 | Foto ≤ 0,1% com e sem falta de energia; filme sem combustível bate |
| 3 | Resto da Terra: upgrades, segundo estágio, poluição, políticas, brewery, engenheiros, líder | 2 | Cada item em pelo menos 1 foto dupla; ≤ 0,1% |
| 4 | Prestígio e religião: 40 perks, gastar paragon, Apocrypha, Transcendence, priests | 2 | Foto ≤ 0,1%; estado após reset igual ao do jogo |
| 5 | Espaço até a Lua e Metaphysics | 2 | Foto ≤ 0,1%; filme de 10 anos de unobtainium ≤ 2% |
| 6 | Comércio e embaixadas, raças do início | 1 | Preços exatos; ganho médio ≤ 2% |
| 7 | Ligar tudo: planner considera todos os itens e o script executa | 2 | Nenhum item da leva fora da lista; velocidade no limite; gate PASS; 0 mortes |

## Depois, nesta ordem
8. **Placar da campanha** (medição da F4b): encadear partidas com paragon, TT, Lua e perks; comparar quando resetar; valor em anos de +10 paragon e +1 TT; anos que a regra do TT custa por partida.
9. **Experimento do otimizador** (abaixo).
10. **Campanha completa** (resto da F4b).
11. **Segunda leva (~6-8 PRs):** resto do espaço (F5), unicórnios e ziggurat, desafios (F6), time, leviathans, cryptotheology, pactos (F7).

## Experimento do otimizador (fora do script do dono)
- A: planner atual com a lista. B: otimizador puro com "moeda única" (preço de cada recurso = anos economizados com um pouco mais dele, recalculado a cada replanejamento). C: híbrido (janela de ~100 compras entre todos os itens, mirando o próximo marco: 130, TT, Lua, reset). Mesmo tempo de cálculo.
- Prova 1: 12 saves fora do ajuste, tempo até 130. Prova 2: 12 saves aos 130, tempo até Apocrypha e Transcendence. Depois o melhor de B/C contra A no jogo de teste (6 saves por prova, mesmas seeds).
- Aprovado: Prova 1 no máximo 3% mais lento na mediana e 8% no p90; Prova 2 pelo menos 5% mais rápido em 9/12 no modelo e 4/6 no jogo; 0 mortes; dentro de 2 minutos.
- Desistir após 2 rodadas: mediana > 8% pior, sem ganho na Prova 2 ou morte. Se só a Prova 1 falhar, a lista segue até 130 e o otimizador assume depois.

## Riscos
- Velocidade no navegador: simulação mais lenta e ~250 itens em vez de ~96. Medir ao fim de cada bloco: até 1,5x seguir; acima de 2x parar e acelerar.
- Contas do planner, não simuladas: TT 5 possível (~400 mil de Worship), TT 6 arriscado, TT 7+ inviável com os bônus atuais; Transcendence (125 mil) volta a ser exigida a cada partida; 10 resets pedem ~208 gatinhos por partida em média, e acima de ~170 nada foi validado.

## Exige estratégia, não só modelagem
Políticas sem volta; o que desligar na falta de energia; empregos, líder, festivais; com quem negociar; quando fazer Adore, Transcend, virar priests e resetar; ordem dos perks.
