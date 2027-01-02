# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2027-01-02

## Next step (read ONLY this section when /next runs)
Goal: ticket 05, `world.js` lê prédios, pesquisas, trocas e caças por tipo, sem nomes.
Route: sonnet + `quick`; revisão do `planner` no fim (mexe no cérebro).
Read first: `docs/tickets/README.md`, `05-ler-o-mundo.md`, `CONTRATOS.md` (seção "Mundo").
Do: 1. `data.js` com as 4 tabelas da seção 3 do ticket (coeficientes, sem função). 2. `world.js` com `read(game)` (seção 4.2). 3. `test.js` + `tools/harness/brain.py world`. 4. `quick` roda `brain.py world` e `generic.py` (python completo, ver CLAUDE.md). 5. Commit `feat: brain reads the game as uniform actions`. 6. Ao fechar, avisar o dono de que o próximo pode ser `/next auto` (06+07 juntos, plano no topo do BACKLOG) e anotar isso aqui.
Done when: 5 testes passam nos 13 saves de `tools/brain/saves/`; `generic.py` PASS; revisão do `planner` sem `if` não genérico.
Do NOT: chamar `village.getResProduction()` (recalcula e mexe no líder); pôr nome de item em `world.js`; mudar `kittens-auto.js`, `baselines.json` ou saves.
Ask me before: mudar `baselines.json`; ampliar o escopo.

## After that
Tickets 06 (`docs/tickets/06-e-se.md`) e 07 juntos em `/next auto` (onda 2 do plano no topo de `docs/BACKLOG.md`); depois 08 e os demais, um por chat.

## Now
- Pivô de 2027-01-02: cérebro generalizável, 26 tickets, um por sessão. Feitos: 01 a 04.
- Ticket 03: `generic.py` barra nomes de itens e números de run no cérebro (check `generic` no `gate.py`).
- Plano opcional de `/next auto` no topo do BACKLOG (2027-01-02): só 06+07 em paralelo; o resto é `/next`, um por chat.
- Ticket 04 (2027-01-02): régua = script 3.18.4 com plano da campanha, `--stall 0`: medianas Run 1 394, Run 2 787, Run 3 474 anos; TT 3 nas Runs 2 e 3; 0 mortes. Limite 150 e 200 cortavam sementes boas. Saves: 12 em `tools/brain/saves/` + `g00_y100`.
- `g00_y100` trava em 84 gatinhos até o ano 1300. Não é tarefa do ticket 05.
- Script 3.18.4 segue como régua, sem conserto.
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
