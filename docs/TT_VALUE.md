# Quanto custa a regra do TT (item 9, 2026-12-30)

Simulação só no modelo (`tools/harness/ttvalue.py`, job `ttvalue3`). Rodada com o modelo do item 8b ainda sem commit.

**Ponto de parada: 1.000 de paragon, não os 1.375.** Perto de 1.100 o modelo trava (gatinhos param em ~63) e nenhuma estratégia chega a 1.375. Precisa de conserto. Nada foi gasto em perks.

## Anos totais de jogo até 1.000 de paragon

| Regra | Reset com 130 | 140 | 148 |
|---|---|---|---|
| Sem regra do TT | **6.269** | 6.724 | 6.956 |
| TT até 5 | 7.596 (+1.327) | 8.459 | 8.437 |
| TT até 6 | 7.375 (+1.106, 18%) | 8.381 | 8.809 |
| TT até 7 | 8.114 (+1.845, 29%) | não fecha | 8.353 |
| TT ≥ resets (regra atual) | não fecha (8ª partida) | não fecha (9ª) | não fecha (9ª) |

## Anos que faltam (reset com 130)

| Partidas feitas | 0 | 3 | 6 | 9 | 12 | 15 |
|---|---|---|---|---|---|---|
| Paragon sem regra | 0 | 180 | 360 | 540 | 720 | 900 |
| Faltam, sem regra | 6.269 | 5.278 | 4.292 | 3.183 | 2.025 | 983 |
| Faltam, TT até 6 | 7.375 | 5.364 | 4.071 | 2.981 | 1.913 | 768 |

## Quanto valem

- **+10 paragon:** cerca de **60 a 90 anos** no total da campanha (pode chegar a 170). Na partida seguinte, só ~10 anos.
- **+1 TT:** **não acelera a produção** de forma que o modelo meça. Só ajuda a cumprir a regra: nas primeiras partidas poupa 130 a 300 anos de espera. Na campanha inteira o resultado ficou entre ganho nenhum e até 160 anos pior.

Esses valores oscilam muito (±40 anos por partida, ±300 por campanha). Diferenças pequenas não significam nada.

## Resposta à pergunta 1

A regra atual (TT ≥ resets) é **inviável** nos tamanhos testados. "Menos resets com partidas maiores" não resolve: partidas de 140 ou 148 gatinhos saíram mais lentas sem a regra, e o plano atual para em ~160.

## Opções (decisão do dono)

- **A. Tirar a regra:** mais rápido (6.269 anos). Termina com TT 0.
- **B. TT até 6:** +1.106 anos. Guarda o TT para depois das Metaphysics, o que o modelo não mede.
- **C. TT até 5 ou 7:** custa mais que o teto 6, sem vantagem clara.
- **D. Manter TT ≥ resets:** não fecha a campanha.

**Recomendação:** A, se TT não tiver outro uso para você; senão, B.
