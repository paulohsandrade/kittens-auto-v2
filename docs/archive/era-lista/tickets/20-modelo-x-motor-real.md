# Ticket 20: Modelo x motor real, partidas 2 a 4 (REVISÃO 2)

| | |
|---|---|
| Situação | Depois do 19. Fecha a Fase A |
| Fase / tamanho | A / um a dois chats |
| Depende de | 12, 13, 16 a 19 |
| Libera | 21 (arena) |
| Rota | sonnet + `quick`; revisão pelo planner |

## 1. História
Como dono, quero confiar na previsão do modelo para as partidas 2, 3 e 4. O otimizador escolhe planos pelo modelo; se ele erra, escolhe errado.

## 2. Situação hoje

| Partida | Modelo | Motor real | Diferença |
|---|---|---|---|
| 1 (130) | 390 | 378,5 (24 sementes) | +3% |
| 2 (170) | 636 | 775,6 (1 semente) | **−18%** |
| 3 (200) | 365,4 | 475 (1 semente, só 196 de 200) | **−23%** |
| 4 (320) | parou em 260 | não medido | ? |

M1 (2027-01-01, 3 sementes, com Lua e perks): partida 1 = 394 (modelo 390); partida 2 = 782 (real +23% sobre os 636, que são sem compra de perks). Ver o alerta da data do PC no ticket 09, seção 6.

Números de antes dos passos 10 a 19: refazer primeiro. A partida 1 está certa e as seguintes saem **otimistas**: o defeito está no que só pesa com bônus de reset ou acima de 130 gatinhos. Suspeitos conhecidos: ouro e Solar Revolution (ano 45 no modelo, 339 no real); ouro gasto em promoções (19); trocas com zebras (sorteio no jogo, média no modelo).

## 3. Regras
1. Mesmo início, mesmo plano, mesma meta nos dois lados.
2. Meta: diferença ≤ 10% na mediana de 6 sementes, em cada partida.
3. Corrigir **uma causa por vez**, da maior para a menor, e medir de novo.
4. Proibido número de ajuste ("multiplicar por 0,9"). Cada correção é uma regra do jogo ou do script, com a linha de origem.
5. Teto: 5 correções ou 2 chats.

**Fora do escopo:** melhorar planos; mudar o script (salvo defeito claro, em commit separado).

## 4. Passos
1. **Refazer a tabela:**
   ```
   bash tools/runner/run.sh t20_g2 "python tools/harness/planrun.py --games 2 --plans docs/plans/camp5 --target 170 --seed 1 2 3 4 5 6 --cap 1.6 --trace tools/harness/out/t20 --snap 25" 0 --desc "partida 2, modelo x real"
   bash tools/runner/run.sh t20_g3 "python tools/harness/planrun.py --games 3 --plans docs/plans/camp5 --target 220 --seed 1 2 3 4 5 6 --cap 1.6 --trace tools/harness/out/t20 --snap 25" 0 --desc "partida 3, modelo x real"
   bash tools/runner/run.sh t20_g4 "python tools/harness/planrun.py --games 4 --plans docs/plans/camp5 --target 320 --seed 1 2 3 --cap 1.6 --trace tools/harness/out/t20 --snap 25" 0 --desc "partida 4, modelo x real"
   bash tools/runner/wait.sh t20_g2 t20_g3 t20_g4 --max 170 --lines 14
   ```
   **Antes:** `planrun.py` só aceita uma semente (`--seed`, `type=int`, linha 205). Trocar por `nargs='+'`, rodar as sementes com `--procs` e imprimir mediana e faixa. O modelo não sorteia: uma rodada dele basta. Sem plano para a partida 3 ou 4 em `camp5`, usar o de `docs/plans/camp` e anotar.
2. **Tabela de marcos**, por partida: ano de cada um nos dois lados: 50, 100, 130 e 150 gatinhos; Theology, Solar Revolution, Navigation, primeiro titânio, Steel, Concrete, Metaphysics.
3. **Achar o primeiro marco** com mais de 10% de diferença. O defeito mora entre ele e o anterior.
4. **Nesse trecho, comparar as taxas** por ano (madeira, minério, ciência, ouro, fé, titânio, catpower). A primeira taxa que se afasta é a causa provável.
5. **Isolar:** levar a foto real do começo do trecho ao modelo (`reader`/`criar`) e comparar taxa por taxa, como faz o `phototest`.
   - Taxa igual na foto e diferente com o tempo: é decisão (ordem de compra, empregos, troca).
   - Taxa diferente na foto: é fórmula.
6. **Corrigir**, `node tools/embed_model.js`, testes de proteção, repetir só a partida afetada.
7. **Repetir** até a meta ou o teto.

## 5. Proteção a cada correção
`phototest.py` (0 fora), `modelparity.py` 0,0000%, `modelpredict.py` sem piora, partida 1 ≤ 5% de diferença. Se `kittens-auto.js` mudou por causa do bloco embutido: teste rápido e `gate.py` no fim.

## 6. Critérios de aceite
- [ ] Partidas 2 e 3 com diferença ≤ 10%, 6 sementes.
- [ ] Partida 4: mesma coisa, **ou** a diferença até o ponto em que os dois param, com a causa escrita.
- [ ] Tabela de marcos antes/depois em EXPERIMENTS.
- [ ] `MATRIZ_FEATURES.md` inteira conferida: cada linha SIM, ou com motivo e passo.

## 7. REVISÃO 2 (planner)
O chat para aqui e chama o `planner` com: a tabela, a matriz e a lista do que não fechou. Perguntas:
1. A Fase A está completa: toda feature da quest existe em script, modelo e buscador?
2. O modelo serve para a arena, ou ela precisa decidir só pelo motor real?
3. Os tickets 21 a 24 precisam mudar? **Completar esses quatro tickets** com o que se aprendeu.

## 8. Armadilhas
- `planrun` não compra Metaphysics no meio da partida: para comparar até a meta de gatinhos serve; os anos até o fim da partida saem da Jornada.
- Uma semente azarada em trocas muda dezenas de anos: olhar mediana e faixa.
- Rastros são grandes: resumir com script, nunca imprimir.

## 9. Se falhar
Meta não atingida no teto: parar e registrar a margem de erro real. A arena então confirma mais candidatos no motor real por início (2 em vez de 1). Decisão da REVISÃO 2.

## 10. Entrega
Commits: um por correção, `fix(model): <regra>`. PLAN.md: linha "Paridade" com os números novos.
