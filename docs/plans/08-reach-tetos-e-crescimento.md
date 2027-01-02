# Plano: `reach` finito e rápido (ticket 08)

Nada aqui foi implementado. Causas 1-3 saem da leitura do código; o bloqueio de cada save ainda precisa do passo 2.

## Causas
1. **Tetos:** `raise` só aceita efeito `<res>Max`. Melhoria com `barnRatio`/`warehouseRatio` não tem esse efeito, logo nunca é candidata.
2. **Preço da casa:** `buy` usa `p.grow` fixo. `hutPriceRatio` nunca o reduz.
3. **Recursão cortada:** em `buy`, `depth > 0 ? null : raise(...)`: quem sobe um teto, mas não cabe no próprio teto, é descartado.
4. **Estação:** `DATA.clock` não existe; `yearRates` grava em `view.undefined` e a média anual não acontece.
5. **Velocidade:** média de 487 ms (meta 10); até os saves que passam levam 13 a 176 ms. Cada candidato refaz a cesta inteira.

## Passos
1. `data.js`, abaixo de `ticksPerYear` (já existe): `clock: 'calendar',` com comentário. Rodar `world`, `predict`, `time`, `generic`. Falhou `predict`: parar e relatar, pois os números anuais mudaram.
2. **Confirmar por save.** Subcomando temporário `diag` em `test.js`, só leitura: para cada ação com `maxKittens`, imprimir aberta, preço, `grow`, teto e `reach({act})`; idem para as ações com efeito `*Ratio`. Anotar o primeiro recurso em que `raise` devolve `null`. Se o bloqueio for `source` ou `needs`, e não teto ou `grow`, parar e relatar.
3. **`world.js`, campo novo `lifts`** em cada ação não feita com efeito terminado em `Ratio`: `{ caps: {res: fator}, prices: {id: {val, grow}} }`.
   - Mundo derivado com `view(game, change)` e `induced(...)`, como `after` faz; somar os efeitos induzidos a `change.effects`.
   - `caps`: `capOf(depois) / capOf(antes)`, só fator > 1.
   - `prices`: nos `b`, só se algum efeito termina em `PriceRatio`: `val` e `grow` novos divididos pelos atuais.
   - Registrar o campo em `CONTRATOS.md`. Medir o tempo extra de `read`.
4. **`brain.js`, tetos:** o plano guarda `mult[res]`. Teto = `(cap + ganhos) * mult`. Em `raise`, entram também as ações com `lifts.caps[res]`; ganho = `teto * (fator - 1)`. `extend` e `merge` levam `mult`.
5. **`brain.js`, preços:** o plano guarda `cheap[id]`. Em `buy`: `val * cheap.val * (grow * cheap.grow)^from`. No objetivo por efeito, testar cada ação com `lifts.prices` de um candidato e mantê-la só se o tempo total cair.
6. **`brain.js`, recursão:** quem não cabe no próprio teto chama `raise` também, até 3 níveis, com um conjunto de recursos em andamento para barrar círculo.
7. **Velocidade:** calcular uma vez por `reach` o tempo de 1 unidade de cada recurso (sem estoque). Comparar candidatos pela soma `quantidade * tempo unitário`; só o escolhido passa por `basket`. A ordem vira aproximada; o tempo somado continua exato.
8. Casos novos em `time`, com nomes inventados: melhoria que multiplica teto; melhoria que reduz `grow`; quem sobe o teto precisa de outro teto.
9. Remover `diag`. Rodar, um por vez: `time`, `reach`, `world`, `predict`, `generic`, no formato `bash tools/runner/run.sh NOME "python tools/harness/brain.py reach"`. O `generic` é `tools/harness/generic.py`.
10. Revisão do `planner` no diff final.

## Pronto quando
Os cinco dão PASS; 13 saves finitos, `path` não vazio, ordem do titânio certa no `g00_y100`, média até 10 ms.

## Se falhar
- Até 2 rodadas de correção. Depois, parar e relatar números por save.
- Finito, mas com milhares de anos: o ticket exclui ganho de produção no caminho, então não reprova. Anotar para o 09, que compara esses tempos.
- Não afrouxar os 10 ms nem trocar o objetivo do teste.

## Decisão do dono
Só se o passo 7 não bastar: aceitar média maior no `reach`, ou dividir o cálculo entre decisões.
