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
### 10c.B (ordem inteira desde o início): em andamento
- Código: `--from-start` em runplan.js (commit 7734f57). Smoke de 1 min sem erros.
- Jobs de 30 min no runner: rp_A_s2, rp_fs_s1, rp_fs_s2 (base: seed 1 sem a opção = 636,0 anos). Adotar só se ganho >= 5% nas duas seeds.
### 10c.C: código concluído (a4369c4), planos das partidas 3-4 pendentes
- `--plans DIR` (gN.plan / gN-whole.plan), `--carry-out`, alvos 130/170/220/320, HOUSING saiu da campanha (ainda exportado para o runplan).
- Sem `--plans`, saída idêntica à anterior (2 resets: 1769,4 anos). g2 com o plano 10c.A: 170 gatinhos em 636,0 anos.
- Partida 1 usa champion.plan (runplan não busca meta 130). Partidas 3 e 4: ~60 min cada no runner, após decidir o 10c.B.
### Item 11 (preços por recurso): implementado, aceite ainda não medido (8cb7f53)
- tools/model/prices.js, tools/harness/prices.js, prices.py; preço ainda não ligado ao planner (item 12).
- Smoke (2 de 12 saves, 50 anos): 0/2 com os mesmos 3 recursos (indício de que pode não passar). Job `prices11` na fila (resultado em tools/runner/results/prices11.txt; passa com 9+/12).

### Item 12 (empregos por preço): código experimental em worktree (634d776, não integrado)
- `campaign.js --job-prices` (desligado por padrão). Smoke 2 resets: desligado = igual (1769,4 anos); ligado = 1845,5 anos (4,3% pior, não é veredito).
- Depois dos jobs longos: integrar em dev e rodar j12-base, j12-on, j12-m05, j12-m50 (`campaign.py --resets 6 [--job-prices] [--job-move X]`).

## Perguntas ao planner
<!-- pergunta, resposta resumida, o que foi feito -->
Todas provisórias: decisões do planner que o dono pode reverter.
1. **"Mais caro" no item 11?** Anos ganhos com +10% de produção (mesma unidade para todo recurso). Manter aceite 9/12; "por unidade" só informativo. Se falhar: um diagnóstico + um conserto (máx. 90 min; olhar primeiro fast() que soma a corrida toda vs offline() só a 2ª metade, e empates no 3º), rodar 12 saves de novo e confirmar em outros 12. Se falhar de novo: item 11 fica "não passou"; item 12 só como experimento desligado com preços offline.
2. **Metas 130/170/220/320 fixas?** São mínimos; a busca não vai abaixo. Tamanhos maiores testar no 10d. Se a partida 4 não chegar a 320, usar o melhor >= 220 e deixar 320 para a 5ª (relatar). Teto de TT fica para o dono (ler TT no campaign.js; partida com "TT<" reprova).
3. **Ordem da noite:** fechar 10c.B (adotar --from-start só se >= 5% nas duas seeds) → prices11 → g3 → g4 (1 seed; --years 2000 se preciso) → 10c.D (mesma linha de chegada, TT >= resets) + tabela 10d → 10c.E só se 10c.D mostrar menos anos e 0 "TT<" (saves descartáveis) → 10c.F só se E passar e sobrar >= 90 min, **commit só em dev, sem PR/merge** (o loader serve a main). Em paralelo: consertos do 11 e código do 12 em **worktree separado**, merge em dev só entre jobs. Pular: 2ª seed de g3/g4, itens 13-14, item 2.

## Status atual do projeto
<!-- atualizar ao fim de cada passo -->
