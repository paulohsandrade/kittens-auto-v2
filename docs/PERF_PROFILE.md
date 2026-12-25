# Perfil de velocidade (2026-12-24, i5-10400F 6/12, `--fast-core`, script 0.18.1)

**Resumo:** o gargalo é o motor, não o script nem o Node. O `wake` a cada 200 ticks levou a busca de 99 para **241 partidas/hora** no teste, sem piora visível. 1.000 partidas reais/hora não é alcançável com o motor atual: o teto medido é ~850/h, mesmo sem script.

## 1. Para onde vai o tempo (MEDIDO: seed 1, 1 processo, até o ano 664, 2.656.000 ticks)
| Fatia | ciclo 20 | ciclo 40 |
|---|---|---|
| Motor | 92,6 s (69%) | 69,7 s (75%) |
| Script | 38,7 s (29%) | 20,8 s (22%) |
| Recálculo do jogo causado por compras | 2,9 s (2%) | 2,4 s (3%) |
| Node + carregar + sair | 0,17 s (0,1%) | 0,18 s (0,2%) |
| **Total no relógio** | **134,3 s** | **93,0 s** |

- CPU total: 142,3 s e 97,8 s (a diferença são threads auxiliares do Node).
- Arranque: Node vazio 0,05 s; com jogo e script 0,16 s. Reaproveitar processos não rende nada.
- O motor também fica mais barato no ciclo 40, com os mesmos ticks: as ações do script obrigam o motor a recalcular.

**Dentro do motor (perfil, ciclo 20, 95 s):**
- Ticks lentos: 36%. Recálculo depois de ações: 34%. `compile` (preparar o trecho rápido): 15%.
- Laço rápido de ticks: **0,3% (0,3 s)**.
- 297 mil ticks são lentos (11%); ~178 mil deles porque o estoque de madeira ou minério está quase zerado.

## 2. Teto se o script custasse 0 ms, com 11 workers
- **ESTIMADO, mantendo as ações do script:** ~144/h (ciclo 20) e ~200/h (ciclo 40). É o tempo medido com 11 workers menos a fatia do script.
- **Motor sozinho, sem ninguém agindo:** 626 mil ticks/s MEDIDOS com 11 processos, ou seja **~850/h** (conta). Limite otimista: uma partida real precisa de ações.
- O motor vazio não progride do zero, então foram usados saves da própria partida (taxa de 11 processos: save do ano 415). Em 8 épocas, o motor sozinho custou 7 a 11 µs/tick, contra 11 a 59 com script. Exceção: ano 249, 104 µs, quase tudo em ticks lentos.
- Escala MEDIDA, com script: 6 processos rendem 3,9x e 11 rendem 4,1x. De 6 para 11 dá só +5%, e cada partida fica ~2,7x mais lenta.

## 3. Caminhos
**(b) `wake`: MEDIDO, 11 seeds, 11 workers, até 130 gatinhos (teto: ano 800)**
| Modo | partidas/h | ano médio | chegam a 130 | mortes |
|---|---|---|---|---|
| ciclo 20 (atual) | 99 | 663,5 | 11/11 | 0 |
| ciclo 40 | 142 | 664,5 | 11/11 | 0 |
| **wake 200** | **241** | 662,7 | 11/11 | 0 |
| wake 1000 | 301 | 799,2 | **2/11** | 0 |

- Wake 200 mudou a média em -0,8 ano (erro padrão ~6). Com 11 seeds, uma diferença de até ~13 anos ainda pode existir.
- As partidas não são idênticas: cada seed variou até 35 anos. Serve para triagem; a final continua no ciclo 20.
- Wake 1000: reprovado.
- O `wake.js` atual não funciona por completo com o v2: espera os preços da meta, e o script só informa o nome. O teste forneceu os preços em memória; falta levar isso para o `wake.js` (o script não muda).

**(a) Otimizar o motor JS: ESTIMADO**
- `updateEffectCached` é 11% do total: mesmo a custo zero, ganho máximo ~12%.
- Eliminar os ticks lentos por estoque baixo: até ~17%. É o melhor alvo.
- Motor inteiro 2x mais rápido (meta ambiciosa, sem protótipo): ~160/h sozinho, ou **~450/h com wake 200**.
- Risco médio, mas verificável: os saves têm de sair idênticos (`same_game.py`).

**(c) C++/Rust/WASM: ESTIMADO**
- Portar só o laço de ticks: **ganho ~0** (custa 0,3 s de 141 s).
- Portar o motor inteiro e usar wake 200: ~840/h se ficar 5x mais rápido, ~1.170/h se 10x. Sem contar o custo de sincronizar o estado com o script em JS.
- É reescrever o jogo, com risco alto de divergir do original. Não recomendado.

**Partidas "equivalentes": ESTIMADO**
- Até o ano 332 gasta-se só ~39% do tempo de uma partida. Cortar ali as variantes ruins daria até ~620 triagens/h com wake 200, ou ~1.100/h se o motor também ficar 2x mais rápido.
- Só vale se o resultado no ano 332 prever o ano final. **Não testado.**

## Recomendação (do Opus)
1. Corrigir o `wake.js` e validar o wake 200 em 24 seeds com 4 variantes: a ordem precisa bater com a do ciclo 20.
2. Testar se um marco no meio da partida prevê o ano dos 130.
3. Depois, atacar ticks lentos, recálculo após ações e `compile`, exigindo saves idênticos.

Expectativa: ~240/h logo, ~450/h reais se o motor dobrar de velocidade; 1.000/h só como "equivalentes", se o passo 2 der certo.

## Arquivos
- Medição: `tools/harness/speedprof.py`, `speedprof_hook.js`, `speedprof_why.js`, `speedprof_incl.js` (fora do git por enquanto).
- Resultados: `tools/runner/results/sp_{boot,solo,eras,why,scale,b20,w200,w1000}.txt`.
- Perfis de CPU e saves: `tools/harness/out/speedprof/` (fora do git).
