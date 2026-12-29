# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-29; defeitos do ano 109 medidos; próximo: a promoção do líder que trava

## Next step (read ONLY this section when /next runs)
Goal: descobrir por que a promoção do líder deixa 3 de 24 partidas sem chegar a 130 gatinhos (BACKLOG 1).
Route: sonnet+quick
Read first: `kittens-auto.js` (grep `function lead|promote|register`); `tools/harness/defectvalue.py`; `../nuclear-unicorn/kittensgame/js/village.js` (grep `promote|getEffectLeader`).
Do: 1. Fazer o `defectvalue.py` imprimir o resultado por seed e rodar `bash tools/runner/run.sh prom24 "python tools/harness/defectvalue.py 24 promote"`. 2. Numa seed que trava, comparar com a base (só leitura) onde o progresso para: ouro, `register`, ciência. 3. Corrigir só na variante e repetir as 24.
Done when: `promote` com 24/24 chegando a 130, 0 mortes, e o ganho médio contra a base informado.
Do NOT: ligar por padrão; alterar o jogo para medir.
Ask me before: ligar `promote` ou outra variante por padrão.

## After that
- BACKLOG 2 (F4 a F7).

## Now
- Defeitos do ano 109 medidos até k130 (`defectvalue.py`, base 396,1 anos, 0 mortes); variantes em `settings.params`, todas desligadas por decisão do dono.
- Ganhos: promoção ≈20 anos (trava 3/24), líder `engineer` +5,6, sobras +0,7; trocas e armazéns sem ganho; "poucas casas" não medido.
- Script 3.6.1 joga igual ao de antes com os padrões (md5 igual em 200k ticks, seed 3).
- O painel mostra o conselho de reset (`resetAdvice`, TT alvo `resetTT` 5; desde 71 gatinhos, a cada 5 anos) e nunca reseta; supõe o Adore à mão (decisão do dono).
- Adore e Transcend com chaves desligadas (só sugere).
- Não provado: Adore/Transcend e o painel no save real; cliques do replano em mais de 1 save.
- O modelo às vezes congela (g48 y45) e pode pedir replano falso.

## Gotchas
- Versão nova do jogo: se as regras não mudaram, atualizar `KNOWN_GAME` em `kittens-auto.js` (hoje 1.6.1.12).
- Medições: Eldermass de dezembro (`hap0=10`); após 31/12, ajustar.
- Interface em inglês. Testes das chaves precisam de `tap: 1`.
- `embed_model.js` leva o modelo ao script: conferir os replanos.
- `follow.js` usa caminho fixo `D:/claude-projects/kittens-auto-v2/tools/core/`.
- plannerbrowser: o gancho guarda só o 1º setInterval; PASS exige todos os ciclos. Flags: `--hidden`, `--check`, `--no-jump`, `--off`, `--trace`.
- `relax_script.py [n]`: antes (`saves/local/relax/before.js`) x atual, até k130.

## Open questions
- BACKLOG 1 (promoção) antes do BACKLOG 2 (F4)?
