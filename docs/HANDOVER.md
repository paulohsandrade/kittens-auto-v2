# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-31

## Next step (read ONLY this section when /next runs)
Goal: passo 1 do BACKLOG: o motor real em Node faz um reset de verdade e a partida seguinte começa com o paragon ganho.
Route: sonnet+quick
Read first: `docs/tickets/01-reset-motor-real.md` (inteiro; traz arquivos, linhas, passos, comandos e testes).
Do: seguir a seção de implementação do ticket, na ordem.
Done when: todos os critérios de aceite do ticket marcados, números no CHANGELOG e linha "Reset" da `docs/MATRIZ_FEATURES.md` atualizada.
If it fails: seção "Se falhar" do ticket. Duas tentativas falhas no reset: parar e avisar o dono.
Do NOT: editar `kittens-auto.js`; usar o save do dono; mudar a ordem do BACKLOG.
Ask me before: adding dependencies.

## After that
Passo 2 (Jornada), 3 (fecho da partida), 4 (auto-reset). Marco M1 no passo 9, com revisão do planner. Cada passo tem ticket em `docs/tickets/`; no /finish, o Next step aponta para o próximo.

## Now
- Plano aprovado: features em todos os lugares, depois otimizador, depois campanha. Fila única de 34 passos, cada um com ticket em `docs/tickets/` (1-20 completos, 21-34 curtos). Nenhum passo feito ainda; a estratégia está em `docs/PROPOSTA_V3.md`.
- Script 3.10.0: chega a 130 gatinhos, aprovado no save do dono. Ainda **não** compra Metaphysics, não vai à Lua, não reseta, não queima paragon e não faz Adore para ganhar TT.
- Modelo: partida 2 = 170 em 636 anos; partida 3 = 220 em 399; partida 4 parou em 260 de 320.
- Motor real, uma partida de cada: partida 2 = 170 em 775,6 anos; partida 3 = 196 de 200. 0 mortes.
- Jogo real só depois do passo 32.

## Gotchas
- Trava `so_quick.py`: chat principal não lê nem roda runner; use `quick`.
- O runner só aceita `python tools/harness/<script>.py`; `campaign.js` roda por `campaign.py`.
- Jogo local 1.6.1.11, script 1.6.1.12: teste no navegador precisa setar `game.telemetry.version` (planrun já faz).
- `planrun` não compra perks no meio da partida.

## Open questions
- Nenhuma.
