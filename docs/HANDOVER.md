# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2027-01-01

## Next step (read ONLY this section when /next runs)
Goal: passo 8 do BACKLOG: o script queima o paragon no fim da partida 4, antes do reset, com chave própria.
Route: sonnet+quick
Read first: `docs/tickets/08-queimar-paragon.md` (em trechos de até 80 linhas); as linhas do ticket podem estar defasadas, localizar por grep (`quick`).
Do: 1) implementação do ticket, na ordem; 2) casos burn* em `tools/model/autoresettest.js` e `tools/harness/autoresettest.py`; 3) `t08_burn`, `t08_same` e `t08_gate` pelo `quick` (`tools/runner/run.sh`).
Done when: em save de teste, todo o paragon em mãos vai para a reserva e o ganho do reset fica intacto; critérios do ticket marcados; anotado no CHANGELOG.
Do NOT: chamar `doDiscardParagon` direto (pula a regra do Iron Will); ligar a chave por padrão; testar no save do dono.
Ask me before: adding dependencies.

## After that
Passo 9 (marco M1: partidas 1 e 2 sem ajuda), com revisão do planner. Cada passo tem ticket em `docs/tickets/`.

## Now
- Plano aprovado: features em todos os lugares, depois otimizador, depois campanha. Passos 1 a 7 feitos; estratégia em `docs/PROPOSTA_V3.md`.
- Script 3.15.0: chega a 130 gatinhos (3.10.0 aprovado no save do dono), fecha a partida, reseta com a chave `Reset`, com a chave `Moon` segue até pesquisar Metaphysics (535 a 549 anos depois dos 130) e com a chave `Metaphysics` compra os perks. As três vêm desligadas. Ainda **não** queima paragon.
- Urânio: dragões só até o 1º acelerador; depois 1 acelerador e 2 reatores.
- Avisos no painel (reset, Lua, Metaphysics) ainda não conferidos no navegador. O save do dono já passou de 130: ligar `Reset` reseta em 60 s.
- `tools/harness/jornada.py` joga várias partidas seguidas, com o script resetando (`--by-corerun` é o modo antigo).
- A partida 1 acaba sem Apocrypha nem Transcendence: o fecho só faz Praise e o worship se perde. Decidir quando comprar: passos 11 e 13.
- Linha de base: partida 1 = 373-374 anos; partida 2 a 130 = 282-294 anos; a 170 = 820 anos (1 de 3 sementes). 0 mortes.
- Modelo: partida 2 = 170 em 636 anos; partida 3 = 220 em 399; partida 4 parou em 260 de 320.
- Jogo real só depois do passo 32.

## Gotchas
- Em teste, Adore/Transcend do script só valem com `tap: 1` em `settings`; a chave `reset` com `autoReset: 1`; `metaphysics` com `perks: 1`.
- No corerun, o script só reseta com `--script-reset` junto de `--reset-out`.
- Trava `so_quick.py`: chat principal não lê nem roda runner; use `quick`.
- O runner só aceita `python tools/harness/<script>.py`; `campaign.js` roda por `campaign.py`.
- Jogo local 1.6.1.11, script 1.6.1.12: teste no navegador precisa setar `game.telemetry.version` (planrun já faz).
- `planrun` não compra perks no meio da partida.

## Open questions
- Nenhuma.
