# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2027-01-02

## Next step (read ONLY this section when /next runs)
Goal: ticket 2, montar a régua, o contrato por run e o teste de generalização.
Route: sonnet + `quick`.
Read first: `docs/BACKLOG.md` (critério de revisão e ticket 2); `docs/PROPOSTA_V4.md` (seções 2, 4 e 6).
Do:
1) `jornada.py`: aceitar outro script inteiro e um contrato por run; acusar travamento (150 anos sem aumentar o máximo de gatinhos).
2) Criar `tools/harness/generic.py` e ligá-lo ao `gate.py`; nomes proibidos extraídos do código do jogo; provar com um arquivo de violações plantadas e um limpo.
3) `quick`, pelo runner, 1 job por vez: medir o 3.18.4 nas Runs 1-3 (3 sementes) e no save `g00_y100`; guardar saves do meio das três runs.
4) Preencher a tabela da seção 6 da proposta.
Done when: régua preenchida (ou "não termina") e `generic.py` reprova o arquivo ruim e aprova o limpo.
Do NOT: mudar `kittens-auto.js`; aplicar o conserto do ticket 14 antigo; usar o `docs/archive/era-lista/` como premissa.
Ask me before: adicionar dependências; mudar `baselines.json`.

## After that
Ticket 3: conta econômica só de leitura (`docs/BACKLOG.md`).

## Now
- Pivô aprovado em 2027-01-02: cérebro generalizável no lugar da lista. Ticket 1 (documentos) feito; nenhum código mudou.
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
- Mínimo de gatinhos da Run 5 (não bloqueia o MVP).
