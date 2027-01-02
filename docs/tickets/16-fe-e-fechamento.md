# Ticket 16: Fé, Worship e a hora de resetar

| | |
|---|---|
| Situação | A fazer |
| Tamanho | 1 sessão: código, `brain.js`, `world.js` e trecho do cérebro, ~130 linhas |
| Depende de | 13 (ou 14/15) |
| Libera | 17 |
| Rota | sonnet + `quick`; revisão do `planner` |

## 1. História
Como dono, quero o máximo de TT por run, aceitando até 10% a mais de tempo por TT, calculado e não fixado.

## 2. Situação hoje (`kittens-auto.js`)
- `game.religion.praise()` transforma fé em Worship; Worship aumenta a produção (`getSolarRevolutionRatio`, `js/religion.js` L1549) e vira TT no fim.
- `closeRun(act)` L535 já faz o fim: Praise, Adore e Transcend na melhor ordem, e registra o TT antes e depois. `act = false` só calcula, pelo modelo.
- `adoreNow` L474 e `transcendNow` L494 têm regras próprias (uma delas com 130): não usar no cérebro.
- `goldenRatio`, Solar Revolution, Apocrypha: já são ações `r` e `k` em `acts`.

## 3. Regras
**Praise.** É uma ação: gasta toda a fé, rende Worship. Nota = anos economizados pela produção a mais (`whatIf` com a religião derivada e `faith` maior) + valor em TT. Não fazer se a fé estiver no `missing` do `target`. Com a fé a 98% do teto e sem uso no `path`, fazer sempre: fé perdida não rende.

**Valor do TT em anos.** `ttTradeoff x duração da run`, por TT. Duração = ano atual + `reach`. TT de um Worship: a mesma conta do `closeRun(false)`; para fração de TT, proporcional ao caminho até o próximo.

**Itens de religião** (`r`, `zu`, `tu`). Entram na nota comum, somando à produção o valor em TT do Worship que rendem.

**Hora de resetar.** Cumprido o contrato (gatinhos e perks):
- calcular o próximo TT: anos que faltam, na produção de fé atual;
- esperar só se `anos <= ttTradeoff x ano atual`; senão, fechar com `closeRun(true)` e resetar;
- depois de `minKittens`, o objetivo do cérebro passa a ser Worship, não casas.

**Fora do escopo:** momento dos perks (17); queimar Paragon (22); Adore no meio da run, fora do fechamento.

## 4. Implementação, em ordem
1. `world.js`: estado de fé, Worship, TT e função `ttAfter(worship)` usando o modelo que o script já tem. Como o `closeRun(false)` obtém isso: o `quick` traz L535-565.
   - `r` repetível (`noStackable` falso): `repeat`, nunca `done`, e `open` pela fé acumulada mesmo com `val > 0`; `grow` = `priceRatio`. O 3.18.4 só compra a primeira: no teste `world`, comparar com o jogo, não com o script.
2. `brain.js`: `praise` como ação, valor do TT, e `D.close = true` quando for hora.
3. Trecho do cérebro: comprar `zu` e `tu` (`ZigguratBtnController`, `TranscendenceBtnController`); executar Praise; `D.close` chama o fechamento e o `autoReset` existente. Respeitar as chaves `praise`, `adore`, `transcend` e `reset`.

## 5. Testes
- `python tools/harness/brain.py faith`: mundos pequenos: TT a 5% de distância, espera; a 15%, fecha; fé no teto, Praise; fé no `missing`, não.
- Corrida: `jornada.py --runs 1 --seeds 3 --stall 150`, com o contrato e as settings do cérebro, saída `t16_r1`.
- Revisão do README.

## 6. Critérios de aceite
- [ ] Teste `faith` passa.
- [ ] Em cópia: melhoria repetível abre para a 2ª unidade com o preço do jogo; 1 `zu` e 1 `tu` comprados.
- [ ] Run 1: 3 de 3 chegam, resetam sozinhas, 0 mortes. Worship final maior que o do 13.
- [ ] Anos até o reset: no máximo 10% a mais que o 13 por TT ganho.
- [ ] Critério de revisão do README.

## 7. Armadilhas
- Há duas funções `closeRun`: a que age é a de L535; a de L2943, `closeRun(sim)`, é do modelo antigo. Não existe função `praise` no script: a chamada é `game.religion.praise()`, com `guard.canPraise()` antes.
- `faith` é nome de recurso: usar `data.roles` (`CONTRATOS.md`), ou o `generic.py` reprova.
- Praise zera a fé, mas o limite de fé também é usado em itens: ver `missing`.
- No corerun, reset só com `--script-reset` (a `jornada.py` já passa). Adore e Transcend exigem `tap: 1` nas settings do cérebro; reset, `autoReset: 1`.
- Destravamentos avançados de `tu` (ex.: blazar, TT 15) não entram em `opens`, pois `tu` não está no link; tratar no 16.

## 8. Se não couber
Versão mínima: Praise pela regra do teto (98%) mais a hora de resetar. A nota do Praise antecipado vai para "Ideias".

## 9. Entrega
Commit: `feat: brain values worship and closes the run`.
