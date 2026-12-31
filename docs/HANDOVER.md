# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-31

## Next step (read ONLY this section when /next runs)
Goal: passo 2 do BACKLOG (Jornada): um comando joga várias partidas seguidas no motor real e mostra uma tabela curta por partida.
Route: sonnet+quick
Read first: `docs/tickets/02-jornada.md` (inteiro; traz arquivos, passos, comandos e testes).
Do: seguir a seção de implementação do ticket, na ordem.
Done when: critérios de aceite do ticket marcados, linha de base da partida 2 (`t02_j170`) anotada aqui e números no CHANGELOG.
Do NOT: comprar perks, fazer o TT subir, o script resetar ou melhorar o plano (passos 7, 3, 4, 13); usar o save do dono; mudar a ordem do BACKLOG.
Ask me before: adding dependencies.

## After that
Passo 3 (fecho da partida), 4 (auto-reset). Marco M1 no passo 9, com revisão do planner. Cada passo tem ticket em `docs/tickets/`; no /finish, o Next step aponta para o próximo.

## Now
- Plano aprovado: features em todos os lugares, depois otimizador, depois campanha. Fila única, passos com o mesmo número do ticket (1-20 completos, 21-34 curtos). Passo 1 feito; a estratégia está em `docs/PROPOSTA_V3.md`.
- O motor real reseta: `corerun.js --reset-out ARQ` (só com `--stop-kittens` ou `--stop-when`); a partida seguinte é outro processo com `--load ARQ`. Teste: `tools/harness/resetrun.py`.
- Script 3.10.0: chega a 130 gatinhos, aprovado no save do dono. Ainda **não** compra Metaphysics, não vai à Lua, não reseta, não queima paragon e não faz Adore para ganhar TT.
- Modelo: partida 2 = 170 em 636 anos; partida 3 = 220 em 399; partida 4 parou em 260 de 320.
- Motor real, uma partida de cada: partida 2 = 170 em 775,6 anos; partida 3 = 196 de 200. 0 mortes.
- Jogo real só depois do passo 32.
- Linha de base Jornada (`t02_j170`, motor real, 3 sementes): partida 1 = 373-374 anos; partida 2 a 170 = 820 anos (1 de 3; outras pararam em 167 e 165 aos 1500). A 130+130: partida 2 = 282-294 anos. 0 mortes.

## Gotchas
- Trava `so_quick.py`: chat principal não lê nem roda runner; use `quick`.
- O runner só aceita `python tools/harness/<script>.py`; `campaign.js` roda por `campaign.py`.
- Jogo local 1.6.1.11, script 1.6.1.12: teste no navegador precisa setar `game.telemetry.version` (planrun já faz).
- `planrun` não compra perks no meio da partida.
- O `.ls` leva `shed` da partida velha e o script o aceita: consertar no passo 2 (ver ticket).

## Open questions
- Nenhuma.
