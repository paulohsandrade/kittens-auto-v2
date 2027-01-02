# BACKLOG

## Opcional: quando usar `/next auto` (plano de 2027-01-02)

**Resumo:** quase tudo é uma fila, porque cada ticket usa o anterior. Só há um par seguro em paralelo: **06 + 07**. No resto, `/next`.

| Onda | Tickets | O dono digita |
|---|---|---|
| 1 | 05 | `/next` |
| 2 | **06 + 07 juntos** | `/next auto`; quando a tabela aparecer: `Tickets 06 e 07 em paralelo, pelas travas do topo do BACKLOG` |
| 3 | 08, 09, 10, 11, 12 | `/next`, um por chat |
| 4 | 13 (medição; 14 e 15 só se falhar) | `/next` |
| 5 | 16, 17, 18 (19 só se falhar), 20 | `/next` |
| 6 | `planner` relê 21 a 26 | `Chame o planner para reler os tickets 21 a 26` |
| 7 | 21 a 26 | `/next`; o dono escolhe no 23 e participa do 26 |

Entre um chat e outro: `/finish` e `/clear`.

**Por que não mais paralelo:** do 10 em diante quase todo ticket de código mexe no `kittens-auto.js` ou no cérebro, e as medições leem esses arquivos. Editar durante uma medição estraga o resultado.

**Onde ganhar tempo:** deixar as medições longas (13, 18, 20, 22, 23, 24) na fila do runner quando o PC ficar livre, por exemplo à noite. Pular 14, 15 e 19 se a medição passar (`[-]`).

### Travas da onda 2 (para o assistente)
1. Só começar com o 05 fechado: testes, `generic.py` e revisão do `planner`.
2. Worker A (06): `world.js`, `data.js` e `test.js`. Worker B (07): só `survival.js`.
3. `test.js` é dos dois: B só acrescenta o teste `food` depois do commit de A.
4. Mesma pasta, sem worktree (o runner só testa a pasta principal). Commits um de cada vez, só com os arquivos do ticket (`git commit -- arquivos`). Proibido `git add -A`, `stash`, `reset` e trocar de branch.
5. Runner: 1 job por vez. `generic.py` só com os dois prontos, pois ele lê a pasta inteira.
6. Uma revisão do `planner` por ticket. Um reprovado não segura o outro, mas o 08 exige o 06 e o 09 exige os dois.
7. Workers não editam docs; o chat principal marca os `[x]`, sem renumerar tickets.

**Lembrete:** ao fechar o 05, avisar o dono de que o próximo passo pode ser `/next auto` e anotar isso no "Next step" do HANDOVER.

**Decisão do dono (2027-01-02):** aceita a exceção. Na onda 2, os tickets 06 e 07 vão juntos no mesmo chat, com um PR para os dois. Nos demais vale um ticket por chat.

Plano: `docs/PROPOSTA_V4.md`. Um ticket = uma sessão, na ordem. Cada um tem seu arquivo em `docs/tickets/`, com passos, testes, aceite e o que fazer se falhar.
Regras comuns e critério de revisão: `docs/tickets/README.md`. Formatos de código: `docs/tickets/CONTRATOS.md`.
Nunca abrir subetapas: se não couber, entregar a versão mínima escrita no ticket.

`[ ]` a fazer; `[x]` feito; `[-]` condicional que não foi preciso.

## MVP: Runs 1 -> 2 -> 3 e saves do meio do jogo

- [x] **01. Documentos do pivô** (2027-01-02)

Preparar
- [x] **02. Jornada aceita script, contrato e acusa travamento** (2027-01-02)
- [x] **03. Teste automático de generalização** (2027-01-02, `1072783`) (`tickets/03-teste-generalizacao.md`)
- [x] **04. Medir a régua e guardar saves** (`tickets/04-medir-regua.md`). Feito 2027-01-02 com o plano da campanha: Run 1 400/393/394; Run 2 1061/786/787 (TT 3); Run 3 517/465/474 (TT 3); g00 trava em 84 gatinhos; 0 mortes. Régua com `--stall 0`: limite 150 e 200 cortam sementes que chegariam à meta (t04_plan150, t04_plan200). 12 saves + `g00_y100` em `tools/brain/saves/`.

