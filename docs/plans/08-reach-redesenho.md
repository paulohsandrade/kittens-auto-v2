# Ticket 08: redesenho do `reach` (planner, 2027-01-02)

Resumo: trocar a busca recursiva por uma passada de valores + um plano único. Nada implementado ainda.
Protótipo (só diagnóstico): `docs/plans/08-reach-proto.js`. Média dele: 31,6 ms (ainda não passa).

## Causas confirmadas
- "6 falhas" = 5 saves sem caminho + 1 pela média > 10 ms (`test.js:676`).
- `g00_y100`, `r1_s1_y50`, `r1_s2_y100`, `r2_s1_y50` não têm fonte de starchart (mansão > titânio > zebras > navio > 25 starchart). No jogo elas vêm dos eventos astronômicos.
- `DATA.clock` e `lifts.prices` já existem. Falta: `depth > 0 ? null` (`brain.js:281`).
- Lentidão: cada candidato é comprado por inteiro antes de comparar.

## Fórmula dos eventos (js/calendar.js)
- Uma vez por dia (10 ticks): chance = `(0.0025 + starEventChance) * (chronomancy ? 1.1 : 1) * (1 + timeRatio*0.25)`, x2 com `astromancy` (L499, L519-526).
- Evento observado: com a pesquisa astronomy dá 1 starchart (`floor(chance)` se chance > 1) + ciência; sem ela, só ciência (L250-288). O script antigo clica o evento (`kittens-auto.js:3562`); seti observa sozinho.

## Passada A (ponto fixo, começa em infinito, só diminui)
Compilar uma vez por `reach`: ids inteiros; por recurso `ways` (makes, gives, passivo) e `raisers`; por ação preços, needs, ganhos, multiplicadores, barateadores.
- `tau[r]` ticks por unidade; `setup[r]` custo único de abrir a fonte; `kap[r]` ticks por unidade de teto; `O[a]` abrir; `D[a]` abrir + comprar.
```
repetir até nada mudar > 1% (máx 30):
  O[a] = soma(needs): qualquer -> min D; recurso -> setup+q*tau; teto -> excesso*kap; null -> inf
  D[a] = O[a] + soma(setup + q*tau + excessoDeTeto*kap)
  kap[r] = min entre raisers de D[a]/ganho      (SEM descontar estoque)
  tau,setup[r] = melhor way numa quantidade típica
```

## Passada B (um estado mutável, cópia só para desfazer)
```
est(a,n,lvl=2): O se fechado + preço geométrico*tau + climbCost(r,pico,lvl-1)
climbCost(r,v,lvl): lvl=0 -> excesso*kap; senão min entre raisers de est(a, n que cobre TUDO, lvl)
rise(r,v): se hot[r] falha; hot[r]=1
  enquanto teto<v: tentar raisers por est/ganho; comprar o primeiro que der; marcar os mortos
buy(a,n): abrir -> rise de cada preço de pico -> pagar -> aplicar ganhos, mult, cheapens
pay: estoque, depois way pronta; se falhar, a PRÓXIMA way; depois ticks exatos
climb: mesmo laço sobre os makers, por est/efeito
```
- `hot` (recursos) e `busy` (ações) barram círculos e substituem o limite de profundidade.
- Crescimento de preço conta inteiro. Lote: tantas unidades quanto o preço cresça menos que 1,5x.
- Ticks sem bisseção: `t = soma(q/w) / (livres + soma(base/w))`, tirando recursos cobertos pela base até estabilizar; mínimo `q/base` para os sem emprego.
- Barateadores: rodar B uma vez por barateador alcançável; fica se o total cair.
- Parada: cada sucesso sobe teto ou efeito, cada falha mata um candidato; limite global (~1000) devolve infinito. Se todos os makers têm `D = inf`, voltar na hora.

## Trocar
- Mantém `timeTo`, `gather`, `basket` (`brain.js:8-151`) e o formato de `answer`.
- Substitui `brain.js:153-400`. Manter `cap = (cap + gains) * mult`.
- Fonte de evento entra em `lift` (`world.js:390`), não em `read` (predict não muda); nomes e números em `data.js`.

## Passos
1. Fonte de evento (`data.js` + `lift`), aberta pela pesquisa. `world`, `predict`, `generic` PASS; os 4 saves com `D` finito para a mansão.
2. Compilar + passada A. Menos de 3 ms; caso círculo infinito.
3. Ticks fechados. Igual à bisseção (1e-6) em todos os saves.
4. Passada B com troca de way. `time` PASS + casos novos: multiplicador, barateador, teto aninhado, primeira fonte falha.
5. `reach`: 13 finitos, ordem do titânio certa, média <= 10 ms. Sem caminho: registrar o primeiro `need`/`rise` que falha; parar após 2 rodadas.
6. `generic` PASS e revisão do `planner`.

## Risco
Não está provado que os 4 saves travados ganham caminho (com fonte aproximada o protótipo ainda falhou; suspeita: só tenta uma fonte por recurso) nem que os tempos absurdos somem.
