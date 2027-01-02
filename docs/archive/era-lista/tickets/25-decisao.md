# Ticket 25: Decisão do otimizador (REVISÃO 3)

| | |
|---|---|
| Situação | Curto. Completo para o uso |
| Fase / tamanho | B / meio chat |
| Depende de | 22, 23, 24 |
| Libera | 26 ou 27 |
| Rota | planner, com a tabela pronta pelo `quick` |

## 1. História
Como dono, quero uma decisão por regra combinada antes, não por impressão.

## 2. Regra (fechada pelo dono em 2026-12-31)
Um candidato vence a Lista se, ao mesmo tempo:
1. mediana 5% mais rápida em pelo menos **3 dos 4** inícios;
2. não perde TT;
3. 0 mortes;
4. partida 1 no máximo 3% pior.

Empate ou dúvida: fica a **Lista**, por ser mais simples. Se dois vencem, o de menor nota média.

## 3. Passos
1. Tabela em `docs/EXPERIMENTS.md`: candidato × início, com anos, nota, TT, perks, sementes que chegam, mortes e o ruído do passo 21.
2. Aplicar a regra e escrever o vencedor.
3. Diferença menor que o ruído conta como empate.
4. Responder: por que venceu? Onde cada um perdeu tempo? Uma segunda rodada pode mudar o resultado?
5. DECISIONS: uma linha. Avisar o dono em até 8 linhas.

## 4. REVISÃO 3 (planner)
- Precisa do passo 26? Só se houver uma causa concreta e corrigível.
- Completar os tickets 27 a 31.
- Os mínimos de gatinhos continuam realistas, em especial 320?

## 5. Critérios de aceite
- [ ] Tabela com 12 resultados (ou o motivo de cada falta).
- [ ] Vencedor e motivo escritos.
- [ ] Tickets 27 a 31 completados.
