# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2027-01-02

## Next step (read ONLY this section when /next runs)
Goal: ticket 08, tempo até um objetivo (`docs/tickets/08-tempo-ate-objetivo.md`).
Route: sonnet + quick; revisão do `planner` no fim (o ticket mexe no cérebro).
Read first: `docs/tickets/08-tempo-ate-objetivo.md`; seção "Cérebro" de `docs/tickets/CONTRATOS.md`.
Do:
1. Implementar em `tools/brain/` na ordem do ticket: `timeTo`, teste `time`, `reach`, teste `reach`.
2. Pelo runner (delegar ao `quick`): `bash tools/runner/run.sh t08_time "python tools/harness/brain.py time"`; depois `bash tools/runner/run.sh t08_reach "python tools/harness/brain.py reach"`; depois `bash tools/runner/run.sh t08_generic "python tools/harness/generic.py"`. Esperar com `bash tools/runner/wait.sh t08_time t08_reach t08_generic --max 170 --lines 12`.
3. Revisão do `planner` no `git diff` do módulo: cada `if` novo tem que ser genérico.
Done when: critérios do ticket 08 marcados; `time`, `reach` e `generic.py` PASS; `planner` sem reprovação.
Do NOT: mutar o estado do jogo; nome de item no módulo genérico; mudar `kittens-auto.js`, `baselines.json` ou saves.
Ask me before: adiar ou cortar qualquer item do ticket.
Herdado do 06: um `ex` abre no W2 toda raça elegível; o jogo revela uma por viagem; contar uma viagem por raça.
Para 09/10: reler o estado após cada compra; limitar minFarmers (pode voltar k+1) e conferir se farmer está liberado.

## After that
Ticket 08 e depois 09 (usa 06 e 08) e 10, um por chat, com `/next`. Onda 2 (06 + 07) já feita. Planos longos: `docs/BACKLOG.md`.

## Now
- Pivô: cérebro generalizável, 26 tickets, um por sessão. Feitos: 01 a 07. 06 (`13f5c16`) e 07 (`3474529`) fechados.
- Checagens após 06 e 07: predict PASS; food PASS 14/14; `generic.py` PASS.
- Instável: teste de tempo do `world` (`brain.py`) às vezes passa de 3 ms; medido até 2,44. Aquece antes de medir; ver se volta a falhar no 08.
- Ticket 03: `generic.py` barra nomes de itens e números de run no cérebro (check `generic` no `gate.py`).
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
