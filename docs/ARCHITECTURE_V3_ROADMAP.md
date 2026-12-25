# Arquitetura v3: Aceleração do Simulador (1.000+ jogos/h) e Planejador Lookahead

**Data:** 2026-12-24  
**Contexto:** Diagnóstico e plano de transição pós `v0.18.1` (`T(130) = 663,5 anos`, ~120 jogos/h em 11 workers) rumo ao patamar humano (`325–430 anos`) com velocidade de simulação 10x a 50x maior localmente.  
**Regras Invioláveis:** 0 mortes (`deadKittens === 0`), zero mutação de estado durante o planejamento (`zeroprobe.js`), e paridade bit-a-bit (`same_game.py`) em toda otimização de motor.

---

## 1. Diagnóstico Raiz: Por que v1 e v2 estagnaram

A lentidão para evoluir o bot não é apenas custo de CPU; é um problema de **acoplamento entre simulador, política e busca**:

1. **O teto estrutural do planejamento guloso:** Tanto a v1 quanto a v2 são planejadores de 1 passo sem memória de trajetória. Um jogador humano atinge 325–430 anos porque executa *planejamento de sequência* (segura recursos ou acelera pré-requisitos para destravar efeitos compostos como *Solar Revolution*, *Workshop + Geodesy* ou *Concrete Huts* dezenas de anos antes). Ajustar 16 ou 35 pesos lineares via CMA-ES ou *seed racing* não transforma uma heurística miópica em planejamento de horizonte longo.
2. **Por que a v2 desacelerou o motor Node (`tools/core`):** No integrador (`integrate.js`), cerca de 11% dos ticks caem no caminho lento (`slow()`, executando funções completas do jogo original) sempre que madeira ou minério chegam perto de zero. Como a v2 roda `craft` e compras de excedente a cada ciclo, ela drena o estoque bruto constantemente para zero, forçando o integrador a sair do núcleo plano compilado.
3. **Desperdício de chamadas entre motor e script:** Em uma partida de 650 anos (~2,6 milhões de ticks), o `corerun.js` interrompe o integrador a cada 20 ticks (~130.000 vezes por jogo) para rodar `kgAuto.cycle()`, mesmo quando faltam milhares de ticks para qualquer recurso atingir o custo da meta atual.
4. **Inviabilidade de GPU para o motor atual:** O código-fonte de Kittens Game é uma máquina de estados dominada por ramificações condicionais (`if/else`, unlocks, estações, caps dinâmicos). GPUs aceleram álgebra linear densa, não lógica ramificada. Portar o jogo para CUDA quebraria a garantia de paridade L0–L6 com o código original.

---

## 2. Fase 1: Atingindo 1.000+ Jogos/Hora Localmente (Paridade 100%)

O objetivo desta fase é multiplicar o throughput nos 11 threads locais sem alterar uma única decisão do script. Toda alteração abaixo deve passar por `same_game.py` (saves idênticos) e `ka.py coretest` (L0–L5).

### 2.1 Eliminar o gargalo de estoque zerado no `integrate.js`
* **Causa:** Quando uma fundição (*smelter*) ou consumidor está ligado e consome mais madeira/minério do que a produção bruta, o estoque bate em `0` e o integrador aborta o salto rápido para rodar `slow()` tick a tick.
* **Solução:** Modelar o **clamping de piso zero** diretamente no núcleo numérico plano. Se `estoque === 0` e `taxa_líquida <= 0` para um recurso sem efeitos colaterais de falta (madeira, minério, carvão), a taxa efetiva naquele segmento é `0`, não um evento de interrupção.
* **Impacto esperado:** Eliminação quase total dos 11% de ticks lentos, dobrando a velocidade bruta do `integrate.js`.

### 2.2 Salto por Evento Calculado (`Exact Event-Driven Wake`)
* **Por que `wake 200` falhou antes:** Dormir por um intervalo fixo alto (200 ticks) fez o script perder janelas exatas de compra, desencaixar trocas/caças e inverter o ranking das variantes.
* **Como fazer com paridade bit-a-bit:** Ao final de `cycle()`, o planejador já conhece o estado exato da vila. O `corerun.js` pode calcular o próximo momento em que **qualquer** gatilho relevante ocorre e avançar `N` ticks de uma vez (múltiplos de 20 para manter alinhamento exato com o relógio do script):
  1. `T_meta`: ticks até o recurso gargalo atingir o preço da meta atual (`mem.goal`) ou da próxima tecnologia (`nextTech`).
  2. `T_cap`: ticks até qualquer recurso monitorado atingir `95%` da capacidade (gatilho de craft/caça/louvor).
  3. `T_env`: ticks até o fim da estação atual, chegada de um novo gatinho, fim de festival ou liberação de `jobDwell`.
  4. `N = max(20, floor(min(T_meta, T_cap, T_env) / 20) * 20)`.
* **Impacto esperado:** Reduz as invocações de `kgAuto.cycle()` de ~130.000 para ~1.500–3.000 por partida, cortando o overhead de JS/V8 em mais de 90% sem mudar o tick em que nenhuma ação ocorre.

### 2.3 Cache de Preços e Taxas no `planejar()`
* Garantir que `unitLabour_()`, `storageFor_()` e `houses_()` sejam calculados uma única vez por ciclo (via `once()`) e reutilizados entre `chooseGoal`, `planCrafts` e `planJobs`, evitando recálculos redundantes de loops exponenciais de preços.

---

## 3. Fase 2: O Salto Algorítmico — De Guloso para Lookahead (Beam Search)

