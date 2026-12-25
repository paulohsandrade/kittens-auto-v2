# Arquitetura V4 - fim de jogo (anexo de `ARCHITECTURE_V4.md`)

Seções 13 e 14 do documento principal. Faz parte da F7; nada foi implementado nem simulado.

## Resumo
- Quatro motores de relíquias entram como parcelas de uma só conta; vence o menor custo em ticks por relíquia.
- Refazer 70 Chronospheres na hora exige teto de ~590 milhões de unobtainium e ~246 mil Time Crystals em mãos, já com Renaissance.
- Holy Genocide: 25 ativas se a moradia limita; mais, se o tempo de chegada dos gatinhos limita.
- O armazenamento (paragon, burned paragon, Sefirots) é a alavanca do fim de jogo.

## 13. Fim de jogo: como modelar três mecânicas
Fonte: código do jogo. Nada foi simulado.

**Base comum.** As três são ciclos que se repetem. O modelo simula uma volta e mede ganho por **tick real**, não por ano, porque Shatter avança anos sem gastar tempo.

**1. Relic Engines**
- Fontes no modelo: (a) refinar 25 Time Crystals (TC) → `1 + BN × BP` relíquias (BN = Black Nexus; BP = Black Pyramid, efetivo); (b) Space Beacon: `0,01/dia × (1 + 0,1 × BN × BP) × (1 + 0,25 × nível do Entangler)`, reduzido na proporção se o teto de antimatéria for menor que 5.000; (c) Leviathans, 5% por troca, tratados pela média.
- O motor é BN × BP: o retorno é multiplicativo, então os dois sobem juntos. Uma BN a mais rende `BP` por refino; uma BP a mais rende `BN`. Compro a de menor `custo em ticks / ganho marginal` (BN custa relíquias; BP, unobtainium).
- BP pede 5 sorrow e some no reset; BN fica, e relíquias guardadas passam só × ρ (item 2). Logo, BN é investimento permanente, BP é custo de cada partida, e relíquias se gastam antes do reset se ρ < 1.
- Combustível de TC: unobtainium → Leviathans (5.000 por troca, ~0,25 TC). Com Resource Retrieval, cada Shatter devolve recursos de uma fração do ano. O ciclo fecha quando `(1 + calor por Shatter/100) × TC por Shatter > 1`, conta do próprio jogo (`diplomacy.js:1410`).
- Limites: calor (10 por Shatter, 5 após 1000 years; acima do máximo, +1% de custo por unidade), energia, teto de unobtainium, duração da visita. Shatter não rende relíquia de Beacon: ela sai por dia jogado (`calendar.js`), e o Shatter pula os dias.
- Otimização: taxa de crescimento do ciclo. Em cada passo, comparo refinar agora com investir o TC (Resource Retrieval, Chrono Furnace, Chronosphere) pelo tempo de retorno. Perto da meta, paro de investir e só refino.
- Destino das relíquias: a próxima melhoria de Cryptotheology que reduz mais ticks até a meta; cada uma ainda exige o TT mínimo.

