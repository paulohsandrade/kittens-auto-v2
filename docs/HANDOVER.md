# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-31

## Next step (read ONLY this section when /next runs)
Goal: passo 1 do BACKLOG: o motor real em Node faz um reset de verdade e a partida seguinte começa com o paragon ganho.
Route: sonnet+quick
Read first: `tools/core/corerun.js` (opções nas linhas 1-40; carga 85-99; `--save-out` 144); no jogo-fonte, `../nuclear-unicorn/kittensgame/game.js:5563-5855` (`_resetInternal`).
Do:
1) Criar a opção `--reset-out ARQ`: só depois de atingir `--stop-kittens`, chamar `game._resetInternal()` e gravar em ARQ o save que ele deixa em `LCstorage` (mesma chave do `--save-out`). Não chamar `game.save()` depois do reset. Meta não atingida: erro, sem gravar.
2) Gravar também `ARQ.ls` (progresso do script), como o navegador faria.
3) Rodar uma semente: `--stop-kittens 130 --ticks 2400000 --fast-core --reset-out ARQ` (130 sai perto do ano 390, 4.000 ticks por ano; leva minutos, rodar em segundo plano; o padrão de `--ticks` é só 10.000); depois um processo novo com `--load ARQ`, poucos ticks.
4) Conferir na 2ª partida: paragon = gatinhos do reset − 70; construções e ciências zeradas; e se o script recomeça o plano ou fica preso no progresso antigo.
Done when: os dois comandos funcionam em sequência, os números do item 4 estão no CHANGELOG e a linha "Reset" da `docs/MATRIZ_FEATURES.md` diz o que foi provado (motor sim, script ainda não).
If it fails: se o script ficar preso no progresso antigo, não consertar aqui; anotar no passo 2 do BACKLOG. Duas tentativas falhas no reset: parar e avisar o dono.
Do NOT: editar `kittens-auto.js`; usar o save do dono; mudar a ordem do BACKLOG.
Ask me before: adding dependencies.

## After that
Passo 2 (Jornada), 3 (fecho da partida), 4 (auto-reset). Marco M1 no passo 9, com revisão do planner.

## Now
- Plano aprovado: features em todos os lugares, depois otimizador, depois campanha. Fila única de 34 passos.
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
