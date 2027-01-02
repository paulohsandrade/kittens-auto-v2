# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2027-01-02

## Next step (read ONLY this section when /next runs)
Goal: terminar o ticket 05 (passo 4 e testes novos); a base está em `51c2521`.
Route: sonnet+quick, revisão do `planner` no fim.
Read first: `docs/tickets/05-ler-o-mundo.md`; seção 'Mundo' de `docs/tickets/CONTRATOS.md`.
Do: 1) implementar o passo 4 em `tools/brain/` (world.js, data.js, test.js); 2) pelo runner: `python tools/harness/brain.py world` e `python tools/harness/generic.py`; 3) revisão do `planner`.
Done when: todos os critérios do ticket 05 marcados, testes PASS.
Do NOT: chamar `village.getResProduction()`; pôr nome de item em `world.js`; mudar `kittens-auto.js`, `baselines.json` ou saves.
Ask me before: adiar ou cortar qualquer item do ticket.

## After that
Tickets 06 (`docs/tickets/06-e-se.md`) e 07 juntos em `/next auto` (onda 2 do plano no topo de `docs/BACKLOG.md`); depois 08 e os demais, um por chat.

## Now
- Pivô: cérebro generalizável, 26 tickets, um por sessão. Feitos: 01 a 04; 05 com a base pronta, passo 4 aberto.
- Ticket 03: `generic.py` barra nomes de itens e números de run no cérebro (check `generic` no `gate.py`).
- Plano de `/next auto` no BACKLOG: só 06+07 em paralelo.
- Ticket 04: régua = script 3.18.4 com plano da campanha, `--stall 0`: medianas Run 1 394, Run 2 787, Run 3 474 anos; TT 3 nas Runs 2 e 3; 0 mortes.
- Chaves do painel desligadas: `Reset`, `Moon`, `Metaphysics`, `Burn your paragon`. Save do dono (>130): `Reset` ligado reseta em 60 s.

## Gotchas
- Não apagar (fora do git): `tools/harness/fastcheck.py`, `t04/`, `t09a/`, `t13*/`, `.claude/worktrees/`. Saídas geradas, não commitar: `t04_check/`, `t04_regua/`, `t04_regua0/`, `t04_plan*/`.
- Régua: `jornada.py --plans docs/plans/camp --stall 0`; job `t04_regua`.
- Em teste: Adore/Transcend do script só valem com `tap: 1`; `reset` com `autoReset: 1`; `metaphysics` com `perks: 1`. Corerun reseta só com `--script-reset` + `--reset-out`.
- Perks e queima por run fixos no script antigo (`PERKS`, `BURN_RUN`), não na `jornada.py`.
- `so_quick.py`: o chat principal não lê nem roda runner; use `quick`. Runner só aceita `python tools/harness/<script>.py`.
- `jornada.py` acusa `travou` por padrão (150 anos sem recorde); `--stall 0` desliga.
- `phototest.py` recria `docs/PHOTO_REPORT.md` se rodar.
- Presente de dezembro (15-31/12) desligado nos testes; `KA_ELDERMASS=1` liga no corerun.

## Open questions
- BACKLOG (linha ~49) aposenta `docs/plans/` no ticket 26; o CLAUDE.md diz que a pasta fica. Decidir antes do ticket 26.