**2. Positive-Material Resets**
- Retenção `ρ = 0,015 × Chronospheres`: acima de 1 com 67. Recurso bruto passa como `valor × ρ`. Produto de craft passa como `√valor × ρ × 100`, e só com Flux Condensator pesquisado na partida. TC não usa ρ: passa inteiro com Anachronomancy ou some. Sorrow passa inteiro.
- As Chronospheres somem no reset. A condição real não é só ρ > 1, e sim `ρ × (S - R + G) ≥ S`: S = estoque inicial, R = custo de reconstruir (inclusive as 67), G = produção da partida. Verifico **por recurso**; vale o pior.
- Se G < R, existe um estoque mínimo `S* = ρ(R - G)/(ρ - 1)`. Abaixo dele o ciclo encolhe; acima, cresce. Pouco acima de 67, S* é enorme, então o ótimo costuma ficar mais alto.
- Craft tem ponto fixo: sem gastar nem produzir, o estoque tende a `(100ρ)²`; acima, encolhe. Antes do reset, gasto o excesso de craft ou paro de converter recurso bruto.
- As reduções de preço são o maior multiplicador: a 67ª Chronosphere custa ~113x menos com Enlightenment até Renaissance (razão 1,25 → ~1,164). Logo, vem depois da campanha.
- Estoque herdado acima do teto pode ser gasto, mas não recebe produção até baixar.
- Custo escondido: cada Chronosphere dá 1% de chance por estação de Temporal Paradox, que para a produção comum por 10 dias ou mais . Em troca rende Void (seção 14). Usar a média dos dois.
- Otimização: para cada quantidade n de Chronospheres, simulo o ciclo e escolho n e a hora do reset pelo maior `ln(S_final/S_inicial) / ticks`. Iniciar desafio zera as Chronospheres, mas o estoque vai para a reserva e volta; o custo é refazê-las e, em Atheism e Pacifism, uma partida a mais.

**3. Fast Paragon Farming**
- Ganho por partida: `P = gatinhos × (1 + bônus de Holy Genocide) - 70`, mais 1 por milênio atravessado. Os primeiros 70 gatinhos são custo fixo.
- Maximizo `P / T` na média de muitas partidas, com T em ticks reais, incluindo a subida. Resetar quando o próximo gatinho render menos paragon por tick que a média do ciclo. Método: chutar a taxa λ, maximizar `P - λT`, corrigir λ e repetir.
- Uma simulação dá a curva `T(gatinhos)` inteira: o ponto de reset sai barato; caro é o plano, que muda com λ.
- Aceleradores: bens herdados (Chronospheres), gatinhos herdados (Cryochambers, 1 cada, até o número de Chronospheres), reduções de preço das casas.
- Milênios por Shatter são uma segunda fonte: comparo `TC por 1.000 anos` com o valor desse TC em relíquias. Com ciclo de TC positivo, ela pode superar os resets.
- **O valor do paragon muda de papel, não acaba:** a produção satura (200%), mas o armazenamento cresce linear e sem teto, e no fim de jogo é ele que limita. O planejador converte paragon em ticks pelo recurso que está limitando.

**Ligação entre as três:** o planejador de fora ordena os ciclos pelo ganho de tempo, e o usuário escolhe. Ordem típica: Paragon → Metaphysics de preço → Chronospheres → ciclo positivo → TC → relíquias.

## 14. Complemento: motores por fase, Hoggla e Holy Genocide
Contas feitas à mão sobre fórmulas do código; nada simulado. `n` = Chronospheres; `ρ = 0,015n`; `r` = razão de preço.

**1. Os quatro Relic Engines são parcelas de uma só conta.** Relíquias por tick real = T0 + T1 + T2 + T3; cada ação vai para a parcela com menor `ticks de custo / relíquia a mais`.
- **Type 0, Leviathans (partida):** 5.000 unobtainium por troca → ~0,25 TC e 5% de chance de relíquia. Serve para juntar TC e pagar as primeiras Black Nexus (BN). Limite: duração da visita.
- **Type 1, Relic Station (base):** `Beacons × 0,01/dia × (1 + 0,1 × BN × BP)`; pede antimatéria (teto ≥ 5.000). Só rende em dias jogados fora de Temporal Paradox (`calendar.js:502-508`): disputa tempo com o Void. Bom para saves deixados sozinhos.
- **Type 2, Shatter + refino (crescimento):** 25 TC → `1 + BN × BP`. Liga quando o ciclo de TC se paga (`diplomacy.js:1410`). Supera o Type 1 conforme BN × BP cresce, porque Shatter quase não gasta tick.
- **Type 3, reset com 70+ Chronospheres (multiplicador):** o estoque R vira `ρR`; ganho `(ρ - 1)R` por volta. Com 70 é só +5%: vale com R grande e volta rápida, e pede não gastar tudo antes.
- **Por fase:** T0 → T0+T1 → T2 com T1 de fundo → T2 enche o estoque e T3 multiplica. A troca não tem data fixa: acontece quando a parcela seguinte fica mais barata. BN é permanente; Black Pyramid (BP) se refaz por partida e é paga cedo.

