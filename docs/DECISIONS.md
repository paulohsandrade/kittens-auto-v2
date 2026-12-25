# DECISIONS (binding user decisions, newest first; never edit old entries, add a new one that replaces them)
## Summary (max 12 lines: the decisions in force right now)
- 2026-12-24 - Caminho rápido (`CAMINHO_RAPIDO.md`), Fase 0 primeiro; porte do motor para C++/Rust/WASM segue descartado.
- 2026-12-24 - Busca da Fase 4: campeã com ganho em seeds novas e 0 mortes pode ir para os DEFAULTS e commit em `dev`, sem merge na `main`.
- 2026-12-24 - Plano de velocidade aprovado; ciclo 40 na triagem (final sempre 20, 0 mortes); a régua `fresh` do `gate` só é ajustada ao promover a campeã da Fase 4 para `main`.
- Fase 3b-4: meta é Navigation em 18/20 seeds até o ano 380 (0 mortes).
- Fase 3b-3: meta é Astronomy em 18/20 seeds até o ano 160 (0 mortes).
- 2026-12-23 - Comprar Gold Ore e ligar a fundição por ouro para o 1º templo (est. ~2,5k madeira + 5k minerais) - exceção só para o templo; fora dele, fundição por ouro continua sem valer.
- Arquitetura do v2 e 20 parâmetros iniciais aprovados (`docs/ARCHITECTURE.md`).
- ≤ 0,15 ms é a média por ciclo do script; o recálculo do jogo nas compras é medido à parte.
- Descontar o bônus dos compendiums no teto de science (Fases 2 e 3).
- `docs/GAME_KNOWLEDGE.md` é "referência" (até 5000 palavras): não encurtar.
- PR: sempre fazer o merge na `main`, a não ser que o dono diga o contrário.
- No ano 50 só reprovam mortes ou erros, não pequenas quedas de população.
- Traço do líder: lista de prioridade `leaderTraits` no genoma.
- Início mais lento por causa da theology (3b-1) é aceito; `gate.py` pode reprovar `fresh` e `late` até a Fase 3 terminar.
- Medições (seeds.py/corerun.js) usam `--stop-when <marco>`; `--years` é só teto de segurança (dono, 2026-12-23).

