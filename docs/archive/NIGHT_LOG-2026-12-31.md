# Noite de 2026-12-30: registro da sessão autônoma

**Resumo (ler primeiro):** sessão iniciada em 2026-12-30. Nenhum passo concluído ainda. Ver "Passos" abaixo.

## Orientações do dono (valem a sessão toda)
- Dono foi dormir; volta em pelo menos 8 horas. O chat principal **orquestra agentes** para implementar os próximos passos do backlog **em ordem** (inclui rodadas longas de simulação).
- Decisão que seria do dono: perguntar ao subagente `planner` (Opus) e seguir a recomendação. Registrar pergunta e resposta aqui.
- Continuar até esgotar o limite de uso, completar 8 horas de sessão, ou o dono voltar e mandar parar.
- Ao final, entregar: lista dos passos concluídos, achados de cada um, perguntas feitas ao planner, recomendações dele e status atual do projeto.
- (dono, durante a sessão) Passos que podem ser feitos em paralelo **devem** ser feitos em paralelo. Jobs pesados continuam 1 por vez (CLAUDE.md); no máximo 2 `worker` ao mesmo tempo.
- Este arquivo existe para isso não se perder na compactação do contexto. Atualizar ao fim de cada passo.
- Continuam valendo as regras do CLAUDE.md (1 job pesado por vez; testes pelo runner via `quick`; leitura pelo `quick`; commit a cada passo; `/finish` é só do dono).

## Passos
<!-- um bloco por passo: status, o que foi feito, achados, números, commit -->
### 10c.B (ordem inteira desde o início): CONCLUÍDO, não adotado (fica o 10c.A)
- Código: `--from-start` em runplan.js (7734f57).
- 30 min, partida 2, meta 170: sem a opção seed 1 = 636,0 anos, seed 2 = 849,0 anos; com a opção seeds 1 e 2 **não chegaram** (pararam em 166 gatinhos, faltando casas por madeira/minério/titânio).
- Achado: a seed muda muito o resultado (636 vs 849). Melhor ordem da partida 2: docs/plans/camp/g2.plan.
### 10c.C: código concluído (a4369c4), planos das partidas 3-4 pendentes
- `--plans DIR` (gN.plan / gN-whole.plan), `--carry-out`, alvos 130/170/220/320, HOUSING saiu da campanha (ainda exportado para o runplan).
- Sem `--plans`, saída idêntica à anterior (2 resets: 1769,4 anos). g2 com o plano 10c.A: 170 gatinhos em 636,0 anos.
- Partida 1 usa champion.plan (runplan não busca meta 130). Partidas 3 e 4: ~60 min cada no runner, após decidir o 10c.B.
### Item 11 (preços por recurso): implementado, aceite ainda não medido (8cb7f53)
- tools/model/prices.js, tools/harness/prices.js, prices.py; preço ainda não ligado ao planner (item 12).
- Smoke (2 de 12 saves, 50 anos): 0/2. Job `prices11`: **0/12** com os mesmos 3 recursos (precisa 9); por unidade 1/12. Agente em worktree fazendo o diagnóstico + 1 conserto (regra do planner).

### Item 12 (empregos por preço): código experimental em worktree (634d776, não integrado)
- `campaign.js --job-prices` (desligado por padrão). Smoke 2 resets: desligado = igual (1769,4 anos); ligado = 1845,5 anos (4,3% pior, não é veredito).
- Depois dos jobs longos: integrar em dev e rodar j12-base, j12-on, j12-m05, j12-m50 (`campaign.py --resets 6 [--job-prices] [--job-move X]`).

### Item 11: conserto feito, **não passou** (f56c266, em worktree; integrar depois do rp_g3)
- Diagnóstico: fast() somava a corrida toda (offline() só a 2ª metade); corrigido. 12 saves originais 0/12 → 0/12; outros 12 saves 1/12 → 2/12.
- Achado principal: a própria referência é instável: offline() com +10% concorda com +9,5%/+10,5% em só 3 a 6 de 12 saves, logo o critério 9/12 não testa nada de forma justa. Também: fast() dá valor a recurso com produção zero.

