# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-25 (projeto V3.5/V4 pronto; próxima é a F0)

## Next step (read ONLY this section when /next runs)
Goal: F0 parte 1 do V4: o V3 crescer bem mais rápido ao retomar saves avançados de outra estratégia (BACKLOG 1).
Route: planner (opus) para o diagnóstico, depois sonnet+quick.
Read first: `kittens-auto.js` (grep `resume|rescue|fallback|progress`), `tools/harness/v3test.py` (modo `resume`), `docs/DECISIONS.md` (grep `retomada`).
Do:
1. Planner mede o que trava o crescimento em +50 anos em `saves/y200.txt` e `long-s1` y50/y150/y250 (só leitura, cargas curtas do `corerun.js`) e propõe o menor conserto.
2. Implementar em `kittens-auto.js`.
3. Pelo runner: `python tools/harness/v3test.py resume`, depois `fresh24`, `reload` e `python tools/harness/gate.py`; depois `node tools/core/zeroprobe.js`.
Pistas medidas: y50 sem casa na janela (próxima `logHouse` na entrada 387); y200 com 20/25 vagas em aqueduct; y150/y250 sem casa que caiba no armazém.
Done when: gate `late` >= 61, 24 seeds novas sem piora (média ~406), reload até +10 anos, 0 mortes.
Do NOT: mudar `baselines.json`; alterar o estado do jogo para medir; liberar o loader; mais de 2 rodadas de ajuste (replanejar dentro do script é outro projeto).
Ask me before: reset; liberar o script no jogo real.

## After that
- F0 parte 2 (BACKLOG 2): leitor, painel em inglês com pausa e "só observar", cópia do save, avisos.
- F1 e F2 (BACKLOG 3-4); plano em `docs/ARCHITECTURE_V4.md` (ler só a fase em curso). Após F2 nas métricas: save real e F3.

## Now
- V3 3.0.0 (`kittens-auto.js`, plano campeão em `docs/prototipo-plano-rapido/fase2/champion.plan`): 24 seeds 301-324, média 406,1 (pior 420,5), 0 mortes, 0 erros. Navegador seed 301: 411. Reload: y100 -1,0; y250 +2,7 anos.
- Retomada de save de outra estratégia cresce devagar.
- `gate.py`: load, deaths, fresh (42,75 vs 32,5) e stall passam; `late` reprovado (52 vs 62,5).
- V4: só projeto (`ARCHITECTURE_V4.md` + `ARCHITECTURE_V4_ENDGAME.md`), nada implementado nem simulado.
- V3 na `main` (PR 16, merge aprovado pelo dono com o gate `late` reprovado); loader inalterado, o jogo real segue no script antigo.

## Gotchas
- Medições usam o bônus de Eldermass de dezembro (+10 felicidade); `follow.js` aplica pela data real e `sim.h` assume (`hap0=10`). Depois de 31/12, ajustar.
- Interface do script (painel, alertas, motivos) 100% em inglês com os nomes visíveis no jogo; só Auto-Praise ligada por padrão.
- Trocar o plano no script: `node tools/embed_plan.js <plano>`.
- `follow.js` usa o núcleo por caminho fixo `D:/claude-projects/kittens-auto-v2/tools/core/` e grava `.log` ao lado do plano.
- O plano lista `fascism` mas não a `factory` que ele exige.
- C++: `C:\msys64\ucrt64\bin\g++.exe` (o `fase1.py` compila sozinho).
- `HOW_V2_WORKS.md` está em `docs/failed attempts/` (acima do tamanho); o Mapa do CLAUDE.md aponta o caminho antigo.

## Open questions
- Cumprida a meta e sem escolha nova, o script segue jogando e espera (mesmo com Auto-Reset ligado)?
- "Metaphysics Target" pode vir pré-selecionado no começo, esperando só o OK?
- O dono tem saves de meio e fim de jogo para testes?
