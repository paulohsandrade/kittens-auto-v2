# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2027-01-01

## Next step (read ONLY this section when /next runs)
Goal: passo 10, meta livre no planner: `evaluation`/`job`/`score` aceitam meta 130, 170, 220 ou 320 (hoje fixa em 130).
Route: sonnet + `quick`.
Read first: ticket `10-meta-livre-no-planner.md` (seções 3-4); `tools/model/planner.js:146-162`.
Do:
1) Implementar a seção 4 do ticket (`planner.js` e `request()` do script mandando `goal`).
2) `quick`: `bash tools/runner/run.sh t10_goal "python tools/harness/goaltest.py" --desc "planner com meta 170"`
3) `quick`: `bash tools/runner/run.sh t10_time "python tools/harness/plannertime.py" --desc "tempo do 1o plano"`
4) `quick`: `bash tools/runner/run.sh t10_same "python tools/harness/same_game.py --seeds 3 --stop-when k130" 0 --desc "partida 1 igual"`
5) `quick`: `bash tools/runner/run.sh t10_gate "python tools/harness/gate.py" 0 --desc "portao"`
6) `quick`: `bash tools/runner/wait.sh t10_goal t10_time t10_same t10_gate --max 170 --lines 12`; e `plannerevents.py` pelo runner.
Done when: seção 6 do ticket inteira passa.
Do NOT: mexer no save do dono; mudar `late` (fica em 130); mexer em `reset.js:92,100` (passo 11); mudar momentos ou ordem de Metaphysics.
Ask me before: adicionar dependências; mudar o padrão de alguma chave no jogo real.

## After that
Passo 11: worship e TT na nota. Ticket `docs/tickets/11-worship-e-tt-na-nota.md`.

## Now
- Passos 1 a 9 feitos (M1 fechado). Script 3.16.2.
- Quatro chaves do painel, todas desligadas por padrão: `Reset`, `Moon`, `Metaphysics`, `Burn your paragon`.
- `Burn your paragon` queima o paragon em mãos no fim da partida 4, antes do reset; não queima se faltar Metaphysics das partidas 2-4.
- Ainda não conferido: avisos do painel no navegador, e a queima no jogo real. Save do dono já passou de 130: ligar `Reset` reseta em 60 s.
- M1 PASS 3/3 (partida 1 = 393–400 anos; partida 2 a 170 = 771–784 anos; 0 mortes).

## Gotchas
- Em teste, Adore/Transcend do script só valem com `tap: 1` em `settings`; a chave `reset` com `autoReset: 1`; `metaphysics` com `perks: 1`.
- No corerun, o script só reseta com `--script-reset` junto de `--reset-out`.
- Trava `so_quick.py`: chat principal não lê nem roda runner; use `quick`.
- O runner só aceita `python tools/harness/<script>.py`; `campaign.js` roda por `campaign.py`.
- Teste no navegador precisa setar `game.telemetry.version` (planrun já faz).
- `planrun` não compra perks no meio da partida.
- Partida 1 acaba sem Apocrypha nem Transcendence; o worship se perde. Decidir quando comprar: passos 11 e 13.
- Presente de dezembro (15-31/12, +10 felicidade) fica desligado nos testes; `KA_ELDERMASS=1` liga no corerun; `tools/harness/datecheck.py`.

- O planner tem limite de 10 turnos: passe os fatos prontos e peça relatório curto.
- `--out` relativo do jornada cai na raiz; use tools/harness/saves/local/jornada/NOME.

## Open questions
- Anos por etapa entre 130 e 170 ainda desconhecidos (passo 13).
