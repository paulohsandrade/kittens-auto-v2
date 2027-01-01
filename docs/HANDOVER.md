# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2027-01-01

## Next step (read ONLY this section when /next runs)
Goal: passo 6 do BACKLOG (Lua II): com a chave Moon ligada, o script vai da Moon Mission ao Moon Outpost, junta unobtainium e pesquisa Metaphysics.
Route: sonnet+quick
Read first: `docs/tickets/06-lua-2-metaphysics.md` (em trechos de até 80 linhas).
Do: 1) seções de desenho e implementação do ticket, na ordem (urânio vem dos dragões); 2) testes do ticket pelo `quick` (`tools/runner/run.sh`).
Done when: `moonroute.py --goal metaphysics` em 3 de 3 sementes, 0 mortes; anos anotados no CHANGELOG; critérios do ticket marcados.
Do NOT: ligar a chave Moon por padrão; comércio geral (passo 15), Moon Base ou mais de um Outpost; mexer em nada disso antes dos 130.
Ask me before: adding dependencies.

## After that
Passo 7 (comprar Metaphysics). Marco M1 no passo 9, com revisão do planner. Cada passo tem ticket em `docs/tickets/`.

## Now
- Plano aprovado: features em todos os lugares, depois otimizador, depois campanha. Passos 1 a 5 feitos; estratégia em `docs/PROPOSTA_V3.md`.
- Script 3.13.0: chega a 130 gatinhos (3.10.0 aprovado no save do dono), fecha a partida, reseta com a chave `Reset` e, com a chave `Moon`, segue até a Moon Mission (332 a 353 anos depois dos 130). As duas chaves vêm desligadas. Ainda **não** faz Outpost, não compra Metaphysics e não queima paragon.
- Avisos no painel (reset e Lua) ainda não conferidos no navegador. O save do dono já passou de 130: ligar `Reset` reseta em 60 s.
- `tools/harness/jornada.py` joga várias partidas seguidas, com o script resetando (`--by-corerun` é o modo antigo).
- A partida 1 acaba sem Apocrypha nem Transcendence: o fecho só faz Praise e o worship se perde. Decidir quando comprar: passos 11 e 13.
- Linha de base: partida 1 = 373-374 anos; partida 2 a 130 = 282-294 anos; a 170 = 820 anos (1 de 3 sementes). 0 mortes.
- Modelo: partida 2 = 170 em 636 anos; partida 3 = 220 em 399; partida 4 parou em 260 de 320.
- Jogo real só depois do passo 32.

## Gotchas
- Em teste, Adore/Transcend do script só valem com `tap: 1` em `settings`; a chave `reset` só vale com `autoReset: 1`.
- No corerun, o script só reseta com `--script-reset` junto de `--reset-out`.
- Trava `so_quick.py`: chat principal não lê nem roda runner; use `quick`.
- O runner só aceita `python tools/harness/<script>.py`; `campaign.js` roda por `campaign.py`.
- Jogo local 1.6.1.11, script 1.6.1.12: teste no navegador precisa setar `game.telemetry.version` (planrun já faz).
- `planrun` não compra perks no meio da partida.

## Open questions
- Nenhuma.
