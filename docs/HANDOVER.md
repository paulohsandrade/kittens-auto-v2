# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-24 (Fase 1 parcial: ordem certa, erro ainda até 10%)

## Next step (read ONLY this section when /next runs)
Goal: baixar o erro do modelo para <= 5% nos 5 planos, sem perder a ordem (BACKLOG item 1).
Route: sonnet+quick (planner/Opus só se travar).
Read first: `tools/harness/fase1.py`; `docs/prototipo-plano-rapido/sim.h` (grep `bgold`, `tiT`, `trades`); `docs/prototipo-plano-rapido/follow.js` (trocas, fundições, jobs).
Do:
1. No mid3 (seed 1), tirar fotos do jogo real a cada 40 anos entre 250 e 450 (construções, upgrades, empregos, produção por tick) e comparar com as taxas que o `sim.h` calcula para o mesmo estado. Começar por ouro, titânio e ferro.
2. Corrigir no `sim.h` a maior diferença; repetir `python tools/harness/fase1.py --detail mid3,best1` pelo runner.
3. Ver por que best1 seed 101 foi de 438 para 480 após a regra "pelo menos 1 trabalhador" do `follow.js`.
Done when: erro <= 5% nos planos que chegam a 130 e mesma ordem.
Do NOT: ajustar um número solto só para os 5 planos baterem (sobreajuste); mexer no `kittens-auto.js`; mudar o jogo para medir; ler `data.h` ou `.plan` inteiros.
Ask me before: começar a Fase 2; aceitar erro acima de 5%; jogo real.

## After that
- BACKLOG 2: Fase 2, busca longa (melhor plano real <= ano 420).
- BACKLOG 3: Fase 3, script V3.

## Now
- Fase 0 aprovada: plano + seguidor 130 no ano 444,1; V2 0.18.1 667,0 (seeds 101-112, núcleo Node).
- Fase 1 (seeds 1,101,102, janela 25), ano modelo/real: best1 423/453, mid1 588/598, mid2 505/530, mid3 435/486; lista da V2 745 / não chega (k86). Ordem certa, 0 mortes. Números de antes da correção do seguidor (ex.: 438) não são comparáveis.
- No fim do jogo real o ouro fica perto de 0 (limita trocas por titânio): suspeita principal, não provada.
- Planos em `docs/prototipo-plano-rapido/` (`best1`, `v2_s1`, `fase1/mid1-3`); resultados reais em cache em `tools/harness/saves/local/fase1/`.
- V2 `kittens-auto.js` 0.18.1 inalterada. Não testada no jogo real.
- PR 16 (`dev` -> `main`) aberto e sem merge: gate `fresh` falhando.

## Gotchas
- O `follow.js` aplica o bônus de Eldermass pela data real; o `sim.h` assume o bônus (`hap0=10`). Depois de 31/12, ajustar.
- `follow.js` usa o núcleo por caminho fixo `D:/claude-projects/kittens-auto-v2/tools/core/` e grava `.log` ao lado do plano.
- C++: `C:\msys64\ucrt64\bin\g++.exe` (o `fase1.py` compila sozinho).
- `HOW_V2_WORKS.md` está em `docs/failed attempts/` (acima do tamanho); o Mapa do CLAUDE.md aponta o caminho antigo.
- `loader.user.js` ainda baixa o script antigo.

## Open questions
- Nenhuma.
