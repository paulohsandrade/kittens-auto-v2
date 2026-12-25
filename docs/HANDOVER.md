# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-25 (F0, F1 e F2 parcial feitas; V4 no dev, PR aberto sem merge, nada na main)

## Next step (read ONLY this section when /next runs)
Goal: baixar o erro da previsão de +50 anos do modelo para p90 <= 6% (BACKLOG 1).
Route: sonnet+quick
Read first: `tools/model/model.js` (grep `socorro|calibrar`), `tools/model/predict.js`, `tools/harness/modelpredict.py`, `docs/EXPERIMENTS.md` (topo).
Do:
1. Achar os piores saves só do treino (`modelpredict.py --split train`, pelo runner) e separar os de jogador parado (`bad-idle`).
2. Corrigir a maior causa no modelo; manter a paridade (`modelparity.py`).
3. Remover ou manter a regra `socorro`; `node tools/embed_model.js`; `gate.py` e `zeroprobe.js`.
Done when: `modelpredict.py --split val` com mediana <= 3% e p90 <= 6%, paridade <= 0,1%, 0 mortes pelo script.
Do NOT: ajustar olhando os saves de validação; excluir `bad-idle` da meta sem o dono; alterar `main` ou `loader.user.js`; rodar 2 jobs pesados juntos.
Ask me before: mudar a meta; ligar o replanejamento por padrão; ligar no save real.

## After that
- F2 (BACKLOG 2): o replanejamento não dispara nos testes (`req 0`); medir o ganho antes de ligar. Depois, save real em "Observe only" e F3.

## Now
- F0 (`3fda2fb`): leitor, guarda, painel em inglês, "Observe only" (0 ações em 50 anos). Gate: late 61,5; fresh24 406,1; reload -1,0 / +2,7; 0 mortes.
- F1 (`07e5dfc`): modelo JS, paridade com `sim.h` 0,0000% (2,6x mais rápido que C++); previsão +50 anos: mediana 0,0%, p90 7,8% (meta 6%); champion 6,2, bad 12,5, prestige 3,9. Ajuste sem ganho.
- F2 parcial (`50a5585`, desligado por padrão): planejamento em Web Worker; primeiro plano p95 449 ms; bloco do script p95 31 ms; teste de navegador 60 min sem bloco acima de 50 ms; 0 mortes.
- F2 valor (`plannervalue`, 12 saves): teste inválido (`req 0`, replanejamento não rodou).
- F2 sem prova: fallback sem Worker p95 7 ms (meta 4); classes A/B/C só como função, não no jogo; "1 replano por 5 anos" não medido; painel nunca visto em navegador real; `gate.py` não exercita o replanejamento.
- Mortes em saves `bad-idle` (corpus e `modelpredict`): vêm de jogos com o script desligado em parte do tempo.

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
