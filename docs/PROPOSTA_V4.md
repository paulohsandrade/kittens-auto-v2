# PROPOSTA V4: cérebro generalizável

Aprovada pelo dono em 2027-01-02. Plano atual; passos em `docs/BACKLOG.md`. Não confundir com `docs/archive/ARCHITECTURE_V4.md` (desenho antigo). Era da lista (`g2.plan`, Proposta V3, tickets 01-34): `docs/archive/era-lista/`, só consulta.

## Resumo
- Sai a lista pré-calculada com reservas rígidas. Entra um cérebro que lê o estado atual e um contrato de objetivo e devolve a próxima ação.
- Motivo: no save `g00_y100`, `titaniumBarns` esperava titânio, segurava o andaime e impedia o navio que traria o titânio.
- MVP: Runs 1 -> 2 -> 3 encadeadas e saves no meio do jogo, mesmo código, 0 mortes.
- Regra de ouro: o cérebro não conhece números de run nem nomes de itens. Teste automático e revisão garantem isso.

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

**Campanha** (fora do cérebro): monta o contrato por run; tabela de dados.

**Cérebro**: recebe estado + contrato; devolve ação, motivo e tempo estimado.

| Campo do contrato | Significado |
|---|---|
| `minKittens` | mínimo de gatinhos para resetar |
| `targetPerks` | perks comprados antes do reset |
| `burnBeforeReset` | queimar o Paragon restante antes do reset |
| `ttTradeoff` | tempo a mais aceito por TT (0,10) |

Funciona igual do zero ou em save aberto: nenhuma decisão depende de passos anteriores, exceto a histerese (seção 3.5).

## 3. Como decide

1. **Sobrevivência.** Saldo líquido de catnip no pior inverno; déficit de comida vence. Energia negativa também é vetada. Vem antes da conta econômica.
2. **Cadeia de dependências.** Do objetivo até a matéria-prima: teto baixo -> o que aumenta o teto; recurso sem fonte -> o que abre a fonte; item fechado -> o que o desbloqueia. Conta a partir do possível hoje, para que um círculo (A precisa de B, B de A) não trave.
3. **Folga.** Tempo do objetivo = o do recurso mais lento. Só esse fica reservado; dos outros, o que sobra é livre. Receitas abertas até a matéria-prima e somadas, sem contar a mesma madeira duas vezes.
4. **Custo-benefício em anos.** Nota = anos que a ação economiza no objetivo menos anos que atrasa ao gastar o gargalo. Vale para prédios, tecnologias, trocas, caça, Praise e perks. Worship/TT entra convertido por `ttTradeoff`.
5. **Histerese.** Só troca de alvo ou de empregos se o ganho passar de ~10%. Trocas e caça usam a média esperada; azar sequencial não muda a decisão.

**Perks.** Com desconto: comprar quando o tempo até o objetivo comprando agora for menor que comprando depois, contando a produção perdida com o Paragon gasto e o inverno seguinte. Sem desconto: a mesma conta; sem ganho, comprar logo antes do reset.

**Lotes.** Navios têm efeito não monotônico (`GAME_KNOWLEDGE.md`, B): avaliar o lote inteiro.

**Velocidade.** Conta analítica, sem simular ticks futuros. Se faltar visão (ponto de parada do ticket 13), busca curta só entre as 3 a 5 melhores ações.

**Sem sondas.** Nada de alterar o jogo para medir; efeitos vêm das tabelas do jogo, lidas em tempo real.

## 4. Generalização: regra e controle

Arquivos previstos (tickets 5 a 9; formatos em `docs/tickets/CONTRATOS.md`), embutidos no `kittens-auto.js`, como o modelo:

| Arquivo | Conteúdo | Pode citar nomes? |
|---|---|---|
| `tools/brain/world.js` | leitura uniforme do jogo | não |
| `tools/brain/brain.js` | módulo de decisão | não |
| `tools/brain/survival.js` | comida, inverno e energia | sim, o mínimo |
| `tools/brain/data.js` | tabelas de dados sem lógica; fatos do jogo que não dá para ler | sim |
| `tools/brain/campaign.js` | tabela de contratos por run | sim |

`data.js` não pode ter prioridade, peso, ordem ou limite por item: seria a lista de volta com outro nome.