### Resultados dos testes curtos
- Item 12 (6 resets; base 3645,2 anos, TT 6): 5% dos gatinhos = 3644,5 (igual, sem ganho); 20% = 4845,5 e falhou (2/6); 50% = falhou na partida 1. **Item 12 encerrado como sem ganho** (regra do planner), fica desligado.
- 10c.D base ordem fixa (4 resets, 130/170/220/320): só 1/4; a partida 2 para em 137 gatinhos (3000 anos). Ou seja, sem ordem por partida as metas não são alcançadas.
- Campanha com planos (2 resets): 2249,5 anos, TT 5, 2/2.

### 10c.E: ferramenta pronta (56451d6, branch agent-10cE), ainda não rodada
- `planrun.py --games 2 3 --procs 2` joga a ordem no jogo real (em memória, sem save) e compara com o modelo (passa: meta, 0 mortes, até 10%). Não precisa do 10c.F para validar. Só roda se o 10c.D mostrar ganho (planner).

### 10c.C partida 3: concluída
- 220 gatinhos em **398,8 anos** (60 min de busca, 1 seed; alcança a meta desde o min 49). Plano: docs/plans/camp/g3.plan.
- Próximo: partida 4 (meta 320, 60 min).

### 10c.D/10d: preparado
- Patch `--until-perk` / `--tt-cap` em campaign.js (no scratchpad: C:\Users\Paulo\AppData\Local\Temp\claude\s\209219277611\scratchpad\campaign-10cd.patch), aplicar depois do rp_g4. Linha de chegada usada: até Renaissance e sua cadeia (decisão do planner; a alternativa de todos os 11 perks, 1.375 paragon, fica para o dono).
- Jobs: cd_fixo, cd_planos (`campaign.py [--plans docs/plans/camp] --resets 30 --until-perk renaissance`), depois tt_0/4/6/8/10.

### Achado: a espera da Lua pesa muito
- Com os planos, a partida 2 alcança 170 gatinhos em 636,0 anos, mas só **termina** em 1389,5 (cerca de 750 anos na rota da Lua esperando Metaphysics). Não é bug: o runplan otimiza só os anos até a meta de gatinhos.
- 3 partidas: 2648,3 anos (com Lua na partida 2) vs 2184,0 (`--no-moon`, mesmas 4 perks no fim da partida 3; comparação ainda não totalmente justa).

### 10c.D: primeira medição (sem a partida 4; commit 16c75a2 em worktree)
- O modelo da Lua está certo (os planos já compram moonMission/outpost/metaphysics; --no-moon só tira o empurrão). C (sem Lua) não é utilizável (falha na partida 14).
- Metas 130/170/220 até Renaissance: A (Lua desde a partida 2) 6340,3 anos, 10 resets; B (desde a 3) 5981,3 anos (-5,7%), 10 resets. **Nenhum atende TT >= resets (TT 8 em 10)**.
- Com metas padrão (320), a partida 4 falha com o g4.plan antigo (256 em A).

### 10c.C partida 4 (1ª busca, 60 min): não chegou a 320 (260 gatinhos), plano docs/plans/camp/g4.plan
- Campanha com esse plano (metas 130/170/220) falha na partida 6 (199 < 220): o plano da partida 4 (320) atrapalha as partidas pequenas. Medidas do 10c.D usam os planos das partidas 2 e 3 (docs/plans/camp3).
- Nova busca de 60 min (rp_g4b, seed 2, partindo do g4.plan) para tentar 320.

### 10c.D / 10d: resultados (planos das partidas 2 e 3, metas 130/170/220, até Renaissance)
| job | o que é | anos | resets | TT | sem-TT |
|---|---|---|---|---|---|
| cd_fixo | ordem fixa, sem planos | 12622,5 | 19 | 9 | 13 |
| cd_A3 | planos, Lua desde a partida 2 | 6340,3 | 10 | 8 | 3 |
| cd_B3 | planos, Lua desde a partida 3 | 5981,3 | 10 | 8 | 2 |
| tt_0 | teto de TT 0 | 4472,6 | 11 | 4 | 0 |
| tt_4 | teto de TT 4 | 5166,9 | 11 | 6 | 0 |
| tt_6 | teto de TT 6 | 5221,7 | 11 | 6 | 0 |
- Planos cortam os anos pela metade contra a ordem fixa. **Nenhum cumpre TT >= resets** (motivo em análise).

