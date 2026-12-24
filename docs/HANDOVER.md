# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-24 (protótipo do caminho rápido; próximo é a Fase 0)

## Next step (read ONLY this section when /next runs)
Goal: provar em 12 seeds que o plano otimizado vence a V2 (BACKLOG item 1, Fase 0).
Route: sonnet+quick.
Read first: `docs/CAMINHO_RAPIDO.md` (seções 3, 4 e 6); `tools/harness/validate.py` (grep `seed`).
Do:
1. Criar `tools/harness/fase0.py`: chama `node docs/prototipo-plano-rapido/follow.js SEED PLANO 800 25` com `best1.plan`, seeds 101-112. O seguidor grava um `.log` ao lado do plano: usar cópia do plano em pasta fora do git.
2. Medir a V2 0.18.1 nas mesmas seeds, ciclo 20.
3. Rodar tudo pelo runner, no mesmo dia e com a mesma opção de Eldermass nos dois lados.
4. Mostrar por seed: ano dos 130 e mortes. Quem não chega aos 130 conta como falha, não sai da média.
Done when: tabela das 12 seeds e veredito do critério (segue se média >= 100 anos melhor e 0 mortes; para se < 50; entre 50 e 100, uma correção e repetir uma vez).
Do NOT: reescrever o `follow.js`, ajustar o plano, mexer no `kittens-auto.js`, ler `data.h` ou `.plan` inteiros, rodar partidas inteiras direto no chat.
Ask me before: começar a Fase 1; merge com gate falhando; jogo real.

## After that
- BACKLOG 2: Fase 1, modelo fiel (usar Opus só se o Sonnet travar).
- BACKLOG 3: Fase 2, busca longa.

## Now
- V2 `kittens-auto.js` 0.18.1, inalterada. T(130) seeds 101-124 = 663,5.
- Protótipo, só seed 1, núcleo Node: 130 no ano 438-453 (V2 640), 0 mortes. Modelo: ~10 ms por partida, 1,19 milhão/h.
- `gate.py` não rodado na 0.18.1. Não testada no jogo real.
- Runner em `tools/runner/` (uso no CLAUDE.md): dono abre `start_runner.bat`.

## Gotchas
- O `follow.js` aplica o bônus de Eldermass pela data real; o `sim.h` assume o bônus (`hap0=10`). Depois de 31/12, ajustar.
- `follow.js` usa o núcleo por caminho fixo `D:/claude-projects/kittens-auto-v2/tools/core/`.
- C++: `C:\msys64\ucrt64\bin\g++.exe`.
- `HOW_V2_WORKS.md` mudou para `docs/failed attempts/`; o Mapa do CLAUDE.md ainda aponta o caminho antigo.
- `loader.user.js` ainda baixa o script antigo.

## Open questions
- Nenhuma.