**Controle 1, teste automático** (`tools/harness/generic.py`, ticket 3, chamado pelo `gate.py`). Reprova se `brain.js` ou `world.js` tiver:
- nome de prédio, pesquisa, upgrade, política, raça, perk, item religioso ou espacial (lista extraída do código do jogo);
- nome de recurso, ofício ou emprego (as travas antigas eram do tipo "se falta ouro");
- número de run, ou comparação de gatinhos, ano ou run com número escrito no código;
- lógica em `data.js` ou `campaign.js`.

Comentários não contam. O teste precisa provar que funciona: reprova arquivo com violações plantadas e aprova um limpo.

**Controle 2, revisão pelo `planner`** em todo ticket que mexe no cérebro: lê o `git diff` do módulo de decisão e lista **cada `if` novo** (também `?:`, `switch`, filtros e tabelas consultadas), dizendo por que é genérico. Um não genérico reprova. Pega nomes montados por partes, índices fixos e números que imitam item.

## 5. Travas antigas

O cérebro novo entra por chave desligada por padrão e não passa pelo `follow()`. O código antigo fica intacto até o aceite no jogo real (ticket 26), porque é a régua.

| Continua | Não entra no cérebro novo |
|---|---|
| comida e moradia segura | ouro guardado (`held`, `near`, `TIERS`) e reserva de ouro para trocas |
| energia | mínimo de 500 de madeira |
| teto de estoque | limites fixos de caça e de trocas |
| backup antes de ação irreversível | janela de 25 itens, `STUCK` e `fallback()` |
| proteções do script (outro script, desafio, jogo alterado) | `late()` em 130 e tabelas de perks e queima por run |

Auto-reset desligado por padrão no jogo real (chave no painel), ligado nas simulações. Teste no jogo real só depois de a Quest inteira fechar no motor Node.

## 6. Como se mede

Régua: script 3.18.4 **sem** o conserto do ticket 14 antigo. Ela trava em alguns casos, então há números fixos:

| Medida | Número a bater | Origem |
|---|---|---|
| Run 1 do zero | até 416 anos | T(130) = 378,5 (24 sementes) + 10% |
| Save `g00_y100` até 130 | até o ano 564 | 1 semente, com o conserto em cópia |
| Run 2 até 170 | até 787 anos | mediana de 3 sementes, passo 13 |
| TT ao fim da Run 2 | 3 ou mais | passo 13, 3 sementes |
| Run 3 até 220 | a medir no ticket 4 | - |
| Mortes | 0 | regra do projeto |

Travamento: 150 anos sem aumentar o máximo de gatinhos antes de cumprir o contrato (valor inicial).

**Decisão técnica (agente principal, 2027-01-02): a régua roda com `--stall 0`, sem limite de travamento.** 150 e 200 cortam sementes boas da Run 2 (ticket 4).

Resultado no ticket 4 (2027-01-02, script 3.18.4, plano `docs/plans/camp`, `--stall 0`, anos por partida):

| Partida (meta) | Sementes 1 / 2 / 3 | Anos | Gatinhos | TT | Mortes | Status |
|---|---|---|---|---|---|---|
| Run 1 (130) | 1 / 2 / 3 | 400 / 393 / 394 | 130 | 0 | 0 | ok |
| Run 2 (170) | 1 / 2 / 3 | 1061 / 786 / 787 | 170 | 3 | 0 | ok |
| Run 3 (220) | 1 / 2 / 3 | 517 / 465 / 474 | 220 | 3 | 0 | ok |
| Save `g00_y100` (130) | 1 | 1300 (teto, sem o plano) | 84 | 0 | 0 | travou |

Com `--stall 150` as sementes da Run 2 são cortadas (745 / 534 / 541); com `--stall 200`, as sementes 1 e 2 (795 / 584); só a 3 chega (787).
Sem o plano da campanha, a Run 2 não chega à meta em 1500 anos (135 gatinhos, 3 sementes).

## 7. Riscos
Visão curta, perder do zero, previsão errada e lua: texto completo na seção 7 de `docs/archive/PROPOSTA_V4-2027-01.md`.

## 8. A medir depois do MVP (ticket 23)
- **Queimar na Run 4.** Decisão do dono: queimar. Medir também guardar os 75: faltariam 675, ou 2 runs de ~408, contra ~24% a mais de produção no começo da Run 5.
