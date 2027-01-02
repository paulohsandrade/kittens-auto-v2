# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2027-01-02

## Next step (read ONLY this section when /next runs)
Goal: ticket 04, medir a régua (script 3.18.4, Runs 1 a 3) e guardar os saves do meio.
Route: sonnet + `quick` (só medição, sem mudar código do script).
Read first: `docs/tickets/README.md` (regras comuns) e `docs/tickets/04-medir-regua.md` (o ticket inteiro).
Do: os passos do ticket, na ordem (pasta `tools/brain/saves/start-g00/`, conferir que começa no ano 100, enfileirar `t04_regua` e `t04_g00`, escolher 12 saves, README e tabela na PROPOSTA_V4 seção 6).
Done when: tabela de anos/TT/mortes/situação por run e semente; 12 saves + `g00_y100` em `tools/brain/saves/` no git; limite de travamento (150) confirmado ou trocado.
Do NOT: mudar `kittens-auto.js`; investigar por que trava; insistir em run que travou.
Ask me before: mudar `baselines.json`.

## After that
Ticket 05: próximo do cérebro (ordem em `docs/BACKLOG.md`).

## Now
- Pivô de 2027-01-02: cérebro generalizável no lugar da lista. Tickets 01, 02 e 03 feitos. Plano em 26 tickets, um por sessão.
- Ticket 03: `tools/brain/generic.js` + `tools/harness/generic.py` barram nome de item e número de run/gatinhos; check `generic` no `gate.py` (PASS, 0 mortes). `switch` fica só com a revisão do `planner`.
- Script 3.18.4 congelado como régua: Run 2 (170) = 1061/786/787 anos, TT 3 nas 3 sementes, 0 mortes. Trava ou rasteja no save `g00_y100`.
- Chaves do painel desligadas: `Reset`, `Moon`, `Metaphysics`, `Burn your paragon`. Save do dono passou de 130: ligar `Reset` reseta em 60 s.

## Gotchas
- Rascunhos, não commitados, não apagar: `tools/harness/fastcheck.py`, pastas `t04/`, `t09a/`, `t13*/` na raiz.
- Em teste: Adore/Transcend do script só valem com `tap: 1`; `reset` com `autoReset: 1`; `metaphysics` com `perks: 1`. Corerun só reseta com `--script-reset` + `--reset-out`.
- Perks e queima por run estão fixos no script antigo (`PERKS`, `BURN_RUN`), não vêm da `jornada.py`.
- Trava `so_quick.py`: o chat principal não lê nem roda runner; use `quick`. Runner só aceita `python tools/harness/<script>.py`.
- `jornada.py` já acusa `travou` por padrão (150 anos sem recorde de gatinhos); `--stall 0` desliga.
- `phototest.py` recria `docs/PHOTO_REPORT.md` se rodar.
- Presente de dezembro (15-31/12) fica desligado nos testes; `KA_ELDERMASS=1` liga no corerun.

## Open questions
- BACKLOG (linha ~49) aposenta `docs/plans/` no ticket 26; o CLAUDE.md diz que a pasta fica. Decidir antes do ticket 26.
