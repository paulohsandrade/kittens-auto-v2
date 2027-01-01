# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2027-01-01

## Next step (read ONLY this section when /next runs)
Goal: passo 14, achar por que o plano trava em 62 gatinhos (save `g00_y100`) e se o script trava no jogo real.
Route: sonnet + `quick`.
Read first: `docs/tickets/14-travamento-62-gatinhos.md` (seções 2, 4 e 5); `tools/model/stall.js`.
Do:
1) `quick`, em segundo plano, 1 job pesado: `node tools/core/corerun.js --load tools/model/corpus/g00_y100.txt --seed 1 --fast-core --stop-kittens 130 --ticks 2400000`; anotar gatinhos, ano e `state.target`.
2) `quick`: `bash tools/runner/run.sh t14_stall "python tools/harness/stall.py --saves g00_y100" --desc "por que para em 62"`, depois `bash tools/runner/wait.sh t14_stall --max 170 --lines 12`.
3) Sonnet: comparar `relGame` falso e verdadeiro no ano da parada e isolar a causa (ticket, passos 4 e 5).
4) Aplicar a regra da seção 3 do ticket. Se `model.js` mudar: `node tools/embed_model.js`.
Done when: causa nomeada no ticket (seção 8) e o save `g00_y100` chega a 130 no motor real.
Do NOT: mexer no save do dono; baixar a meta; rodar dois jobs pesados ao mesmo tempo.
Ask me before: mudar `kittens-auto.js`; adicionar dependências.

## After that
Passo 15: ligar o plano completo (`docs/tickets/15-ligar-plano-completo.md`). Depois, passos 16 a 20 (Fase A) e 21 a 27 (Fase B, otimizador).

## Now
- Passos 1 a 13 feitos. Script 3.18.4: ouro reservado para Apocrypha e Transcendence (3.18.2 e 3.18.3); o ouro preso não trava mais Praise nem templos (3.18.4).
- Passo 13 (plano oficial `docs/plans/camp/g2.plan`, t13_rm4): TT 3 nas 3 seeds, 0 mortes; partida 2 (170) = 1061/786/787 anos, mediana 787 (antes 807). Gate PASS (t13_gate3).
- Placar (`campaign.py`): `--moon-at` = meta; `--perk-years 600`. Partida 4 falha em 246/320 (passo 28).
- Chaves do painel desligadas: `Reset`, `Moon`, `Metaphysics`, `Burn your paragon`.
- Não conferido no jogo real: avisos do painel, a queima, o planner com meta nova, a reserva de ouro. Save do dono passou de 130: ligar `Reset` reseta em 60 s.
- Checagens de 2027-01-01 (node --check, corerun seed 1, doc_audit): OK.

## Gotchas
- Rascunhos, não commitados, não apagar: `tools/harness/fastcheck.py`, pastas `t04/`, `t09a/`, `t13*/` na raiz.
- Em teste: Adore/Transcend do script só valem com `tap: 1`; `reset` com `autoReset: 1`; `metaphysics` com `perks: 1`. Corerun só reseta com `--script-reset` + `--reset-out`.
- Corerun sem replanejamento: `same_game` não prova o planner (`goaltest` prova).
- Trava `so_quick.py`: chat principal não lê nem roda runner; use `quick`. Runner só aceita `python tools/harness/<script>.py`; `campaign.js` roda por `campaign.py`.
- Modelo troca em fluxo médio e não vê o ouro acabar no motor real: validar plano novo com `jornada.py`.
- Presente de dezembro (15-31/12) fica desligado nos testes; `KA_ELDERMASS=1` liga no corerun (`tools/harness/datecheck.py`).

## Open questions
- Anos por etapa entre 130 e 170 ainda desconhecidos (pergunta do passo 13, não respondida).
