# Proposta V3: fechar o ciclo no jogo real (2026-12-31)

**Situação:** proposta, ainda não aprovada. Se você aprovar, ela substitui a ordem do `PLAN.md` e do `BACKLOG.md`.

**Resumo:** o script joga bem a 1ª partida (chega a 130 gatinhos). Ele não sabe fazer o resto, da 2ª partida às Metaphysics. Boa parte do trabalho foi para um modelo do jogo, não para isso. A proposta é ligar o script no seu jogo já e construir só o que falta, testando no motor verdadeiro.

## 1. Por que não chegamos lá (em ordem de peso)

**1. Faltam peças no script. Não é verdade que "tudo foi implementado".**
- Não há código para comprar Metaphysics. O botão existe no painel, mas não faz nada ("not automated yet").
- Não há código de reset, só um conselho.
- A ordem de compra embutida foi feita para ir de 0 a 130 sem bônus. Usada na 2ª partida, para em 137 gatinhos (medido no modelo).
- A rota da Lua nunca foi completada no jogo de teste.

**2. Deixamos a realidade para o fim.** O plano mandava modelar o jogo inteiro antes de mexer no script. Na noite passada, o planner pôs a conferência no jogo em penúltimo lugar. **Esse erro foi do planner, não seu nem de quem executou.**

**3. Otimizamos antes de completar.** Comparamos 6.340 com 12.622 anos de uma campanha que só existe no modelo.

**4. A régua era fraca.**
- A comparação "775 contra 636 anos" e o conserto do ouro usaram **uma corrida** cada. Não sabemos quanto a sorte pesa na 2ª partida.
- O conserto do ouro foi rejeitado por parar em 166 de 170 gatinhos na partida 2, embora tenha feito a partida 3 chegar à meta. O teste não permite dizer se é bom.

**5. Metas demais** antes da primeira volta completa: TT, 170/220/320 gatinhos, Lua e menor tempo. No jogo de teste, a 2ª partida fez:

| gatinhos | ano | paragon no reset |
|---|---|---|
| 130 | 300 | 60 |
| 160 | 550 | 90 |
| 170 | 775 | 100 |

Os últimos 10 gatinhos custaram 225 anos (uma corrida só).

**6. O script não está jogando para você.** Pelos registros, seu jogo está em "Observe only" desde 25/12. Nesse tempo caberia mais que uma 1ª partida inteira.

### O que estava certo
- **O motor verdadeiro já roda sem navegador** (`tools/core`). O que é imitação é o modelo (`tools/model`). A campanha de vários resets só existe na imitação.
- O modelo serviu para a 1ª partida: a ordem achada nele foi confirmada em 24 de 24 jogos, 0 mortes.

### Isso está além do Opus?
Escrever um script que completa esse ciclo, não. Mas há limites reais:
- **Limite do modelo de IA:** ele não "sente" o ritmo do jogo. Escreve planos convincentes que podem estar errados; só medir resolve.
- **Falha do processo:** não ter medido cedo no lugar certo, e ter deixado uma noite inteira correr sem ponto de parada.

A maior incerteza é a rota da Lua; não posso garanti-la.

## 2. A primeira quest

> **No seu jogo real: um reset com pelo menos 60 de paragon e, na partida seguinte, a primeira Metaphysics comprada. 0 mortes.**

Quatro bandeiras, todas visíveis na sua tela:
1. 130 gatinhos.
2. Reset feito, 60 ou mais de paragon.
3. Lunar Outpost construído.
4. Enlightenment e Diplomacy compradas (5 de paragon cada). Golden Ratio (50) vem depois, na ordem que você definiu.

**Tempo de relógio:** 1 ano de jogo leva 13 minutos. A bandeira 1 leva uns **3,5 dias com o jogo aberto sem parar**. A 2ª partida até 130 leva uns 2,8 dias; a Lua ainda não foi medida. A campanha inteira do modelo (6.340 anos) daria uns 59 dias.

## 3. Direção recomendada

**Uma cabeça, um juiz.**
- **Cabeça:** o script segue uma lista por partida: a atual na 1ª, outra na 2ª. O replanejamento, que mira 130, fica desligado depois do reset.
- **Juiz:** a "Jornada", um teste novo que joga a partida 1 no motor verdadeiro, faz o reset do próprio jogo e continua na partida 2. Só jogos descartáveis.
- **Modelo:** vira gerador de ideias. Nada é aprovado por ele.
- **Busca automática:** só depois da quest, no motor verdadeiro (cerca de 180 primeiras partidas por hora), ajustando até 10 botões.

| Destino | O quê |
|---|---|
| **Manter** | script atual, `tools/core`, `gate.py`, runner, planos `g2` e `g3` como ponto de partida |
| **Congelar** | evolução do modelo, `fullPlan`, itens 10 a 14, item 2, item 5, F5 a F7, tabelas de TT |
| **Encerrar** | explicar a diferença 775 x 636; partida 4 com 320 gatinhos |
| **Arquivar após o seu ok** | PLAN e BACKLOG atuais, `DECISIONS_MAP.md` |

