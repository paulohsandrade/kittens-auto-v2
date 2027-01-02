# Ticket 17: Momento de comprar os perks

| | |
|---|---|
| Situação | A fazer |
| Tamanho | 1 sessão: código, `brain.js`, `world.js`, `survival.js` e trecho do cérebro, ~100 linhas |
| Depende de | 16 |
| Libera | 18 |
| Rota | sonnet + `quick`; revisão do `planner` |

## 1. História
Como dono, quero que o cérebro calcule quando comprar cada perk do contrato, pesando o desconto contra a produção que o Paragon gasto deixa de dar.

## 2. Situação hoje
- Paragon não gasto aumenta a produção (`prestige.getParagonProductionRatio`). Gastar reduz.
- Script antigo: `buyPerks` L435 e tabela `PERKS` L416, com números fixos por run. Não usar.
- `fedAfterPerk(cost)` L427: confere se há comida depois do gasto. Regra de sobrevivência a manter.
- Perks são ações `k`, com preço em Paragon e `opens` (um perk abre o outro); compra por `purchase`, tipo `k`.

## 3. Regras
- **Só** os perks de `contract.targetPerks`. Os que só abrem caminho entram sozinhos, pela cadeia.
- **Nota:** a comum, `T(agora) - T(depois)`. `after` precisa enxergar duas coisas: produção menor (menos Paragon) e preços menores (efeito do perk nos preços). As duas saem do `whatIf`, sem regra por perk.
- **Comprar quando:** nota positiva **e** adiar não for melhor. Comparar com comprar depois do próximo item do `path`: se a nota de adiar for maior, esperar.
- **Sem ganho nunca:** comprar quando o contrato de gatinhos estiver cumprido, antes de fechar.
- **Comida:** portar `fedAfterPerk` para `survival.check` (tipo de ação que gasta Paragon). Vale sempre, também no fim.
- `D.close` só com todos os `targetPerks` comprados.
- Paragon que falta para os perks do contrato: erro claro no `why`, sem travar a run.

**Fora do escopo:** escolher perks fora do contrato; queimar (22).

## 4. Implementação, em ordem
1. `whatIf`: confirmar que `prices(id)` responde a efeitos de preço (o `bld` derivado usa `this.game`) e que `stock` de Paragon muda a produção. Dois testes. Conferir também `open`, preço e `opens` de todo `k` contra o jogo.
2. `survival.check` com a regra de comida.
3. `decide`: perks como candidatos, com a comparação "agora ou depois do próximo".
4. Trecho do cérebro: `backup` antes (ação sem volta) e respeitar a chave `metaphysics`.

## 5. Testes (`python tools/harness/brain.py perks`)
| Caso | Esperado |
|---|---|
| save de início da Run 2 | preço previsto de 5 prédios com o perk de desconto a até 1% do real, em cópia |
| mesmo save | produção prevista com menos Paragon a até 2% do real |
| mundo pequeno, perk de desconto | compra antes dos prédios caros |
| mundo pequeno, perk sem efeito | compra só no fim |
| comida curta | vetado |
| todo `k`, em cópia | `open` e preço iguais aos do jogo; comprar um abre os seus `opens` |

Corrida: `jornada.py --runs 2 --seeds 1 --stall 150`, settings e contratos do cérebro, saída `t17_r2`.
Revisão do README.

## 6. Critérios de aceite
- [ ] Os cinco casos passam.
- [ ] Run 2 com 1 semente: os 3 perks comprados, 0 mortes, reset com 170 ou mais. Ano de cada perk anotado. O tempo total é avaliado no 18.
- [ ] Critério de revisão do README.

## 7. Armadilhas
- `metaphysics` também é nome de pesquisa: ler a chave por `data.toggles[kind]`, ou o `generic.py` reprova.
- Diplomacy é pré-requisito de outras compras de raças; não precisa de regra, mas a ordem tem de sair da cadeia.
- O perk chama-se `engeneering` no jogo (com o erro de escrita). Só aparece em `campaign.js` e no JSON de contratos.
- Em teste, `metaphysics` só age com `perks: 1` nas settings.

## 8. Se não couber
Versão mínima: sem a comparação "adiar"; compra no primeiro momento de nota positiva.

## 9. Entrega
Commit: `feat: brain times the contract perks`.
