# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2027-01-02

## Next step (read ONLY this section when /next runs)
Goal: ticket 02, a `jornada.py` aceita outro script, contrato por run e acusa travamento.
Route: sonnet + `quick`.
Read first: `docs/tickets/README.md` (regras comuns) e `docs/tickets/02-jornada-contrato.md` (o ticket inteiro).
Do: os passos da seção 4 do ticket, na ordem, e os testes da seção 5.
Done when: critérios da seção 6 do ticket marcados.
Do NOT: mudar `kittens-auto.js`; medir a régua (é o ticket 04); abrir subetapas (se não couber, versão mínima do ticket); usar o `docs/archive/era-lista/` como premissa.
Ask me before: adicionar dependências; mudar `baselines.json`.

## After that
Ticket 03: teste automático de generalização (`docs/tickets/03-teste-generalizacao.md`).

## Now
- Pivô aprovado em 2027-01-02: cérebro generalizável no lugar da lista. Ticket 01 (documentos) feito; nenhum código mudou. Plano em 26 tickets, um arquivo e uma sessão cada.
- Script 3.18.4 congelado como régua: Run 2 (170) = 1061/786/787 anos, TT 3 nas 3 sementes, 0 mortes. Trava ou rasteja no save `g00_y100`.
- Chaves do painel desligadas: `Reset`, `Moon`, `Metaphysics`, `Burn your paragon`. Save do dono passou de 130: ligar `Reset` reseta em 60 s.

## Gotchas
- Rascunhos, não commitados, não apagar: `tools/harness/fastcheck.py`, pastas `t04/`, `t09a/`, `t13*/` na raiz.
- Em teste: Adore/Transcend do script só valem com `tap: 1`; `reset` com `autoReset: 1`; `metaphysics` com `perks: 1`. Corerun só reseta com `--script-reset` + `--reset-out`.
- Perks e queima por run estão fixos no script antigo (`PERKS`, `BURN_RUN`), não vêm da `jornada.py`.
- Trava `so_quick.py`: o chat principal não lê nem roda runner; use `quick`. Runner só aceita `python tools/harness/<script>.py`.
- `phototest.py` recria `docs/PHOTO_REPORT.md` se rodar.
- Presente de dezembro (15-31/12) fica desligado nos testes; `KA_ELDERMASS=1` liga no corerun.

## Open questions
- Nenhuma.
