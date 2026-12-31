# Relatório da noite (30→31/12/2026)

Resumo de 12 linhas. Registro detalhado: `docs/archive/NIGHT_LOG-2026-12-31.md`.

1. Planos de compra por partida cortam os anos quase pela metade **no modelo** (12622 → 6340 até Renaissance).
2. **A conferência no jogo real falhou**, então os números de campanha ainda não são confiáveis.
3. Causa achada na partida 3: as trocas gastam o ouro reservado para compras. Conserto proposto, **não aplicado**.
4. Partida 2 no jogo real: 775,6 anos contra 636 do modelo (+22%), sem causa ainda.
5. Regra "TT ≥ resets": **não cumprida** em nenhum teste.
6. Partida 4 não chegou a 320 gatinhos (parou em 260, duas buscas).
7. 0 mortes. `kittens-auto.js` não mudou. Commits na `dev`, sem push nem PR.

## Orientações do dono
Dono dormindo 8 h+: orquestrar agentes nos passos do backlog, em ordem, em paralelo quando der; decisões vão ao planner; continuar até limite, 8 h ou o dono pedir para parar. Ao final: passos concluídos, achados de cada um, perguntas ao planner, recomendações e status.

## Passos e achados
| passo | situação | achado |
|---|---|---|
| 10c.B (`--from-start`) | feito, não adotado | com ele não chega a 170 (para em 166); a semente muda muito (636 vs 849 anos) |
| 10c.C (planos por partida) | parcial | partida 2: 170 em 636 anos; partida 3: 220 em 398,8; partida 4: 260 de 320 |
| 11 (preço dos recursos) | aberto, não passou | 0/12 e 1/12 (precisa 9/12); a própria referência só concorda em 6, 3 e 5 de 12, então o teste não é justo |
| 12 (empregos por preço) | parado, sem ganho | 5%: igual; 20% e 50%: piores, com partidas falhando |
| 10c.D (ordem fixa vs planos) | medido (modelo) | 12622 anos/19 partidas vs 6340/10 |
| 10d (teto de TT) | tabela pronta | ver abaixo; o teto é escolha sua |
| 10c.E (jogo real) | falhou | ver abaixo |
| 10c.F (ordens no script) | não feito | depende das suas respostas e do conserto |

### Campanha até Renaissance (só modelo; planos das partidas 2 e 3; metas 130/170/220)
| caso | anos | partidas | TT |
|---|---|---|---|
| ordem fixa | 12622 | 19 | 9 |
| planos, Lua desde a partida 2 (atual) | 6340 | 10 | 8 |
| planos, Lua desde a partida 3 | 5981 | 10 | 8 |
| teto de TT 0 / 4 / 6 | 4473 / 5167 / 5222 | 11 | 4 / 6 / 6 |
| teto de TT 8 / 10 | 5575 / 6340 | 10 | 8 / 8 |

- Com o plano da partida 4 (260), a campanha trava: partida 5 em 231/260 (Lua desde a 2) e partida 4 em 246/260 (desde a 3).
- Sem contar o último reset (o que compra Renaissance), o melhor é 6676 anos (`--moon-from 3 --tt-cap 9 --extra 865`), frágil: com 820 cai para TT 8.
- A espera da Lua pesa: na partida 2 a meta sai aos 636 anos, mas a partida só termina aos 1389,5.

### Jogo real (10c.E)
- 1ª rodada tinha erro no teste (versão do jogo não informada, travava políticas e missões de troca). Corrigido (8cf0651).
- Partida 2: chega a 170 em 775,6 anos (modelo 636).
- Partida 3 (meta 200): 196/200 aos 475 anos. Num experimento que segura o ouro: 200 em 421,3 (modelo 365,4).
- Causa (partida 3): `kittens-auto.js:3391` (zebras) e `:3234` (outras trocas) usam todo o ouro; solarRevolution sai no ano 339 (modelo: 45).
- Segurar todo o ouro piora a partida 2 (164/170). O conserto precisa segurar só o ouro dos itens à frente.
- A partida 3 acima de 200 não dá para comparar: o teste não compra perks no meio da partida.

### Conserto do ouro (aprovado pelo dono, testado e rejeitado)
| partida | antes | regra combinada | variante "só ouro" | modelo |
|---|---|---|---|---|
| 2 | 170/170 em 775,6 | 166/170 em 826,9 | 163/170 em 826,9 | 636,0 |
| 3 (meta 200) | 196/200 em 475 | 200/200 em 432,1 | não medida | 365,4 |

Gate passou, 0 mortes. Ajuda a partida 3 e piora a 2, então não foi aplicado. Próximo: entender por que a partida 2 depende de gastar o ouro nas trocas.

## Perguntas ao planner e o que ele recomendou
1. O que é "recurso mais caro" no item 11? → anos ganhos com +10% de produção; manter 9/12; um conserto só.
2. Metas 130/170/220/320 são mínimas? → sim; tamanhos maiores só no 10d; teto de TT é do dono.
3. Ordem dos passos? → 10c.B, item 11, partidas 3 e 4, 10c.D, 10d, 10c.E, 10c.F; sem PR para a `main`.
4. Item 11 falhou de novo? → deixar aberto; item 12 parado; propor teste estável depois.
5. Testar sem a espera da Lua? → só no modelo; sua regra continua como principal.
6. Qual leitura de TT? → "não cumprida"; a outra contagem você escolhe. Rodar 10c.E mesmo com "TT<"; não fazer 10c.F.
7. O que fazer com o tempo restante? → achar a causa da falha no jogo real; não otimizar mais em cima do modelo.

**Recomendação final do planner:** consertar a diferença entre script e modelo antes de qualquer nova otimização.

## Perguntas para você
1. A última partida (que termina comprando Renaissance) conta como reset?
2. A partida 2 pode pular a Lua e comprar as perks depois? (-359 anos no modelo)
3. Que teto de TT usar, olhando a tabela?
4. Item 11: trocar o teste por um estável, ou abandonar os preços de recursos?
5. Posso aplicar o conserto do ouro nas trocas e medir as partidas 2 e 3?

## Status do projeto
- Branch `dev`, commits locais (sem push). Ferramentas novas: `planrun.py`, `runplan.py --from-start`, `campaign.py --plans/--until-perk/--tt-cap/--moon-from`, preços (desligado).
- Próximo passo sugerido: conserto do ouro nas trocas → repetir 10c.E → diagnosticar a diferença da partida 2.
- Pastas `.claude/worktrees/` dos agentes ficaram no disco (não vão para o git); posso limpar se quiser.