Conta, só leitura
- [x] **05. Ler o jogo de forma uniforme** (`tickets/05-ler-o-mundo.md`): concluído 2027-01-02 (`59f1290`)
- [x] **06. Prever o efeito de uma compra** (2027-01-02, `13f5c16`) (`tickets/06-e-se.md`)
- [x] **07. Sobrevivência** (2027-01-02, `3474529`) (`tickets/07-sobrevivencia.md`)
  Nota: `brain.py world` às vezes passa do limite de 3 ms (0 a 2 de 14 saves, até 3,1–3,3 ms). Só tempo, não é erro de conta; limite em `tools/brain/test.js:212`.
- [ ] **08. Tempo até um objetivo** (`tickets/08-tempo-ate-objetivo.md`)
  - Plano do `reach`: `docs/plans/08-reach-tetos-e-crescimento.md`
  - Nota: desenho pronto em `docs/plans/08-reach-redesenho.md`, falta implementar (protótipo `docs/plans/08-reach-proto.js`).
- [ ] **09. A decisão, ainda sem comprar** (`tickets/09-decisao.md`)

Agir
- [ ] **10. Ligar no script: compras e ofícios** (`tickets/10-ligar-no-script.md`)
- [ ] **11. Caça, trocas e exploradores** (`tickets/11-caca-e-trocas.md`)
- [ ] **12. Empregos e fábricas** (`tickets/12-empregos-e-conversores.md`)
- [ ] **13. Medição 1: Run 1 (ponto de parada)** (`tickets/13-medicao-run-1.md`)
- [ ] **14. Correção da conta**, só se o 13 não passar (`tickets/14-correcao-1.md`)
- [ ] **15. Busca curta**, só se o 14 não passar (`tickets/15-busca-curta.md`)

Fechar a run
- [ ] **16. Fé, Worship e a hora de resetar** (`tickets/16-fe-e-fechamento.md`)
- [ ] **17. Momento dos perks** (`tickets/17-momento-dos-perks.md`)
- [ ] **18. Medição 2: Runs 1 a 3** (`tickets/18-medicao-runs-2-e-3.md`)
- [ ] **19. Correção das Runs 2 e 3**, só se o 18 não passar (`tickets/19-correcao-2.md`)
- [ ] **20. Prova final do MVP** (`tickets/20-prova-final-mvp.md`)

## Depois do MVP
- [ ] **21. Alcance até 320 gatinhos** (`tickets/21-run-4-itens-que-faltam.md`)
- [ ] **22. Run 4 e a queima** (`tickets/22-run-4-e-queima.md`)
- [ ] **23. Run 5: 2 runs de ~445 ou 3 de ~320** (`tickets/23-escolher-reta-final.md`)
- [ ] **24. A Quest inteira no simulador** (`tickets/24-quest-inteira.md`)
- [ ] **25. Painel e versão para o jogo real** (`tickets/25-painel-e-versao.md`)
- [ ] **26. Primeiro uso no jogo real** (`tickets/26-jogo-real.md`)

Os tickets 21 a 26 dependem do que o MVP mostrar: o `planner` os relê uma vez, logo após o 20, e ajusta antes de começar.
Aposentar o código da lista (`PLAN`, planner antigo, `docs/plans/`, `docs/prototipo-plano-rapido/`): escrever o ticket só depois do aceite no 26.

## Ideias (não fazer sem virar ticket)
- (vazio)

## Open questions for the user
- Decidido (2027-01-02, dono): sacrificar unicórnios por lágrimas fica fora do MVP. Rever ao reler os tickets 21 a 26.
