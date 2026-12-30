# Quanto custa a regra do TT (item 9; refeito em 2026-12-30 após o item 9b)

> **NÃO VÁLIDO para decidir teto de TT:** não compra Metaphysics (então quase não há ganho entre partidas) e usa tamanho de reset fixo. Vale o mesmo para as tabelas anteriores de ttvalue.

Simulação só no modelo (`tools/harness/ttvalue.py --goal 1375`, job `ttv9b`). Nada foi gasto em perks. O travamento em 63 gatinhos foi consertado, e agora a campanha chega aos 1.375 de paragon.

## Anos totais de jogo até 1.375 de paragon

| Regra | Reset com 130 | 140 | 148 |
|---|---|---|---|
| Sem regra do TT | **9.689** | 9.720 | 10.315 |
| Sem regra, comprando fé | 9.690 | 9.660 | 10.095 |
| TT até 5 | 10.930 (+1.241) | 11.107 | 11.755 |
| TT até 6 | 10.846 (+1.157, 12%) | 11.412 | 10.985 |
| TT até 7 | 11.984 (+2.295, 24%) | 10.625 | 10.905 |
| TT ≥ resets (regra atual) | não fecha (8ª partida) | não fecha (9ª) | não fecha (9ª) |

## Anos que faltam (reset com 130)

| Partidas feitas | 3 | 6 | 9 | 12 | 15 | 18 | 21 |
|---|---|---|---|---|---|---|---|
| Faltam, sem regra | 8.698 | 7.713 | 6.604 | 5.446 | 4.404 | 2.935 | 1.279 |
| Faltam, TT até 6 | 8.836 | 7.542 | 6.453 | 5.385 | 4.240 | 2.989 | 1.229 |

## Quanto valem

- **+10 paragon e +1 TT:** o efeito na campanha fica dentro do ruído da simulação (de -220 a +750 anos conforme a estratégia). Não dá para dar um número confiável.
- **+1 TT** não acelera a produção de forma que o modelo meça; só ajuda a cumprir a regra.

## Resposta à pergunta 1

A regra atual (TT ≥ resets) continua **inviável** nos tamanhos testados. Partidas maiores (140 ou 148) não saem mais rápidas sem a regra.

## Opções (decisão do dono)

- **A. Tirar a regra:** mais rápido (cerca de 9.690 anos). Termina com TT 0.
- **B. TT até 6:** +1.157 anos. Guarda o TT para depois das Metaphysics, o que o modelo não mede.
- **C. TT até 5 ou 7:** sem vantagem clara.
- **D. Manter TT ≥ resets:** não fecha a campanha.

**Decisão do dono (2026-12-30):** TT vale muito mais que as Metaphysics no late game; a regra do TT continua, e antes de aceitar um teto (TT até 6 custa ~12% de tempo) medir como conseguir mais TT (item 10).

## Item 10: TT x anos por tamanho de reset (job ttx1, 2026-12-30, --goal 1375 --max 40)

> **NÃO VÁLIDO para decidir teto de TT:** não compra Metaphysics (então quase não há ganho entre partidas) e usa tamanho de reset fixo. Vale o mesmo para as tabelas anteriores de ttvalue. Refazer em BACKLOG 10d.

Anos até 1.375 de paragon; "anos extras" é sobre o melhor sem TT (9.660, reset 140 comprando fé).

| TT | reset | regra | anos | anos extras | partidas |
|---|---|---|---|---|---|
| 0 | 140 | sem regra+fé | 9.660 | 0 | 20 |
| 5 | 148 | sem regra+fé | 10.095 | +435 | 18 |
| 7 | 140 | TT até 7 | 10.625 | +965 | 18 |
| 6 | 130 | TT até 6 | 10.846 | +1.186 | 23 |
| 7 | 148 | TT até 7 | 10.905 | +1.245 | 17 |
| 7 | 130 | TT até 7 | 11.984 | +2.324 | 23 |

Notas:
- Reset 100 e 115 são piores: 100 não fecha sem TT em 40 partidas; 115 com TT até 7 = 12.671.
- TT ≥ resets não fecha em nenhum tamanho (para em 7-8 TT).

Ressalvas:
- Modelo sem aleatoriedade: 1 corrida por opção; repetir daria o mesmo número.
- Resultados não são suaves entre tamanhos: diferenças de poucas centenas de anos são incertas.
- Perks de Metaphysics não são comprados no placar.