## 4. Backlog novo (um passo por chat)

### Fase 0: ligar o que já funciona
- [ ] **0.1 Conferir a versão publicada (3.10.0)** com as opções de fábrica, 8 jogos novos até 130. Se for continuar seu save, testar uma cópia dele (há um save de teste que trava em 62).
  *Pronto quando:* 8 de 8 chegam até o ano 420, 0 mortes. *Você vê:* tabela com o ano de cada jogo.
- [ ] **0.2 Ligar no seu jogo.** Exportar o save, desmarcar "Observe only", clicar em Run.
  *Pronto quando:* 24 h de jogo, 0 mortes. *Você vê:* a vila crescendo sozinha.

A partida 1 corre no seu PC enquanto fazemos a fase 1.

### Fase 1: a segunda partida
- [ ] **1.1 Criar a Jornada** (partida 1, reset do jogo, partida 2). *Pronto quando:* 1 jogo começa a partida 2 com 60 ou mais de paragon. *Você vê:* o ano de cada partida.
- [ ] **1.2 Medir a partida 2 com o script de hoje**, 4 jogos. *Pronto quando:* sabemos onde cada um para e o que falta. *Você vê:* uma linha por jogo.
- [ ] **1.3 Pôr a lista da partida 2 no script**, partindo de `docs/plans/camp/g2.plan`. *Pronto quando:* 8 de 8 chegam a 130 até o ano 350, 0 mortes, e a partida 1 piora no máximo 3%. *Você vê:* antes e depois.
- [ ] **1.4 Lua, parte A:** petróleo, Rocketry, Orbital Launch. *Pronto quando:* 4 de 4 lançam. *Você vê:* o ano do lançamento.
- [ ] **1.5 Lua, parte B:** Moon Mission e Lunar Outpost (petróleo, urânio, alloy). *Pronto quando:* 4 de 4 constroem. *Você vê:* o ano do Outpost.
- [ ] **1.6 Lua, parte C:** 5 unobtainium e a tecnologia Metaphysics. *Pronto quando:* 4 de 4 pesquisam. *Você vê:* o ano da pesquisa.
- [ ] **1.7 Comprar Metaphysics:** fazer o botão do painel funcionar, desligado de fábrica. *Pronto quando:* compra as duas primeiras no jogo de teste. *Você vê:* o botão ativo.
- [ ] **1.8 Ensaio geral:** Jornada completa em 8 jogos, depois `gate.py` e publicação. *Pronto quando:* 8 de 8 fecham a quest, 0 mortes. *Você vê:* as 4 bandeiras com o ano de cada uma.

Se seu jogo chegar a 130 antes da 1.3, o reset espera.

### Fase 2: ficar mais rápido e resetar maior (só depois da quest)
Você vê, em cada passo, uma tabela de antes e depois.
- [ ] **2.1 Tamanho do reset:** comparar 130, 150 e 170 na Jornada. *Pronto quando:* tabela de anos e paragon, 8 jogos cada.
- [ ] **2.2 Conserto do ouro:** repetir com 8 jogos, partidas 2 e 3 somadas. *Pronto quando:* aceito ou encerrado.
- [ ] **2.3 Partida 3**, com a lista `g3`. *Pronto quando:* 8 de 8 completam.
- [ ] **2.4 Regra do TT:** medir quanto custa cada TT no motor verdadeiro. *Pronto quando:* tabela.

As partidas seguintes, até Renaissance, só são detalhadas depois disso.

## 5. Regras de parada
1. **Passo sem resultado:** duas tentativas sem cumprir o "pronto quando" encerram o caminho.
2. **Noite:** no máximo um objetivo e 3 horas de testes. A conferência no motor vem **primeiro**. Falhou, para tudo.
3. **Sem veredito com uma corrida.** Diagnóstico pode usar uma; aprovar ou rejeitar pede 8 jogos com as mesmas sementes.
4. **Conserto se julga pela Jornada inteira**, não por um pedaço dela.
5. **Modelo não aprova nada.** Se discordar do motor, vale o motor.
6. **Trava da Lua:** se 1.4 a 1.6 gastarem 6 chats sem Outpost, parar. Alternativa: mais um reset sem Lua, para chegar com mais paragon, com seu ok.
7. **Três chats seguidos sem algo que você consiga ver:** parar e rever a direção.

## 6. Decisões suas
1. **Posso orientar você a ligar o script de verdade, e em qual jogo?** Recomendo jogo novo, que é o caminho mais testado, guardando antes uma cópia do atual. Se preferir continuar o atual, preciso do save exportado.
2. **Suspender, só até a quest, as regras "TT ≥ resets" e "mínimo de 170 na 2ª partida"?** Recomendo sim. As duas voltam na fase 2.
3. **Quem clica no Reset?** Recomendo você: o painel avisa e você confirma.
