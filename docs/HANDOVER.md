# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-29

## Next step (read ONLY this section when /next runs)
Goal: Bloco 1 (BACKLOG 1), PR 2 de 2: motor geral; os itens já modelados ficam com erro ≤ 0,1% na foto.
Route: planner (opus) desenha o motor geral; sonnet+quick fazem.
Read first: `docs/PLAN.md`; `docs/PHOTO_REPORT.md`; `tools/model/phototest.js`; em `tools/model/model.js` grep `derive`, `price`, `avancar`, `calibrar`; `tools/model/reader.js`; `tools/model/gen.js`.
Do: 1. Achar a causa de cada erro. Pistas (a confirmar): preços 5,26% em ciência = líder cientista; 11,1% em fé/ouro = líder sábio; ofícios e produção por emprego = líder e habilidade dos gatinhos; o modelo conta todo forno como ligado; tetos de madeira, minerais e ferro (até 20%) sem causa conhecida. 2. Ler do jogo o que falta (líder, habilidades, o que está ligado) e aplicar efeitos pelas tabelas do jogo, não item por item. 3. `python tools/harness/phototest.py` pelo runner.
Done when: foto com os valores já modelados ≤ 0,1% em todos os saves; testes do modelo que já existem seguem passando; `kittens-auto.js` intacto.
Do NOT: embutir o modelo no script (`embed_model.js`) antes do bloco 7; usar `calibrar` para esconder erro; alterar o save do dono; rodar T(130) para validar mecânica; rodar baterias fora do runner.
Ask me before: deixar de modelar um item da primeira leva por ser caro demais.

## After that
- Blocos 2 a 7 (energia e indústria primeiro).
- Placar da campanha, experimento do otimizador, F4b completa, segunda leva.

## Now
- Régua da foto pronta (Bloco 1, PR 1): 327 saves, jogo intacto, 49 de 61 valores acima de 0,1% em algum save. Preços de construções e políticas batem 100%.
- 3.10.0: botão "Moon" (`toggles.moon`, desligado): depois dos 130 compra Electronics (mediana 98,5 anos, pior 110) e a produção para a Lua; `budget.py` estimou 236 anos até a Lua (teto 350 apertado). Desligado = 3.8.0.
- 3.8.0: depois dos 130 não deixa faltar energia.
- k130: 378,5 anos em 24 seeds, 0 mortes (comparar com isso).
- Não provado no save real: botão Moon, energia 3.8.0, promoção, Adore/Transcend, painel, replano em mais de 1 save.
- O modelo às vezes congela (g48 y45): replano falso.

## Gotchas
- Versão nova do jogo: se as regras não mudaram, atualizar `KNOWN_GAME` em `kittens-auto.js` (hoje 1.6.1.12).
- Medições: Eldermass de dezembro (`hap0=10`); após 31/12, ajustar.
- Interface em inglês. Testes das chaves precisam de `tap: 1`.
- `embed_model.js` leva o modelo ao script: conferir os replanos.
- `follow.js` usa caminho fixo `D:/claude-projects/kittens-auto-v2/tools/core/`.
- plannerbrowser: o gancho guarda só o 1º setInterval; PASS exige todos os ciclos.
- Energia: `k130saves.py` gera os saves (`saves/local/k130/`) que `energylate.py`, `budget.py` e `moon.py` usam.
- `temporalFlux` segue o relógio do PC: deixar fora de comparações entre execuções.

## Open questions
- Nenhuma.
