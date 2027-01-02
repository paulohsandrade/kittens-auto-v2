# PROPOSTA V4: cérebro generalizável

Aprovada pelo dono em 2027-01-02. É o plano atual; os passos estão em `docs/BACKLOG.md`.
Não confundir com `docs/archive/ARCHITECTURE_V4.md`, que é de um desenho mais antigo. A era da lista (`g2.plan`, Proposta V3, tickets 01-34) está em `docs/archive/era-lista/`, só para consulta.

## Resumo
- Sai a lista de compras pré-calculada com reservas rígidas. Entra um cérebro que lê o estado atual e um contrato de objetivo e devolve a próxima ação.
- Motivo: no save `g00_y100`, `titaniumBarns` esperava titânio, segurava o andaime e impedia o navio que traria o titânio.
- MVP: Runs 1 -> 2 -> 3 encadeadas e saves abertos no meio do jogo, com o mesmo código e 0 mortes.
- Regra de ouro: o cérebro não conhece números de run nem nomes de itens. Um teste automático e uma revisão garantem isso.

## 1. Objetivo: a primeira Quest

Paragon ganho no reset = gatinhos - 70.

| Run | Mínimo de gatinhos | Perks a comprar | Paragon gasto | Observação |
|---|---|---|---|---|
| 1 | 130 | nenhum | 0 | rende 60 |
| 2 | 170 | Diplomacy, Enlightenment (`engeneering`), Golden Ratio | 5 + 5 + 50 | rende 100 |
| 3 | 220 | Divine Proportion | 100 | rende 150 |
| 4 | 320 | Chronomancy, Astromancy | 25 + 50 | rende 250; queima os 75 restantes antes do reset |
| 5 | 320 a 445 | Vitruvian Feline | 250 | primeira das 2 ou 3 runs que juntam 750 |
| 6 e 7 | 2 x ~445 ou 3 x ~320, contando a 5 | nenhum | 0 | ticket 23 mede qual é mais rápido |
| seguinte | - | Renaissance | 750 | fim da Quest |

Em todas as runs: 0 mortes, chegar ao mínimo de gatinhos e maximizar o Worship, que vira TT no fim. Worship/TT é prioridade, com limite: até 10% de tempo a mais por TT.

## 2. Duas camadas

**Campanha** (fora do cérebro): sabe qual é a run e monta o contrato. É só uma tabela de dados.

**Cérebro**: recebe estado + contrato e devolve ação, motivo e tempo estimado.

| Campo do contrato | Significado |
|---|---|
| `minKittens` | mínimo de gatinhos para poder resetar |
| `targetPerks` | perks que precisam estar comprados antes do reset |
| `burnBeforeReset` | queimar o Paragon restante antes do reset |
| `ttTradeoff` | tempo a mais aceito por TT (0,10) |

O cérebro funciona igual do zero ou em um save aberto no meio: nenhuma decisão depende de memória de passos anteriores, exceto a histerese (seção 3.5).

## 3. Como decide

1. **Sobrevivência.** Saldo líquido de catnip no pior inverno. Se houver déficit, comida vence. Energia negativa também é vetada. Vale antes de qualquer conta econômica.
2. **Cadeia de dependências.** Do objetivo até a matéria-prima: teto de estoque baixo -> o que aumenta o teto; recurso sem fonte -> o que abre a fonte; item fechado -> o que o desbloqueia. Calcula a partir do que é possível hoje para a frente, para que um círculo (A precisa de B, que precisa de A) não trave a conta.
3. **Folga.** O tempo de um objetivo é o do recurso mais lento. Só esse recurso fica reservado; dos outros, o que sobra até lá está livre. As receitas são abertas até a matéria-prima e somadas juntas, sem contar a mesma madeira duas vezes.
4. **Custo-benefício em anos.** Nota = anos que a ação economiza no objetivo menos anos que ela atrasa ao gastar o gargalo. Vale para prédios, tecnologias, trocas, caça, Praise e perks. Worship/TT entra convertido por `ttTradeoff`.
5. **Histerese.** Só troca de alvo ou de empregos se o ganho passar de ~10%. Trocas e caça usam a média esperada; uma sequência de azar não muda a decisão.

**Perks.** Com desconto de preço: comprar quando o tempo até o objetivo comprando agora for menor que comprando depois, já contando a produção perdida com o Paragon gasto e o inverno seguinte. Sem desconto: a mesma conta; se não houver ganho, comprar logo antes do reset.

**Lotes.** Navios têm efeito não monotônico (`GAME_KNOWLEDGE.md`, B): avaliar o lote inteiro, não só a próxima unidade.

**Velocidade.** Conta analítica, sem simular ticks futuros. Se faltar visão (ponto de parada do ticket 13), busca curta só entre as 3 a 5 melhores ações.

**Sem sondas.** Como em todo o projeto: nada de alterar o jogo para medir. Os efeitos vêm das tabelas do próprio jogo, lidas em tempo real.

## 4. Generalização: regra e controle

Arquivos previstos (tickets 5 a 9; formatos em `docs/tickets/CONTRATOS.md`), embutidos no `kittens-auto.js`, como já se faz com o modelo:

| Arquivo | Conteúdo | Pode citar nomes? |
|---|---|---|
| `tools/brain/world.js` | leitura uniforme do jogo | não |
| `tools/brain/brain.js` | módulo de decisão | não |
| `tools/brain/survival.js` | comida, inverno e energia, e só isso | sim, o mínimo |
| `tools/brain/data.js` | tabelas de dados, sem lógica; só fatos do jogo que não dá para ler dele | sim |
| `tools/brain/campaign.js` | tabela de contratos por run | sim |

`data.js` não pode ter prioridade, peso, ordem ou limite por item: isso seria a lista de volta com outro nome.

**Controle 1, teste automático** (`tools/harness/generic.py`, criado no ticket 3 e chamado pelo `gate.py`). Reprova se `brain.js` ou `world.js` tiver:
- nome de prédio, pesquisa, upgrade, política, raça, perk, item religioso ou espacial. A lista é extraída do código do jogo, não escrita à mão;
- nome de recurso, ofício ou emprego (mesmo motivo: as travas antigas eram do tipo "se falta ouro");
- número de run, ou comparação de gatinhos, ano ou run com número escrito no código;
- e se `data.js` ou `campaign.js` tiverem lógica.

Comentários não contam. O teste precisa provar que funciona: reprovar um arquivo com violações plantadas e aprovar um limpo.

**Controle 2, revisão pelo `planner`** em todo ticket que mexe no cérebro: lê o `git diff` do módulo de decisão e lista **cada `if` novo** (também `?:`, `switch`, filtros e tabelas consultadas), dizendo por que é genérico. Um único não genérico reprova o ticket. Pega o que o teste não vê: nomes montados por partes, índices fixos, números que imitam um item.

## 5. Travas antigas

O cérebro novo entra por uma chave, desligada por padrão, e não passa pelo `follow()`. O código antigo fica intacto até o aceite no jogo real (ticket 26), porque é a régua.

| Continua | Não entra no cérebro novo |
|---|---|
| comida e moradia segura | ouro guardado (`held`, `near`, `TIERS`) e reserva de ouro para trocas |
| energia | mínimo de 500 de madeira |
| teto de estoque | limites fixos de caça e de trocas |
| backup antes de ação irreversível | janela de 25 itens, `STUCK` e `fallback()` |
| proteções do script (outro script, desafio, jogo alterado) | `late()` em 130 e tabelas de perks e queima por run |

Auto-reset desligado por padrão no jogo real (chave no painel), ligado nas simulações. Teste no jogo real só depois de a Quest inteira fechar no motor Node.

## 6. Como se mede

Régua: script 3.18.4 **sem** o conserto do ticket 14 antigo. Como ela trava em alguns casos, há também números fixos:

| Medida | Número a bater | Origem |
|---|---|---|
| Run 1 do zero | até 416 anos | T(130) = 378,5 (24 sementes) + 10% |
| Save `g00_y100` até 130 | até o ano 564 | 1 semente, com o conserto em cópia |
| Run 2 até 170 | até 787 anos | mediana de 3 sementes, passo 13 |
| TT ao fim da Run 2 | 3 ou mais | passo 13, 3 sementes |
| Run 3 até 220 | a medir no ticket 4 | - |
| Mortes | 0 | regra do projeto |

Travamento: 150 anos sem aumentar o máximo de gatinhos antes de cumprir o contrato. O valor é inicial; o ticket 4 confere com a régua.

Resultado medido no ticket 4 (2027-01-02, script 3.18.4 com o plano da campanha `docs/plans/camp`, `jornada.py --stall 0`, anos por partida):

| Partida (meta) | Sementes 1 / 2 / 3 | Anos | Gatinhos | TT | Mortes | Status |
|---|---|---|---|---|---|---|
| Run 1 (130) | 1 / 2 / 3 | 400 / 393 / 394 | 130 | 0 | 0 | ok |
| Run 2 (170) | 1 / 2 / 3 | 1061 / 786 / 787 | 170 | 3 | 0 | ok |
| Run 3 (220) | 1 / 2 / 3 | 517 / 465 / 474 | 220 | 3 | 0 | ok |
| Save `g00_y100` (130) | 1 | 1300 (teto, sem o plano) | 84 | 0 | 0 | travou |

Travamento: com `--stall 150` as 3 sementes da Run 2 são cortadas (anos 745 / 534 / 541) antes de chegar à meta; com `--stall 200` ainda são cortadas as sementes 1 e 2 (795 / 584); só a semente 3 chega (787). O limite de 150 não serve à régua; ver o ticket 4.
Sem o plano da campanha (só o PLAN do arquivo), a Run 2 não chega à meta em 1500 anos (135 gatinhos nas 3 sementes).

## 7. Riscos
- **Visão curta:** a nota não enxerga um ganho distante. Resposta: cadeia inteira na conta; depois, busca curta.
- **Perder do zero:** a lista foi muito ajustada para a Run 1. Aceita-se até 10%.
- **Previsão errada:** a produção estimada não bate com a real. O ticket 6 mede isso antes de qualquer compra.
- **Lua:** fora do MVP, a não ser que a cadeia de dependências a peça.

## 8. A medir depois do MVP (ticket 23)
- **Queimar na Run 4.** Decisão do dono: queimar. Medir também guardar os 75: faltariam 675, ou 2 runs de ~408, contra ~24% a mais de produção no começo da Run 5.
