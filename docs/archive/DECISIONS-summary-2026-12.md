# Resumo antigo de DECISIONS.md (copiado sem mudanças em 2026-12-29)

## Summary (max 12 lines: the decisions in force right now)
- 2026-12-29 - Meta da campanha (menor tempo total somando partidas, TT total ≥ resets, 0 mortes) e modelar tudo antes de otimizar: `docs/PLAN_MODEL.md`.
- 2026-12-28 - Dono: investigar a fome no `g08_y200` antes do resto do backlog.
- 2026-12-26 - Dono: F1 concluída com p90 9,8% (meta de 6% abandonada); 3.3.2 desfeita, fica a 3.3.1; próximo é planejar F3 a F7.
- 2026-12-25 - Autorizado: loader baixa o v2 da `main`; uso no save real começa em "Observe only".
- 2026-12-25 - V3.5 vai para a `main` com o replanejamento desligado (meta de 80% não atingida: 75%).
- 2026-12-25 - V3.5/V4: UI em inglês, chaves por ação sem volta (só Auto-Praise ligada), sem semana de observação após a F2 (`ARCHITECTURE_V4.md`).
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

