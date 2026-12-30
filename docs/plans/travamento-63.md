# Plano: travamento em ~63 gatinhos (antes do item 10)

**Por quê:** a campanha para na partida 19 (130, sem regra, ~1.080 paragon) e também com 892 paragon (140, TT até 7). Logo, não é só "paragon alto". O item 10 é aceito pelo placar, e um travamento o contamina. O achado aberto g00_y100 (para em 62) pode ter a mesma causa.

**Hipótese a testar, não fato:** itens que não podem ser comprados (casa barrada por `foodOK`, prédio barrado por `energiaSegura`) ocupam as 24 vagas da janela (`seen++` em `avancar`, `tools/model/model.js`), e o item que resolveria (aqueduct) nunca é visto. O "parado em X" impresso é só o começo da fila, não a causa.

## Passos (Sonnet, ~35 min)
1. Commitar antes o item 8b (`kittens-auto.js`, `tools/model/model.js`): os números dependem dele.
2. Em `tools/harness/ttvalue.js`, só na falha `g.at === null`, imprimir o diagnóstico do estado final. `play` precisa devolver `s`, `q`, `pos` e `o`. Uma linha com `k`, `mk`, `eCons`, `eWin` e catnip (estoque/limite). Depois, para as entradas de `q` desde `pos.head` com `n > 0`, até contar 24 vagas: item, n e o primeiro motivo: fechado (`!open`), limite de estoque (`!feasible`: recurso, preço, limite), comida (`!foodOK`), energia (`!energiaSegura`), ou esperando recurso (falta e `rate`). Só leitura: `energiaSegura` altera `s.short`; guardar e restaurar.
3. Pelo runner, um por vez:
   - `bash tools/runner/run.sh stall1 "python tools/harness/ttvalue.py --kittens 140"`
   - `bash tools/runner/run.sh stall2 "python tools/harness/ttvalue.py --kittens 130 --goal 1375"`
4. Escolher pelo diagnóstico:
   - **Janela cheia de itens barrados:** o item barrado por comida ou energia não ocupa vaga. Conferir antes, com grep, se o follower em `kittens-auto.js` conta a vaga do mesmo jeito. Se conta, é defeito real também no jogo: corrigir os dois lados juntos.
   - **Limite de estoque:** nada na janela cabe; falta armazém na fila. O socorro já existe (`o.socorro`), mas só para saves. Testar ligá-lo em `X.afterReset` (`tools/model/reset.js`) e conferir se ele reproduz o socorro do follower.
   - **Comida ou recurso com `rate` 0:** anotar qual e parar; não inventar regra.
5. Se `model.js` mudar, regenerar o modelo embutido com `tools/embed_model.js` (ler o uso no topo do arquivo).

## Pronto quando
- stall1 e stall2 não mostram "so N gatinhos"; "sem regra" com 130 chega a 1.375.
- `modelparity.py`: 0.0000%.
- `campaign.py`: mesmo número em 2 execuções.
- `gate.py` PASS, 0 mortes, se o follower ou o modelo embutido mudou.
- Anotar a tabela nova em `docs/TT_VALUE.md` e o resultado no CHANGELOG.

## Se falhar
Passou de 35 min ou a correção piora paridade/gate: reverter só a correção, manter o diagnóstico, escrever a causa no BACKLOG e parar. Não começar o item 10 no lugar.

## TT: padrão provisório (reversível, confirmar com o dono)
Medições e item 10 usam "sem espera por TT" (`cap: 0`). O texto da meta em CLAUDE.md, PLAN e o DECISIONS não muda até o dono confirmar. No item 10, o valor do TT entra como parâmetro, padrão 0, para religar sem refazer código.

Perguntas ao dono:
1. O TT serve para algo depois das Metaphysics? Se não, tirar a regra.
2. Se sim, aceita ~700 anos a mais (11%) por TT 5, com partidas de 148 e plano de fé sem esperar (6.963 anos)? É mais barato que o teto 6 (7.375), mas a diferença está perto do ruído.
