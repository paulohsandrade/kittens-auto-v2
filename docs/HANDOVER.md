# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-25 (F0, F1 e F2 parcial feitas; V4 no dev, nada na main)

## Next step (read ONLY this section when /next runs)
Goal: fechar as pendências de F1/F2 antes de ligar no save real (BACKLOG 3-4).
Do:
1. F1: previsão de +50 anos com p90 7,8% (meta 6%): ver a faixa `bad` (p90 12,5%) e o saves de jogador parado (modelo não cobre). Decidir se entra no modelo ou se a meta muda (dono).
2. F2: o ganho NÃO foi medido: no `plannervalue` o replanejamento nunca foi pedido (`req 0` nos saves), então o 0/12 não vale como resultado. Descobrir por que não dispara e medir de novo antes de ligar `replan`.
3. Remover ou manter a regra opcional `socorro` do `tools/model/model.js` (desligada).
4. Depois: `gate.py`, `zeroprobe.js` e 0 mortes; só então pensar no save real (ainda não liberado).
Ask me before: ligar o replanejamento por padrão; alterar `loader.user.js`; ligar no save real.

## After that
- F3 a F7 (`docs/ARCHITECTURE_V4.md`), depois das pendências.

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
