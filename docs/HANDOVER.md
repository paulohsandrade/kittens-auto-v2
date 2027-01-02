# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2027-01-02

## Next step (read ONLY this section when /next runs)
Goal: redesenhar o cálculo de `reach` (ticket 08) para achar caminho nos 13 saves em até 10 ms.
Route: planner (opus) para o desenho, depois sonnet+quick
Read first: docs/tickets/08-tempo-ate-objetivo.md; docs/plans/08-reach-tetos-e-crescimento.md; tools/brain/brain.js (`solver`, `raise`, `buy`, `climb`, `reach`); tools/brain/world.js (`lift`)
Do: 1) `quick` junta linhas e números; 2) `planner` propõe novo desenho (travas: teto de armazém cujo próprio preço estoura outro teto; ~809 ms por save; passo 7 do plano, tempo unitário por recurso, não foi feito); 3) implementar; 4) pelo runner, um por vez: `python tools/harness/brain.py time|reach|world|predict` e `python tools/harness/generic.py`; 5) revisão do `planner`.
Done when: critérios do ticket 08 marcados; `time`, `reach`, `world`, `predict`, `generic` PASS; revisão sem reprovação.
Do NOT: mudar o estado do jogo; nome de item no módulo genérico; mexer em kittens-auto.js, baselines.json ou saves; afrouxar o limite de 10 ms ou o objetivo do teste. Recursão sem limite de 1 nível levou o diagnóstico a 408 s sem ganho.
Ask me before: adiar ou cortar item de ticket; aumentar o limite de tempo.

## After that
Ticket 08 (redesenhar `reach`, ver Next step) e depois 09 (usa 06 e 08) e 10, um por chat, com `/next`. Onda 2 (06 + 07) já feita. Planos longos: `docs/BACKLOG.md`.

## Now
- Pivô: cérebro generalizável, 26 tickets, um por sessão. Feitos: 01 a 07. 06 (`13f5c16`) e 07 (`3474529`) fechados.
- Ticket 08 em andamento, NÃO concluído (BACKLOG aberto). Código no `dev`: `ed943a1`, `856bd73` (`timeTo`, `reach`, `WORLD.lift`). `reach` acha caminho em 8 de 13 saves (antes 5), ~809 ms por save (limite 10), alguns tempos absurdos (bilhões de anos). Sem revisão do `planner`.
- Ticket 08 PASS/FAIL: `time`, `predict`, `generic` PASS; `world` FAIL 3/14 (~3 ms, limite 3); `reach` FAIL.
- Checagens após 06 e 07: predict PASS; food PASS 14/14; `generic.py` PASS.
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

## Open questions
- BACKLOG (linha ~49) aposenta `docs/plans/` no ticket 26; o CLAUDE.md diz que a pasta fica. Decidir antes do ticket 26.
