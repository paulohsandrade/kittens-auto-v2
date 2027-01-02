# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2027-01-02

## Next step (read ONLY this section when /next runs)
Goal: implementar o redesenho do `reach` (ticket 08), começando pela fonte de eventos astronômicos.
Route: sonnet+quick (o desenho já está pronto; não chamar o planner de novo)
Read first: docs/plans/08-reach-redesenho.md; docs/tickets/08-tempo-ate-objetivo.md; `lift` (tools/brain/world.js:390-424); tools/brain/data.js
Do: 1) passo 1 do desenho (fonte de evento em `data.js` + `lift`); 2) passos 2 a 5, na ordem, com a checagem de cada um; 3) pelo runner, um por vez: `python tools/harness/brain.py time|reach|world|predict` e `python tools/harness/generic.py`; 4) revisão do `planner`.
Done when: critérios do ticket 08 marcados; `time`, `reach`, `world`, `predict`, `generic` PASS; revisão sem reprovação.
Do NOT: mudar o estado do jogo; nome de item no módulo genérico; mexer em kittens-auto.js, baselines.json ou saves; afrouxar o limite de 10 ms ou o objetivo do teste; recursão sem limite (já levou 408 s sem ganho).
Ask me before: adiar ou cortar item de ticket; aumentar o limite de tempo.

## After that
Ticket 08 até fechar; depois 09 (usa 06 e 08) e 10, um por chat, com `/next`. Planos longos: `docs/BACKLOG.md`.

## Now
- Pivô: cérebro generalizável, 26 tickets, um por sessão. Feitos: 01 a 07.
- Ticket 08 NÃO concluído. Código atual (`856bd73`, já na `main`): `reach` acha caminho em 8 de 13 saves, média 814 ms (limite 10), alguns tempos absurdos. `time`, `predict`, `generic` PASS; `world` FAIL 3/14 (~3 ms, limite 3); `reach` FAIL.
- Desenho novo (`fb84a5d`), não implementado. Protótipo `docs/plans/08-reach-proto.js`: média 31,6 ms, ainda não passa.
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
- `reach` usa `WORLD.lift(game, W)` fora do `read`.
- `CLAUDE.md` está a 794/800 palavras (limite do doc_audit).

## Open questions
- Nenhuma.
