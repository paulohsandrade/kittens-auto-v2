# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-24 (Fase 3: V3 3.0.0 pronta no núcleo e no navegador; gate `late` reprovado, não liberada)

## Next step (read ONLY this section when /next runs)
Goal: o dono decide antes da Fase 4 (BACKLOG 1). Leia `docs/RESUMO_V3.md`, seção "O que você precisa decidir".
Decisions needed:
1. Gate `late`: trocar as referências `late`/`fresh` pelos números do V3 (recomendado) ou ajustar a retomada?
2. Meta da Fase 4: 2ª partida pós-reset (recomendado).
3. Reset automático? Recomendado: não, o script só avisa.
4. Aceita resetar com menos de 130 gatinhos se o total de anos cair?
Route: sonnet+quick (planner/Opus só se travar).
First task after decision: save pós-reset de teste, conforme `docs/RESUMO_V3.md`.
Do NOT: liberar o loader; merge na `main`; mexer no `kittens-auto.js` sem decisão.
Ask me before: reset (irreversível); liberar o script no jogo real.

## After that
- Decisão do gate `late` (acima), depois save pós-reset de teste e Fase 4 (BACKLOG 1).
- Retomada de save de outra estratégia cresce devagar (50 anos: 42→52, 32→33, 64→65, 71→77): investigar se o dono quiser.

## Now
- V3 3.0.0 (`kittens-auto.js`, plano campeão embutido, `docs/prototipo-plano-rapido/fase2/champion.plan`): 24 seeds 301-324, média 406,1 (pior 420,5), 0 mortes, 0 erros.
- Navegador real, seed 301: 411. Reload: y100 -1,0 anos; y250 +2,7 anos.
- `gate.py`: load, deaths, fresh (42,75 vs 32,5) e stall passam; `late` reprovado (52 vs 62,5).
- Loader inalterado: o jogo real segue no script antigo.
- PR 16 (`dev` -> `main`) segue aberto, sem merge.

## Gotchas
- As medições do V3 usam o bônus de Eldermass de dezembro (+10 felicidade). Sem ele ainda não foi medido.
- `follow.js` aplica o bônus de Eldermass pela data real; o `sim.h` assume o bônus (`hap0=10`). Depois de 31/12, ajustar.
- Trocar o plano no script: `node tools/embed_plan.js <plano>`.
- `follow.js` usa o núcleo por caminho fixo `D:/claude-projects/kittens-auto-v2/tools/core/` e grava `.log` ao lado do plano.
- Item estranho no plano: `fascism` está na lista, mas a `factory` que ele exige não está.
- C++: `C:\msys64\ucrt64\bin\g++.exe` (o `fase1.py` compila sozinho).
- `HOW_V2_WORKS.md` está em `docs/failed attempts/` (acima do tamanho); o Mapa do CLAUDE.md aponta o caminho antigo.
- `loader.user.js` ainda baixa o script antigo.

## Open questions
- As 4 decisões do "Next step" (dono).