## Log
- 2026-12-24 - Seguidor do V3 (decidido pelo planner/Opus, execução autônoma): progresso do seguidor salvo em localStorage `kgAuto.progress` e validado contra o jogo; modo de retomada só liga após 5 anos de jogo sem casa em save estranho.
- 2026-12-24 - Retomada de save no V3 (decidido pelo planner/Opus, execução autônoma): modo de retomada só se o jogo já tem moradia; um lugar na janela por construção, faixa de moradia segura, resgate de armazém/ciência; sem replanejar. Gate: load/deaths/stall nunca relaxam; se late/fresh (números do script antigo) falharem, reportar e não mexer em `baselines.json` (decisão é do dono).
- 2026-12-23 - 3c-4: harbor entra como armazém; fundição por ouro liberada após navigation quando falta blueprint ou titânio; blueprints por troca; Concrete Huts só entra se o ganho de tempo compensar (do zero não é comprado até o ano 800; comprado no ano 613 a partir de um save antigo y600).
- 2026-12-23 - 3c-3: cadeia fixa até Ironwood Huts depois de astronomy e antes de navigation; stoneBarns e reinforcedBarns entram porque sem eles 15k wood e 3k iron não cabem; sem parâmetro novo.
- 2026-12-23 - Toda corrida de medição (seeds.py/corerun.js) usa `--stop-when <critério>` e encerra ao atingir o marco da fase; `--years` é só o teto de segurança. Vale para todas as próximas sessões (dono). Mortes após o marco: medir também uma rodada curta sem parada.
- 2026-12-23 - Concrete Huts volta à meta da 3c-4 ("cadeia até Concrete Huts", pedido do dono; substitui a saída dele da 3c).
- 2026-12-23 - 3c-2: fundição por ouro para trocas não ligada (ouro do ferro basta: mínimo 47-75 em 20 seeds); meta atual tem prioridade, navio usa a sobra.
- 2026-12-23 - Fase 3b-4: limite de Navigation fixado em até o ano 380 (medido: 20/20 seeds, anos 364 a 372, 0 mortes, 0 erros).
<!-- - YYYY-MM-DD - <decision> - <why / what was rejected> -->
- 2026-12-23 - Aceito o início mais lento da 3b-1 (24,25 gatinhos no ano 50 vs 32,5; theology em 20/20, ano mediano 99) - recusado começar theology mais tarde (regra nova).
- 2026-12-23 - O requisito de Gold Ore e 1+ troca em 18/20 passa da Fase 3a para a 3c - sem as Zebras, manter a fundição por ouro custa mais do que rende (31,4 vs 34,3).
- 2026-12-23 `gate.py` reprovar `late` (55 vs 62,5) é esperado enquanto a Fase 3 (trocas, titânio, Fascism) não existe no v2: a Fase 2c fecha assim.
- 2026-12-23 - No ano 50 só reprovam mortes ou erros; pequena variação de população intermediária não trava melhoria de médio/longo prazo - aceito: 35,9 contra 36,2 no líder.
- 2026-12-23 - Traço do líder é uma lista de prioridade no genoma (`leaderTraits`: engineer ("Artisan"), scientist, merchant, wise) - substitui o wise fixo: craft e ciência pesam a corrida toda.
- 2026-12-23 - Sempre fazer o merge do PR na `main`, a não ser quando o dono especificar o contrário.
- 2026-12-23 - Fase 3b-3: meta fixada em Astronomy em 18/20 seeds até o ano 160 - 1ª medição (20 seeds): anos 153 a 157.
- 2026-12-23 - Arquitetura do v2 e genoma inicial de 20 parâmetros aprovados - alternativas descartadas na seção 9 de ARCHITECTURE.
- 2026-12-23 - ≤ 0,15 ms vale como média por ciclo do script, com o recálculo do jogo medido à parte - cada compra faz o jogo gastar ~0,25 ms sozinho.
- 2026-12-23 - Descontar o bônus dos compendiums no teto de science nas Fases 2 e 3.
- 2026-12-23 - GAME_KNOWLEDGE.md classificado como referência em vez de encurtado.
- 2026-12-23 - Só o teste rápido de 1 seed roda direto no chat; todos os demais (gate, bench, várias seeds) vão pelo runner.
- 2026-12-23 - Fase 3c dividida em 3c-1 (produção), 3c-2 (navio e Zebras), 3c-3 (Ironwood Huts) e 3c-4 (lotes de Ship) - não cabe num chat.
- 2026-12-23 - A meta da 3c troca Concrete Huts por Ironwood Huts - Concrete é inviável até o ano 500 e Ironwood reduz mais o preço das casas.
- 2026-12-23 - Na 3c-2, se o ouro da fundição de ferro não bastar para as trocas com as Zebras, a fundição pode rodar também por ouro - medir antes.
- 2026-12-24 - Fase 3d não aprovada após 2 correções do `fresh`: trabalho guardado em `wip/fase-3d`, `dev` fica na 3c-4 (regra do dono: reverter e parar). Na branch, Fascism só é comprado se compensar.
- 2026-12-24 - Dono: 3d entra na `dev` com o `fresh` do `gate.py` (28,0 no ano 50) como falha conhecida temporária; `main` intacta.
- 2026-12-24 - Dono: próximo alvo é a demora de ferro e carvão, checando se o excesso de navios tira ferro dos Harbors.
- 2026-12-24 - Dono: descartar a reescrita em C++/Rust/WASM. Próximos passos, nesta ordem: corrigir o `wake.js` e validar o `wake 200`; eliminar os ticks lentos por estoque baixo no `fastcore.js`; conectar os 4 parâmetros desligados e rodar a Rodada 2 (antes dela vinha a Rodada 2 direto).
- 2026-12-24 - Dono: continuar com Sonnet seguindo `docs/CAMINHO_RAPIDO.md`, começando pela Fase 0. Substitui a ordem "ticks lentos, depois Rodada 2". O modelo em C++ é aproximação para planejar, não porte do motor.
- 2026-12-25 - Dono: antes da Fase 4, melhorar a retomada de saves avançados do V3; as referências do `gate.py` não mudam por enquanto.
- 2026-12-25 - Dono: fazer o merge do PR 16 na `main` mesmo com o gate `late` reprovado (52 vs 62,5); o loader não muda.
