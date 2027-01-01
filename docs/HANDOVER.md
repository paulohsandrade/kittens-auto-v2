# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2027-01-01

## Next step (read ONLY this section when /next runs)
Goal: passo 11, worship e TT na nota: aceitar até 10% de tempo a mais por 1 TT, contando o progresso até o próximo.
Route: sonnet + `quick`.
Read first: ticket `docs/tickets/11-worship-e-tt-na-nota.md` (seções 2-4 e testes); `evaluation` em `tools/model/planner.js`.
Do:
1) Implementar a seção 4 do ticket e regenerar com `node tools/embed_model.js`.
2) Criar os testes da seção de testes do ticket.
3) `quick`: rodar pelo runner os comandos do ticket (inclui `same_game` e `gate`).
Done when: entre dois planos, a escolha muda no ponto dos 10%, em teste; critérios de aceite do ticket passam.
Do NOT: mexer no save do dono; editar à mão o bloco embutido; mudar momentos ou ordem de Metaphysics.
Ask me before: adicionar dependências; mudar o padrão de alguma chave no jogo real.

## After that
Passo 12: placar com as regras novas. Ticket `docs/tickets/12-placar-regras-novas.md`.

## Now
- Passos 1 a 10 feitos (M1 fechado). Script 3.17.0.
- O planner segue a meta da partida (130/170/220/320); atingida, mostra `goal reached`.
- Quatro chaves do painel, todas desligadas por padrão: `Reset`, `Moon`, `Metaphysics`, `Burn your paragon`.
- `Burn your paragon` queima o paragon em mãos no fim da partida 4, antes do reset; não queima se faltar Metaphysics das partidas 2-4.
- Ainda não conferido no navegador/jogo real: avisos do painel, a queima e o planner com meta nova. Save do dono já passou de 130: ligar `Reset` reseta em 60 s.
- M1 PASS 3/3 (partida 1 = 393–400 anos; partida 2 a 170 = 771–784 anos; 0 mortes).

## Gotchas
- Em teste, Adore/Transcend do script só valem com `tap: 1` em `settings`; a chave `reset` com `autoReset: 1`; `metaphysics` com `perks: 1`.
- No corerun, o script só reseta com `--script-reset` junto de `--reset-out`.
- No corerun o replanejamento fica desligado: `same_game` não prova o planner (`goaltest` prova).
- Trava `so_quick.py`: chat principal não lê nem roda runner; use `quick`.
- O runner só aceita `python tools/harness/<script>.py`; `campaign.js` roda por `campaign.py`.
- Teste no navegador precisa setar `game.telemetry.version` (planrun já faz).
- `planrun` não compra perks no meio da partida.
- Partida 1 acaba sem Apocrypha nem Transcendence; o worship se perde. Decidir quando comprar: passos 11 e 13.
- Presente de dezembro (15-31/12, +10 felicidade) fica desligado nos testes; `KA_ELDERMASS=1` liga no corerun; `tools/harness/datecheck.py`.
- O planner (agente) tem limite de 10 turnos: passe os fatos prontos e peça relatório curto.
- `--out` relativo do jornada cai na raiz; use tools/harness/saves/local/jornada/NOME.

## Open questions
- Anos por etapa entre 130 e 170 ainda desconhecidos (passo 13).
