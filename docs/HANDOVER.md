# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-24 (Fase 0 aprovada; próximo é a Fase 1)

## Next step (read ONLY this section when /next runs)
Goal: tornar o modelo fiel ao jogo: erro <= 5% e mesma ordem de qualidade em 5 planos (BACKLOG item 1, Fase 1).
Route: sonnet+quick (planner/Opus só se travar).
Read first: `docs/CAMINHO_RAPIDO.md` (seções 3, 6 e 7); `docs/prototipo-plano-rapido/` (grep em `sim.h`, `replay.cpp`, `cmp.cpp`, `sa.cpp`); `tools/harness/fase0.py`.
Do:
1. Escolher 5 planos bem diferentes (`best1.plan`, `v2_s1.plan` e 3 intermediários da busca).
2. Para cada um: ano previsto pelo modelo e ano real (`follow.js`, janela 25, mesma data), pelo runner, com um script em `tools/harness/`.
3. Achar onde modelo e real mais divergem (marcos, estoques), corrigir o `sim.h` e repetir.
Done when: tabela dos 5 planos com erro <= 5% e mesma ordem; para se a ordem sair errada depois das correções.
Do NOT: mexer no `kittens-auto.js`, mudar o jogo para medir, ler `data.h` ou `.plan` inteiros, rodar partidas inteiras direto no chat.
Ask me before: começar a Fase 2; merge na `main`; jogo real. (Mandar /next já autoriza a Fase 1.)

## After that
- BACKLOG 2: Fase 2, busca longa (melhor plano real <= ano 420).
- BACKLOG 3: Fase 3, script V3.

## Now
- Fase 0 (seeds 101-112, núcleo Node, Eldermass): plano + seguidor 130 no ano 444,1; V2 0.18.1 667,0; 0 mortes, 12/12 nos dois.
- Modelo: ~10 ms por partida, 1,19 milhão/h; otimista em 7-10% (só seed 1).
- V2 `kittens-auto.js` 0.18.1 inalterada. Não testada no jogo real.
- PR 16 (`dev` -> `main`) aberto e sem merge: gate `fresh` falhando; `gate.py` não rodado na 0.18.1.
- Runner em `tools/runner/` (uso no CLAUDE.md): dono abre `start_runner.bat`.

## Gotchas
- O `follow.js` aplica o bônus de Eldermass pela data real; o `sim.h` assume o bônus (`hap0=10`). Depois de 31/12, ajustar.
- `follow.js` usa o núcleo por caminho fixo `D:/claude-projects/kittens-auto-v2/tools/core/` e grava `.log` ao lado do plano: usar cópia em `tools/harness/saves/local/`.
- C++: `C:\msys64\ucrt64\bin\g++.exe`.
- `HOW_V2_WORKS.md` está em `docs/failed attempts/` (acima do tamanho); o Mapa do CLAUDE.md aponta o caminho antigo.
- `loader.user.js` ainda baixa o script antigo.

## Open questions
- Nenhuma.
