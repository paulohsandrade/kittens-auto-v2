# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2027-01-01

## Next step (read ONLY this section when /next runs)
Goal: fechar o passo 9 (marco M1): diagnóstico, matriz, repetibilidade e REVISÃO 1.
Route: sonnet + `quick`; `planner` só na REVISÃO 1, com a tabela pronta.
Read first: `docs/tickets/09-marco-m1.md` (seções 4 e 6, trechos de 80 linhas).
Do:
1) `quick`: repetir 1 semente pelo runner (`python tools/harness/jornada.py --runs 2 --targets 130,170 --seeds 1 --plans docs/plans/camp --out tools/harness/saves/local/jornada/t09c`) e comparar com a semente 1 do `t09_m1` (400 / 782 anos).
2) `quick`: tabela do passo 6 (logs/saves em `tools/harness/saves/local/jornada/t09b`) no CHANGELOG.
3) Matriz: "Provada no motor real" com `t09_m1` (passo 7 do ticket).
4) REVISÃO 1 com `planner` (perguntas da seção 6).
Done when: semente repetida dá o mesmo resultado, tabela e matriz atualizadas, revisão aplicada nos tickets.
Do NOT: mexer no save do dono; afrouxar os 40% de comida; mudar limites de segurança.
Ask me before: adicionar dependências; mudar o padrão de alguma chave no jogo real.

## After that
Passo 10: meta livre no planner (`tools/model/planner.js:146-162`). Ticket `docs/tickets/10-meta-livre-no-planner.md`.

## Now
- Passos 1 a 8 feitos; passo 9 aberto. Script 3.16.2.
- Quatro chaves do painel, todas desligadas por padrão: `Reset`, `Moon`, `Metaphysics`, `Burn your paragon`.
- `Burn your paragon` queima o paragon em mãos no fim da partida 4, antes do reset; não queima se faltar Metaphysics das partidas 2-4.
- Ainda não conferido: avisos do painel no navegador, e a queima no jogo real. Save do dono já passou de 130: ligar `Reset` reseta em 60 s.
- M1 PASS 3/3 (partida 1 = 393–400 anos; partida 2 a 170 = 771–784 anos; 0 mortes).

## Gotchas
- Em teste, Adore/Transcend do script só valem com `tap: 1` em `settings`; a chave `reset` com `autoReset: 1`; `metaphysics` com `perks: 1`.
- No corerun, o script só reseta com `--script-reset` junto de `--reset-out`.
- Trava `so_quick.py`: chat principal não lê nem roda runner; use `quick`.
- O runner só aceita `python tools/harness/<script>.py`; `campaign.js` roda por `campaign.py`.
- Teste no navegador precisa setar `game.telemetry.version` (planrun já faz).
- `planrun` não compra perks no meio da partida.
- Partida 1 acaba sem Apocrypha nem Transcendence; o worship se perde. Decidir quando comprar: passos 11 e 13.

- O planner tem limite de 10 turnos: passe os fatos prontos e peça relatório curto.
- `--out` relativo do jornada cai na raiz; use tools/harness/saves/local/jornada/NOME.

## Open questions
- Nenhuma.