### Regra de TT (análise)
- Nenhum teste cumpre TT >= partidas (máx. TT9 em 10+; TT10 custa 210 mil de epifania, TT11 1,55 mi). Contando só resets antes de comprar Renaissance (10 partidas = 9 resets), o melhor é 6676 anos (--moon-from 3 --tt-cap 9 --extra 865), frágil (extra 820 dá TT8).
- Planner: resultado principal = "regra não cumprida"; a outra leitura é escolha do dono. Rodar 10c.E após a g4b; 10c.F não nesta noite; sem 3ª busca; nada novo após 05:30.
- **Perguntas para o dono:** a última partida (que termina comprando Renaissance) conta como reset? Pular a Lua na partida 2? Quanto vale cada TT em anos? Teste do item 11.

### Partida 4 (2ª busca) e campanha com 4 partidas
- g4b (60 min, seed 2): 260 gatinhos, não 320 (desvio do mínimo pedido). Commit 8970550.
- camp4_A (320 adiado): partidas 1-4 ok (860; 1389,5; 398,8; 2862,5 anos), partida 5 falha 231/260. camp4_B: falha na partida 4 (246/260). Sem chegada à Renaissance. Commit 155117a.
- 10c.E (1ª rodada): partida 2 no jogo real 826,9 anos e 161/170 vs modelo 636,0; partida 3 não rodou (modelo 211/220 sem o carry certo). 0 mortes. Em diagnóstico.

## Perguntas ao planner
<!-- pergunta, resposta resumida, o que foi feito -->
5. **Testar variantes sem a espera da Lua no 10c.D?** Sim, só no modelo: A = Lua a partir da partida 2 (atual, decisão do dono, fica o resultado principal), B = a partir da 3, C = sem Lua até as perks exigirem (checar antes como o --no-moon comprou perks: Metaphysics precisa de unobtainium). Comparar só na linha de chegada completa. Se B/C for >= 5% melhor sem "TT<", refazer g3/g4 com o próprio carry se der tempo. 10c.E/F só com A. **Pergunta para o dono:** a partida 2 pode pular a Lua e comprar as perks depois, se economizar X anos?
4. **Item 11 falhou de novo: redefinir a referência?** Não (mudaria o teste do dono depois de vê-lo falhar). Item 11 aberto "não passou"; item 12 parado "sem ganho" (usou preços offline; opção desligada); 13/14 seguem bloqueados. **Pergunta para o dono:** trocar o teste top-3 por um estável (ex.: média de vários boosts, provando antes que a referência concorda consigo em >= 9/12) ou abandonar empregos por preço? Sugestão do planner: decidir depois do 10c.D, pois a ordem de compras parece a alavanca maior.
Todas provisórias: decisões do planner que o dono pode reverter.
1. **"Mais caro" no item 11?** Anos ganhos com +10% de produção (mesma unidade para todo recurso). Manter aceite 9/12; "por unidade" só informativo. Se falhar: um diagnóstico + um conserto (máx. 90 min; olhar primeiro fast() que soma a corrida toda vs offline() só a 2ª metade, e empates no 3º), rodar 12 saves de novo e confirmar em outros 12. Se falhar de novo: item 11 fica "não passou"; item 12 só como experimento desligado com preços offline.
2. **Metas 130/170/220/320 fixas?** São mínimos; a busca não vai abaixo. Tamanhos maiores testar no 10d. Se a partida 4 não chegar a 320, usar o melhor >= 220 e deixar 320 para a 5ª (relatar). Teto de TT fica para o dono (ler TT no campaign.js; partida com "TT<" reprova).
3. **Ordem da noite:** fechar 10c.B (adotar --from-start só se >= 5% nas duas seeds) → prices11 → g3 → g4 (1 seed; --years 2000 se preciso) → 10c.D (mesma linha de chegada, TT >= resets) + tabela 10d → 10c.E só se 10c.D mostrar menos anos e 0 "TT<" (saves descartáveis) → 10c.F só se E passar e sobrar >= 90 min, **commit só em dev, sem PR/merge** (o loader serve a main). Em paralelo: consertos do 11 e código do 12 em **worktree separado**, merge em dev só entre jobs. Pular: 2ª seed de g3/g4, itens 13-14, item 2.

## Status atual do projeto
<!-- atualizar ao fim de cada passo -->
