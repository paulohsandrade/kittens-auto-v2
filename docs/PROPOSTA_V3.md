# Proposta V3, refeita (2026-12-31)

Substitui a anterior. Base: planos antigos, git, código e jogo-fonte. Nenhum teste novo rodado. Detalhe: `docs/MATRIZ_FEATURES.md`.

## 1. Resposta direta

**Você tem razão: a ordem original era boa e foi abandonada.** A quest não falta inteligência para jogar; faltam peças no script que demos como prontas.

Hoje o script **não consegue** fazer a quest, por melhor que seja o plano:

1. **Não compra Metaphysics.** Sem código para isso; a chave do painel não faz nada.
2. **Não vai à Lua.** Uma trava descarta os itens da Lua, mesmo com o plano completo ligado. Sem Lua não há Metaphysics.
3. **Não reseta e não queima paragon.**
4. **Não faz Adore para ganhar TT.** Só o placar da campanha faz; por isso o script não sabe repetir TT 6 a 10.
5. **O planner fica cego depois de 130 gatinhos.** A meta 130 está fixa no código e worship não vale nada na conta.

O modelo faz quase tudo isso; essa diferença passou por "implementado".

## 2. Onde saiu dos trilhos

A ordem original: completar as mecânicas → **ligar tudo no script** → placar → **otimizador** → campanha.

| Quando | O que houve |
|---|---|
| 29/12, 19:54-20:28 | Lua e Metaphysics entraram **só no modelo** |
| 30/12, 14:33 | **Descarrilou aqui.** "Ligar tudo" foi fechado com a Lua bloqueada e sem perks, reset ou queima; o plano completo ficou desligado |
| 30/12, 15:12 | **Erro do planner, não do Sonnet.** O mapa de decisões adiou o otimizador e pôs dez passos na frente |
| 30/12, 19:55 | A campanha começou antes do otimizador |
| 30/12, 21:58 a 04:41 | Noite inteira afinando o **modelo**. No motor real, as partidas 2 e 3 saíram 22% e 30% mais lentas que o previsto |

Causa comum: "pronto" era aceito quando funcionava em um lugar só.

## 3. A quest, como você definiu

| Partida | Mínimo | Compras | Paragon disponível → gasto |
|---|---|---|---|
| 1 | 130 | nenhuma | 0 |
| 2 | 170 | Diplomacy e Enlightenment assim que possível; Golden Ratio em 155-160 | 60 → 60 |
| 3 | 220 | Divine Proportion em ~200 | 100 → 100 |
| 4 | 320 | Chronomancy, Astromancy; queimar o resto no fim | 150 → 75 + 75 queimados |
| 5 | maximizar | Vitruvian Feline no fim | 250 → 250 |
| 6+ | maximizar | Renaissance, no ponto que a simulação indicar | 750 |

A conta mostra:

- **Seus mínimos pagam as compras das partidas 2, 3 e 5 sem sobra.** Um gatinho a menos na 1, 2 ou 4 atrasa a compra seguinte. São portas, não sugestões.
- **A partida 2 precisa chegar à Lua**, porque a ciência Metaphysics se perde no reset. O placar só inicia a rota da Lua ao atingir 170, então "assim que possível" era impossível: ele chega a 170 no ano 636 e termina no 1.389.
- **Renaissance:** com resets de 320, os 750 ficam disponíveis na partida 8; com resets de 445, na 7.
- **1 TT por partida é realista no começo e caro depois.** Worship para cada nível: 12 mil, 12 mil, 26 mil, 90 mil, 396 mil e quase 2 milhões no sexto. Confirma: ideal, não regra.
- **Ordem no fim da partida:** hoje Transcend vem antes do Adore, e o worship só vira TT na partida seguinte. Proposta: Praise, Transcend se já der, Adore, Transcend de novo.

**Objetivo novo:** X gatinhos no menor tempo, com o máximo de worship para virar TT no fim. "TT ≥ resets" sai do código.

## 4. Backlog novo

Cada passo cabe em um chat. "Motor real" é o jogo rodando em Node, sem tocar no seu save.

### Fase A: fechar as features em todos os lugares

