# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2027-01-01

## Next step (read ONLY this section when /next runs)
Goal: passo 9 do BACKLOG, marco M1: partidas 1 e 2 sem ajuda (130, reset, Lua, 3 Metaphysics, 170, reset), 3 sementes, com REVISÃO 1 do planner.
Route: sonnet + `quick` (runs e greps); `planner` só na revisão, com os resultados.
Read first: `docs/tickets/09-marco-m1.md` (seções 2, 4 e 6, em trechos de 80 linhas).
Do:
1) `quick`: `python tools/harness/jornada.py --check` e `python tools/harness/gate.py` verdes na `dev`.
2) Gravar `docs/plans/settings-campanha.json` (seção 4.2 do ticket) e usar como padrão do `jornada.py`.
3) `bash tools/runner/run.sh t09_s1 "python tools/harness/jornada.py --runs 2 --targets 130,170 --seeds 1 --plans docs/plans/camp --out t09a" 0 --desc "M1, 1 semente"`; depois `bash tools/runner/wait.sh t09_s1 --max 170 --lines 12`.
4) Se parar antes de 170: classificar pela tabela da seção 4.4. Conserto de plano só em cópia; defeito vai para código.
5) Três sementes (`--seeds 3 --out t09b`, job `t09_m1`); tabela da seção 4.6 no CHANGELOG.
6) REVISÃO 1 com `planner` (perguntas da seção 6).
Done when: `JORNADA: PASS` nas 3 sementes, 0 mortes, semente repetida dá o mesmo resultado, gate PASS.
Do NOT: mexer no save do dono; afrouxar os 40% de comida; mudar limites de segurança.
Ask me before: adicionar dependências; mudar o padrão de alguma chave no jogo real.

## After that
Passo 10: meta livre no planner (`tools/model/planner.js:146-162`). Ticket `docs/tickets/10-meta-livre-no-planner.md`.

## Now
- Passos 1 a 8 feitos. Script 3.16.0.
- Quatro chaves do painel, todas desligadas por padrão: `Reset`, `Moon`, `Metaphysics`, `Burn your paragon`.
- `Burn your paragon` queima o paragon em mãos no fim da partida 4, antes do reset; não queima se faltar Metaphysics das partidas 2-4.
- Ainda não conferido: avisos do painel no navegador, e a queima no jogo real. Save do dono já passou de 130: ligar `Reset` reseta em 60 s.
- Linha de base: partida 1 = 373-374 anos; partida 2 a 130 = 282-294; a 170 = 820 anos (1 de 3 sementes). 0 mortes.

## Gotchas
- Em teste, Adore/Transcend do script só valem com `tap: 1` em `settings`; a chave `reset` com `autoReset: 1`; `metaphysics` com `perks: 1`.
- No corerun, o script só reseta com `--script-reset` junto de `--reset-out`.
- Trava `so_quick.py`: chat principal não lê nem roda runner; use `quick`.
- O runner só aceita `python tools/harness/<script>.py`; `campaign.js` roda por `campaign.py`.
- Teste no navegador precisa setar `game.telemetry.version` (planrun já faz).
- `planrun` não compra perks no meio da partida.
- Partida 1 acaba sem Apocrypha nem Transcendence; o worship se perde. Decidir quando comprar: passos 11 e 13.

## Open questions
- Nenhuma.
