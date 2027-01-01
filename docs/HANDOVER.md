# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2027-01-01

## Next step (read ONLY this section when /next runs)
Goal: passo 7 do BACKLOG: o script compra as Metaphysics (Diplomacy, Enlightenment, Golden Ratio), com chave própria e a agenda do dono.
Route: sonnet+quick
Read first: `docs/tickets/07-comprar-metaphysics.md` (em trechos de até 80 linhas).
Do: 1) seções de desenho e implementação do ticket, na ordem; 2) testes do ticket pelo `quick` (`tools/runner/run.sh`).
Done when: os 3 perks comprados em save de teste, cada um na condição certa; critérios do ticket marcados; anotado no CHANGELOG.
Do NOT: ligar as chaves por padrão; queimar paragon (passo 8); mexer em nada antes dos 130; testar no save do dono.
Ask me before: adding dependencies.

## After that
Passo 8 (queimar paragon). Marco M1 no passo 9, com revisão do planner. Cada passo tem ticket em `docs/tickets/`.

## Now
- Plano aprovado: features em todos os lugares, depois otimizador, depois campanha. Passos 1 a 6 feitos; estratégia em `docs/PROPOSTA_V3.md`.
- Script 3.14.0: chega a 130 gatinhos (3.10.0 aprovado no save do dono), fecha a partida, reseta com a chave `Reset` e, com a chave `Moon`, segue até pesquisar Metaphysics (535 a 549 anos depois dos 130). As duas chaves vêm desligadas. Ainda **não** compra as Metaphysics nem queima paragon.
- Urânio: dragões só até o 1º acelerador; depois 1 acelerador e 2 reatores.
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
