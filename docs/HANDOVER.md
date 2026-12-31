# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-31

## Next step (read ONLY this section when /next runs)
Goal: passo 3 do BACKLOG (fecho da partida): antes do reset, o script transforma o worship em TT (Praise, Transcend, Adore, Transcend).
Route: sonnet+quick
Read first: `docs/tickets/03-fecho-da-partida.md` (ler por `quick` ou em trechos de até 80 linhas; traz arquivos, passos e testes).
Do: seguir a seção de implementação do ticket, na ordem.
Done when: critérios de aceite do ticket marcados; num save com worship suficiente o TT sobe antes do reset; números no CHANGELOG.
Do NOT: comprar perks, o script resetar ou melhorar o plano (passos 7, 4, 13); usar o save do dono; mudar a ordem do BACKLOG.
Ask me before: adding dependencies.

## After that
Passo 4 (auto-reset, chama o fecho). Marco M1 no passo 9, com revisão do planner. Cada passo tem ticket em `docs/tickets/`; no /finish, o Next step aponta para o próximo.

## Now
- Plano aprovado: features em todos os lugares, depois otimizador, depois campanha. Fila única, passos com o mesmo número do ticket. Passos 1 e 2 feitos; estratégia em `docs/PROPOSTA_V3.md`.
- O motor real reseta (`corerun.js --reset-out ARQ`); `tools/harness/jornada.py` joga várias partidas seguidas (`--check` é o teste curto).
- Script 3.10.1: chega a 130 gatinhos, aprovado no save do dono (3.10.0). Ainda **não** compra Metaphysics, não vai à Lua, não reseta, não queima paragon e não faz Adore para ganhar TT.
- Linha de base (`t02_j170`, motor real, 3 sementes): partida 1 = 373-374 anos; partida 2 a 170 = 820 anos (1 de 3; outras pararam em 167 e 165 aos 1500). A 130+130: partida 2 = 282-294 anos. 0 mortes.
- Modelo: partida 2 = 170 em 636 anos; partida 3 = 220 em 399; partida 4 parou em 260 de 320.
- Jogo real só depois do passo 32.

## Gotchas
- Trava `so_quick.py`: chat principal não lê nem roda runner; use `quick`.
- O runner só aceita `python tools/harness/<script>.py`; `campaign.js` roda por `campaign.py`.
- Jogo local 1.6.1.11, script 1.6.1.12: teste no navegador precisa setar `game.telemetry.version` (planrun já faz).
- `planrun` não compra perks no meio da partida.

## Open questions
- Nenhuma.
