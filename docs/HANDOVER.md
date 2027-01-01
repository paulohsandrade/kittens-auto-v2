# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2027-01-01

## Next step (read ONLY this section when /next runs)
Goal: passo 13, descobrir por que o plano da busca termina a partida 2 com TT 0 (worship ~83 mil sem converter) e o antigo faz 3 TT.
Route: sonnet + `quick`.
Read first: `docs/tickets/13-buscador-regras-novas.md` (seção 7); saídas `t13rs2/` e `t13rm1/`; planos `tools/harness/out/g2-s2.plan` e `docs/plans/camp/g2.plan`.
Do:
1) `quick`: comparar nos dois planos e saídas o que a conversão em TT exige (itens de religião, ordem, fé no fim).
2) Corrigir no buscador (`tools/harness/runplan.js`) ou propor ao dono a mudança no script/modelo.
3) `quick`: repetir busca e jornada real (`jornada.py --runs 2 --targets 130,170 --seeds 3`) pelo runner.
Done when: seção 7 do ticket passa (partida 2 com ≥170 e 3 perks em 3 sementes, 0 mortes; nota do 11 abaixo do M1 ~581).
Do NOT: mexer no save do dono; trocar o plano oficial `docs/plans/camp/g2.plan` sem passar no motor real; mexer no placar ou no modelo sem ordem do dono; parar a busca em 170.
Ask me before: mudar `kittens-auto.js` de novo; adicionar dependências.

## After that
Passo 14: travamento em 62 gatinhos (save g00_y100). Ticket `docs/tickets/14-travamento-62-gatinhos.md`.

## Now
- Passos 1 a 12 feitos; passo 13 parcial. Script 3.18.1 (guarda o ouro ao trocar só por especiarias). Planner segue a meta da partida (130/170/220/320).
- Placar (`campaign.py`): `--moon-at` = meta (antes o modelo trava nesse número de gatinhos); rota da Lua mantém Satélites e Geodésia; `--perk-years 600`. Partida 4 falha em 246/320 (passo 28).
- Chaves do painel, todas desligadas: `Reset`, `Moon`, `Metaphysics`, `Burn your paragon` (queima no fim da partida 4; não queima se faltar Metaphysics das partidas 2-4).
- Não conferido no navegador/jogo real: avisos do painel, a queima, o planner com meta nova. Save do dono passou de 130: ligar `Reset` reseta em 60 s.
- M1 com 3.18.1: PASS 3/3 (partida 1 = 394 anos medianos; partida 2 a 170 = 782 anos medianos; 0 mortes). Pendentes do ticket: 0.2 (nota vazia no resumo.json), 0.3, 1.3 (harbors).

## Gotchas
- Em teste: Adore/Transcend do script só valem com `tap: 1`; `reset` com `autoReset: 1`; `metaphysics` com `perks: 1`. Corerun só reseta com `--script-reset` + `--reset-out`.
- Corerun sem replanejamento: `same_game` não prova o planner (`goaltest` prova).
- Trava `so_quick.py`: chat principal não lê nem roda runner; use `quick`. Runner só aceita `python tools/harness/<script>.py`; `campaign.js` roda por `campaign.py`.
- `planrun` não compra perks no meio da partida. `runplan.js` não insere a rota da Lua (stopAtTarget); é do passo 13.
- Partida 1 acaba sem Apocrypha nem Transcendence; o worship se perde. Decidir quando comprar: passo 13.
- Presente de dezembro (15-31/12) fica desligado nos testes; `KA_ELDERMASS=1` liga no corerun (`tools/harness/datecheck.py`).
- Modelo troca em fluxo médio e não vê o ouro acabar no motor real: validar plano novo com `jornada.py`.

## Open questions
- Anos por etapa entre 130 e 170 ainda desconhecidos (passo 13).
