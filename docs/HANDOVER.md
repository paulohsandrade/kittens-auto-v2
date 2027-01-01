# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2027-01-01

## Next step (read ONLY this section when /next runs)
Goal: passo 13, buscador com as regras novas (Lua e perks na busca, nota do passo 11, causa de casas em 137 e harbors 39 de 68).
Route: sonnet + `quick`.
Read first: ticket `docs/tickets/13-buscador-regras-novas.md` (seções 2-7); `tools/harness/runplan.js`.
Do:
1) `quick`: Partes 0-1 do ticket (seções 3b e 4).
2) Parte 2 (seção 5): editar `runplan.js`.
3) `quick`: teste curto do ticket (seção 6), `t13_short` pelo runner.
4) Parte 3 (seção 6): `t13_s1`, `t13_s2`, `t13_j`.
Done when: seção 7 do ticket passa (partida 2 com ≥170 e 3 perks em 3 sementes, 0 mortes; nota do 11 abaixo do M1 ~581).
Do NOT: mexer no save do dono, em `kittens-auto.js`, no placar ou no modelo sem ordem do dono; parar a busca em 170; mudar `--moon-at` para antes da meta; tirar Satélites e Geodésia da rota da Lua; usar 300 anos (teto: `--perk-years 600`).
Ask me before: adicionar dependências; mudar o padrão de alguma chave no jogo real.

## After that
Passo 14: travamento em 62 gatinhos (save g00_y100). Ticket `docs/tickets/14-travamento-62-gatinhos.md`.

## Now
- Passos 1 a 12 feitos. Script 3.18.0. Planner segue a meta da partida (130/170/220/320).
- Placar (`campaign.py`): `--moon-at` = meta (antes o modelo trava nesse número de gatinhos); rota da Lua mantém Satélites e Geodésia; `--perk-years 600`. Partida 4 falha em 246/320 (passo 28).
- Chaves do painel, todas desligadas: `Reset`, `Moon`, `Metaphysics`, `Burn your paragon` (queima no fim da partida 4; não queima se faltar Metaphysics das partidas 2-4).
- Não conferido no navegador/jogo real: avisos do painel, a queima, o planner com meta nova. Save do dono passou de 130: ligar `Reset` reseta em 60 s.
- M1 PASS 3/3 (partida 1 = 393–400 anos; partida 2 a 170 = 771–784 anos; 0 mortes).

## Gotchas
- Em teste: Adore/Transcend do script só valem com `tap: 1`; `reset` com `autoReset: 1`; `metaphysics` com `perks: 1`. Corerun só reseta com `--script-reset` + `--reset-out`.
- Corerun sem replanejamento: `same_game` não prova o planner (`goaltest` prova).
- Trava `so_quick.py`: chat principal não lê nem roda runner; use `quick`. Runner só aceita `python tools/harness/<script>.py`; `campaign.js` roda por `campaign.py`.
- `planrun` não compra perks no meio da partida. `runplan.js` não insere a rota da Lua (stopAtTarget); é do passo 13.
- Partida 1 acaba sem Apocrypha nem Transcendence; o worship se perde. Decidir quando comprar: passo 13.
- Presente de dezembro (15-31/12) fica desligado nos testes; `KA_ELDERMASS=1` liga no corerun (`tools/harness/datecheck.py`).

## Open questions
- Anos por etapa entre 130 e 170 ainda desconhecidos (passo 13).
