# Contratos de código do cérebro

Nomes e formatos fixos. Tempo em **anos** (1 ano = 4000 ticks); produção **por tick**. Nada aqui altera o jogo.

## Arquivos (`tools/brain/`)
| Arquivo | Ticket | Papel | Cita nomes de itens? |
|---|---|---|---|
| `world.js` | 05, 06 | lê o jogo e devolve dados uniformes | não |
| `data.js` | 05 | fatos que o jogo não expõe em tabela | sim, só dados |
| `survival.js` | 07 | comida, moradia e energia | sim, o mínimo |
| `brain.js` | 08, 09 | decide | não |
| `campaign.js` | 09 | contrato por run | sim, só dados |
| `test.js` | 05 | testes (`node tools/brain/test.js <sub>`) | sim |

Runner: `python tools/harness/brain.py <sub> ...` (só repassa ao `test.js`, como `stall.py` faz). Formato de módulo: o mesmo de `tools/model/reset.js` (funciona no Node e embutido). Embute: `tools/embed_brain.js`, marcas `// BRAIN-BEGIN` e `// BRAIN-END`.

## Quando o código precisa de um nome
`world.js`, `brain.js` e o trecho do cérebro nunca escrevem o nome de um item, nem para ler o jogo ou uma chave do painel. O nome vem de `data.js`, por papel, sem prioridade:
```js
roles: { praiseSpends: 'faith', worship: 'faith' },    // recurso gasto; campo de game.religion
toggles: { k: 'metaphysics', sm: 'Moon', sp: 'Moon' }, // chave do painel por tipo de ação
manualJobs: ['engineer']                               // empregos que o jogador controla
```
Estas três tabelas são as únicas exceções já previstas. O `quick` confere no script os ids exatos das chaves. Papel novo só com justificativa na revisão do `planner`. `data.js` também guarda `embassyButton` (caminho de classe do jogo, sem escolha de item).

## Contrato da run
```js
{ minKittens: 170, targetPerks: ['nome'], burnBeforeReset: false, ttTradeoff: 0.10 }
```
No script: `settings.contract`. Chave do cérebro: `settings.params.brain === true` (ausente = desligado).

## Mundo: `world.read(game) -> W`
```js
W = {
  year, kittens, maxKittens,
  free,                       // gatinhos que podem trocar de emprego
  res: { [nome]: { stock, cap, base, perWorker, job } },
  //  cap: Infinity se não há teto; base: produção líquida SEM empregos, com conversão
  //  perWorker: produção de 1 trabalhador; job: emprego que o produz (null se nenhum)
  acts: { [id]: A }
}
A = {
  id, kind, n,                // id = kind + ':' + n, os mesmos kinds do script (b t u p r x sm sp em tr ex k) + h caça, st próximo estágio, zu, tu
  have, done, open, repeat,   // quantos há; já feito; pode ser comprado agora; pode repetir
  prices: [{ name, val, grow }], // do próximo; grow: quanto ESTE preço cresce por unidade (1 = fixo)
  effects: { nome: valor },   // de mais 1 unidade
  makes: { recurso: qtd },    // média por uso, só para x, tr e h; senão null
  opens: [id],                // a quem ele dá o SINAL de destravar (pode não bastar: ver needs)
  gives: { recurso: { job, perWorker } }, // recursos que ganham emprego; {} se nenhum (05)
  swap: { id, effects },      // só st: prédio trocado e efeito de 1 unidade nova; senão null (05)
  needs: [cond],              // o que falta para abrir, TODAS; [] se aberto (06)
  blocks: [id]                // só p: o que ela fecha (21)
}
// cond = { any: [id] } (basta um feito) | { res, min } | { cap, over } | null (só evaluateLocks sabe)
```
Campo opcional `lifts` = { gains: {recurso: teto real por unidade}, caps: {recurso: fator}, prices: {idPrédio: {val, grow}} }, preenchido só por `WORLD.lift(game, W)`, fora do `read`.
`st` vende os prédios do estágio atual: `prices` = 1ª unidade nova; `effects` = 1 nova menos todas as atuais; devolução não conta. Depois dele, o `b` passa ao estágio novo com `have` 1.
`maxKittens` é nome de **efeito**, não de item: pode aparecer no código.

## E se: `world.whatIf(game, change) -> { rate, cap, prices, effect }`
`change = { effects: {nome: soma}, stock: {recurso: soma} }`. Devolve funções:
`rate(recurso)`, `cap(recurso)`, `prices(id)`, `effect(nome)`, como ficariam. Usa objetos derivados (`Object.create`), nunca escreve no jogo.
`W2.change` (interno, acumula para `after` de `after`): também `bld` (parte dos efeitos vinda de prédios, para o retorno decrescente) e `own` (`{id: {have, stage}}`, itens comprados).
`world.after(W, game, id) -> W2`: o mundo depois de comprar `id` (estoque menos preço, mais efeitos e destravados).

## Sobrevivência: `survival`
- `check(game, W, id) -> { ok, why }`: veta casa sem comida e item sem energia.
- `minFarmers(game, W) -> n`; `reserve(game, W) -> catnip que não pode ser gasto`.

## Cérebro: `brain`
- `timeTo(W, needs, keep) -> { years, limit, missing, alloc, uses }`: tempo para juntar `needs = {recurso: qtd}`. `limit` = recurso mais lento; `alloc` = trabalhadores por emprego; `uses` = ofícios, trocas e caças por id. `keep` = mínimos intocáveis.
- `reach(W, goal) -> { years, path, limit }`: tempo até um objetivo, com a cadeia de dependências. `goal = { effect, value }` ou `{ act: id }`.
- `decide(W, contract, prev, veto) -> D`
```js
D = { buy, target, years, gain, limit, alloc, uses, why, top }
// buy: id para comprar agora, ou null; target: para o que está juntando
// gain: anos economizados; why: frase em inglês; top: as 5 melhores [{id, gain, years}]
```
`veto(id) -> { ok, why }` vem da sobrevivência e das proteções do script.

## Frequência
Uma decisão completa só quando algo muda (compra, destravamento, gatinho novo, estação nova). Entre elas, só confere se o alvo já cabe no estoque. Meta: até 10 ms em média e 50 ms em 95% das decisões, no Node.