| # | Passo | Pronto quando |
|---|---|---|
| A1 | **Jornada:** várias partidas seguidas no motor real, com reset de verdade | partida 1 → reset → partida 2 começa com 60 de paragon, em 3 sementes |
| A2 | Script: fecho da partida, reset e chave de auto-reset (**desligada** no jogo, ligada na simulação) | a Jornada reseta pelo script; com a chave desligada, nunca reseta |
| A3 | Script: destravar a Lua, até a ciência Metaphysics | pesquisada no motor real, 3 sementes, 0 mortes |
| A4 | Script: comprar Metaphysics e queimar paragon | as compras das partidas 2 e 4 acontecem em saves de teste |
| **M1** | **Primeiro fruto visível:** partidas 1 e 2 inteiras, sem ajuda | 170 gatinhos e os 3 perks comprados, 3 sementes, 0 mortes |
| A5 | Planner: meta livre no lugar do 130 fixo; worship e TT entram na conta | de um save com 130, ele propõe plano para 170 |
| A6 | Placar e buscador com as mesmas regras: Lua desde cedo, perks na busca, fim de partida novo | nenhuma regra "TT ≥ resets" no código |
| A7 | Ligar o plano completo (trocas, embaixadas, missões) | o save travado em 62 gatinhos chega a 130 e o teste geral passa |
| A8 | Worship: padres, festival e ouro para Solar Revolution, um de cada vez | cada um medido no motor real; entra só se ajudar |
| A9 | Conferir modelo x motor real nas partidas 2 a 4 | diferença de até 10%, 6 sementes |

M1 é prova de que as peças funcionam, não a campanha otimizada.

### Fase B: experimento do otimizador

**Não congelo o otimizador nem o modelo.** Os números dizem o papel de cada um:

| | Partida 2 por hora neste PC |
|---|---|
| Modelo | ~32 mil (16.299 em 30 min) |
| Motor real | ~80 (estimativa) |

Uma busca de 16 mil tentativas no motor real levaria ~8 dias; por isso **o modelo procura e o motor real julga**. Nenhum resultado só do modelo é aceito.

| Candidato | Como decide |
|---|---|
| **Lista** | procura a melhor ordem fixa antes da partida |
| **Puro** | sem lista: a cada momento compra o que mais adianta a meta, em anos |
| **Híbrido** | parte da lista e recalcula as próximas ~100 compras durante a partida |

- **O que se procura:** ordem de construções, ciências, Lua e perks; momento de cada perk; empregos e trocas; momento do reset.
- **Nota:** primeiro as portas (0 mortes, mínimo de gatinhos, perks da partida). Entre os que passam, menos anos, com desconto pelo progresso até o próximo TT.
- **Teste justo:** quatro inícios (partidas 1 a 4), 30 min de busca por candidato e início, 6 sementes no motor real.
- **Custo:** 12 buscas × 30 min = 6 h, mais ~72 partidas no motor real, estimadas em 1 a 2 h. Uma noite.
- **Vence** quem for 5% mais rápido que a Lista na mediana, sem perder TT, em 3 dos 4 inícios, e não piorar a partida 1 em mais de 3%. Empate: fica a Lista, mais simples.
- **Limite:** duas rodadas. Depois, segue o melhor que houver.

### Fase C: campanha das Metaphysics

| # | Passo | Pronto quando |
|---|---|---|
| C1 | Partidas 1 a 4 com o vencedor | mínimos 130/170/220/320 e compras certas, 6 sementes |
| C2 | Partida 5: momento do Vitruvian | comparação de 3 momentos no motor real |
| C3 | Partidas 6+: ponto da Renaissance, e se Anachronomancy compensa antes | Renaissance comprada |
| **Fim** | **Quest fechada na simulação** | 6 Jornadas completas, 0 mortes; só então você testa no jogo real |

**Risco principal:** 320 na partida 4. O melhor plano do modelo parou em 260; sem os descontos na ordem certa não sei se 320 é alcançável. C1 responde. Se falhar, trago os números em vez de baixar o mínimo sozinho.

## 5. Itens antigos do backlog

Mapeamento antigo: `docs/archive/PROPOSTA_V3-2026-12.md`; fila atual: `docs/BACKLOG.md`.

## 6. Como não descarrilar de novo

1. **"Pronto" exige quatro colunas:** modelo simula, planner escolhe, script executa, motor real provou. A matriz fica no repositório e muda no mesmo commit.
2. **Quem executa não muda a ordem.** Pular ou adiar um passo só com a sua palavra, mesmo se a sugestão for do planner.
3. **O planner revisa em três pontos:** M1, fim da Fase A e fim da Fase B. Ele confere a prova, não o resumo.
4. **Rodada noturna só com passo que termina em resultado no motor real.** Afinar só o modelo não conta como entrega.
5. **Duas tentativas falhas no mesmo passo:** parar e trazer o motivo.

## 7. Uma decisão sua

**Quantos anos a mais vale 1 TT?** Sugiro aceitar até 10% de tempo extra na partida. A Fase B mostrará a tabela "anos x TT" para você ajustar.

**Primeiro passo se aprovar:** A1. PLAN.md e BACKLOG.md só mudam depois do seu sim.
