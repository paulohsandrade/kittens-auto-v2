# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2027-01-02

## Next step (read ONLY this section when /next runs)
Goal: ticket 03, um teste que reprova sozinho regra feita para um item ou uma run.
Route: sonnet + `quick`; revisão final pelo `planner`.
Read first: `docs/tickets/README.md` (regras comuns) e `docs/tickets/03-teste-generalizacao.md` (o ticket inteiro).
Do: os passos do ticket, na ordem (`tools/brain/generic.js`, fixtures `bad.js`/`good.js`, `tools/harness/generic.py`, check no `gate.py`), e os testes dele pelo runner.
Done when: `generic.py --selftest` PASS (7 violações em `bad.js`, 0 em `good.js`) e `gate.py` PASS com a linha `generic`.
Do NOT: mudar `kittens-auto.js`; abrir subetapas; usar o `docs/archive/era-lista/` como premissa.
Ask me before: adicionar dependências; mudar `baselines.json`.

## After that
Ticket 04: medir a régua e guardar saves (`docs/tickets/04-medir-regua.md`).

## Now
- Pivô aprovado em 2027-01-02: cérebro generalizável no lugar da lista. Tickets 01 (documentos) e 02 (`jornada.py` com `--script`, `--contracts`, `--stall`, `--save-years`) feitos. Plano em 26 tickets, um arquivo e uma sessão cada.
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
- Nenhuma.