Para sair dos ~600–660 anos e alcançar 350–430 anos, o bot precisa avaliar **sequências de decisões**, não compras isoladas.

### 3.1 O Simulador Macro Interno (`MacroSim`)
Um jogo completo de 400 anos contém apenas **150 a 250 decisões de compra relevantes** (casas, techs, oficinas, minas, fundições, barcos, upgrades). Todo o resto é espera determinística.

Podemos construir um simulador macro puro (sem ticks, rodando em < 0,3 ms por trajetória completa até 130 gatinhos):
* **Estado Macro:** `{kittens, maxKittens, resources, caps, rates, buildings, techs, upgrades, ships, timeElapsed}`.
* **Passo Macro (`stepMacro(action)`):**
  1. Calcula analiticamente o tempo para acumular os recursos da `action`:
     $$\Delta t = \max_{r} \left( \frac{\max(0, \text{custo}_r - \text{estoque}_r)}{\text{taxa}_r} \right)$$
     *(com alocação dinâmica de trabalhadores proporcional ao gargalo da ação).*
  2. Avança o relógio macro em $\Delta t$, atualiza estoques (respeitando `caps`), aplica o efeito da compra (novas taxas de produção, novos caps, novos gatinhos até `maxKittens`) e verifica a restrição de comida (`gate`).
  3. Estima o tempo restante até 130 gatinhos (`heuristicT130`) usando `houses_()` + `timeLeft()`.

### 3.2 Planejamento via Beam Search (Busca em Feixe)
Em vez de cadeias manuais rígidas (`HOUSE_CHAIN`, `chain2Step`), o decisor executa um **Beam Search** sobre o `MacroSim`:
* **Profundidade (`H`):** 5 a 7 compras à frente.
* **Largura do Feixe (`B`):** 8 a 12 melhores trajetórias parciais mantidas a cada nível.
* **Expansão:** Em cada nó, gera as ~10–15 ações válidas (próxima casa mais barata, top 3 upgrades econômicos, próxima tech, próximo passo de storage se bloqueado, lote de navios).
* **Avaliação:** Ordena os estados resultantes pelo menor `timeElapsed + heuristicT130(estado)`.
* **Execução:** O bot executa a **primeira ação** da sequência vencedora e replaneja quando a compra for concluída ou uma nova tech/evento destravar opções inéditas.

**Por que isso resolve o problema:**
* Descobre automaticamente que comprar *Workshop* + *Construction* antes de 4 *Log Houses* reduz o tempo total até 130 gatinhos, sem precisar programar regras manuais para cada era do jogo.
* Elimina a necessidade dos pesos arbitrários (`prodW`, `enablerW`, `luxW`, `minGain`).

---

## 4. Fase 3: Otimização Rápida de Hiperparâmetros (Substituindo Seed Racing)

Quando o motor rodar a >1.000 jogos/h e o planejador usar Beam Search, restarão apenas **6 a 8 hiperparâmetros estruturais** (ex.: `foodReserve`, `farmerMax`, `scienceFloor`, `faithShare`, `beamWidth`, `beamDepth`, `switchMargin`).

### 4.1 Trocar Seed Racing por Otimização Bayesiana (Optuna / TPE)
* **Problema do `race.py` atual:** Testar 33 variações pontuais (um gene por vez) gasta ~250 partidas por rodada e ignora interações entre parâmetros.
* **Solução:** Usar **TPE (Tree-structured Parzen Estimator)** via `optuna` (em Python, orquestrando o `corerun.js`) com **Common Random Numbers (CRN)**:
  * Toda avaliação roda exatamente o mesmo conjunto pareado de **12 seeds fixas** (ex.: seeds 1–12).
  * Função objetivo: `mean(T130) + penalidade_morte` (onde qualquer morte retorna `10000`).
  * Com CRN, o ruído entre seeds ($\sigma \approx 45$ anos) é cancelado na comparação relativa, permitindo que o modelo probabilístico convirja para o ótimo global em **60 a 100 avaliações** (~40 minutos a 1.000 jogos/h).
* **Validação final:** O melhor conjunto encontrado é testado uma única vez contra a baseline em **24 seeds inéditas** (101–124) no ciclo real (20 ticks) e depois validado no Chromium (`gate.py`).

---

## 5. Checklist de Execução (Ordem Recomendada)

- [ ] **Passo 1 (Velocidade - Motor):** Implementar clamp de taxa zero para madeira/minério zerados em `tools/core/integrate.js` e validar paridade exata com `same_game.py`.
- [ ] **Passo 2 (Velocidade - Ciclo):** Implementar avanço por próximo evento calculado (`T_meta`, `T_cap`, `T_env`) em `tools/core/corerun.js` e medir novo throughput (meta: >1.000 jogos/h nos 11 workers).
- [ ] **Passo 3 (Protótipo MacroSim):** Criar `tools/sim/macrosim.js` isolado e calibrar suas estimativas de $\Delta t$ contra partidas reais do `corerun.js` (erro alvo < 5% no `T(130)`).
- [ ] **Passo 4 (Beam Search v3):** Substituir `chooseGoal` por `beamSearchGoal(H=5, B=8)` atrás de uma flag (`useBeamSearch: true`) e rodar benchmark pareado nas seeds 1–24.
- [ ] **Passo 5 (Tuning Bayesiano):** Rodar Optuna (TPE) nas seeds 1–12 sobre os parâmetros residuais e validar o vencedor nas seeds 101–124.