**2. Hoggla** (entendido como: refazer todas as Chronospheres logo após o reset). Custo de n: unobtainium `2.500Σ`, science `250.000Σ`, TC `1Σ`, blueprint `100Σ`, com `Σ = (rⁿ - 1)/(r - 1)`.
- **Razão:** as cinco reduções levam r de 1,25 a 1,1635. Com 70, o custo cai de 6,1e10 para 6,2e8 de unobtainium (99x). Sem Renaissance e as demais, não fecha.
- **A. Refazer na hora:** `ρ × estoque final ≥ custo`, em **cada** recurso. Como o estoque para no teto: `teto de unobtainium ≥ 2.500Σ / 0,015n`.

| n | ρ | Teto de unobtainium (A) | TC em mãos |
|---|---|---|---|
| 67 | 1,005 | 3,9e8 | 156 mil |
| 70 | 1,05 | 5,9e8 | 246 mil |
| 75 | 1,125 | 1,2e9 | 525 mil |
| 80 | 1,2 | 2,3e9 | 1,1 milhão |

- Science: teto 100x o de unobtainium. Blueprint: guardar `(Σ/ρ)²` (5,5e10 com n = 70) ou fabricar depois.
- **B. Crescer sem produzir nada:** `(ρ - 1) × estoque ≥ custo`. O mínimo fica em **n ≈ 73, com ~1,0e10 de unobtainium**. Entre A e B o ciclo já roda, mas precisa reencher a cada volta (Shatter com Resource Retrieval).
- **O gargalo escondido é TC:** não é multiplicado por ρ e exige Anachronomancy (que também preserva Chronophysics). Repor 1 TC por Leviathans custa ~20 mil unobtainium, 8x o preço direto. Sem ciclo de TC positivo, não há laço infinito.
- **Armazenamento:** `teto = base × (1 + paragon/1.000 + burned/2.000 ou /500 no Dark Future) × (1 + Void Rift, Event Horizon...) × ...`. O planejador lê o teto vivo, calcula o que falta para A e compara as fontes por tick. É aqui que paragon e Sefirots pagam.
- **No modelo:** três estados (fora, A, B) testados por recurso; o painel mostra o que falta: "Unobtainium storage: 41% of target".

**3. Holy Genocide (HG)**
- Cada HG ativa tira 1% da moradia e soma 2% ao gatinho contado: `contados = M(1 - 0,01h)(1 + 0,02h)`, até h = 75. **Se a moradia limita, o ótimo é h = 25 (+12,5%)**; em 50 empata com zero; em 75 cai a 62%.
- **Se o tempo de chegada limita, o ótimo sobe:** menos gatinhos chegam mais rápido. Maximizar `[contados - 70] / [t0 + M(1 - 0,01h)/g]` (t0 = preparo; g = gatinhos por tick). Com t0 → 0, `h = 100(1 - √(35/M))`: M = 400 → ~70. O ótimo real fica entre 25 e esse valor: varrer h junto com a hora do reset e a taxa λ.
- **Custo:** 25 HG = ~21 milhões de relíquias e **5,3 milhões de Void** (razão 1,15). Comprar o nível seguinte só se o paragon a mais por tick pagar o que essas relíquias renderiam em BN.
- A quantidade ativa vale só na partida seguinte: escolher h **antes** do reset.
- **TT é porta, não alavanca:** HG pede 25 e Dark Paracosm 27 (paragon por milênio). O custo acumulado é ~`e^(2 × TT) / 2.000` de epifania: cada TT custa ~7,4x o anterior, e o Adore melhora só ~8%. Subir até a próxima porta; depois, só se a epifania se repuser dentro do horizonte.
