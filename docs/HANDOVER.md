# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-30

## Next step (read ONLY this section when /next runs)
Goal: BACKLOG item 6: partida nova do modelo trava em 36 gatinhos (DECISIONS_MAP passo 1).
Route: sonnet+quick.
Read first: `docs/BACKLOG.md` item 6; `docs/DECISIONS_MAP.md` passo 1; `kittens-auto.js:2280` (`function adapt`, grep `adapt(` antes de ler); `tools/model/planner.js` (grep `adapt(`); em `docs/GAME_KNOWLEDGE.md` grep `36|gatinhos`.
Do: 1. Se não couber num chat, quebrar em passos no BACKLOG e fazer só o primeiro. 2. Achar por que a partida nova (`P.adapt(null, champ)`) para em 36 gatinhos, com ou sem `fullPlan`. 3. Corrigir e testar pelo runner.
Done when: chega a 130; diferença para o jogo ≤ 5% na mediana.
Do NOT: sondas que mutam o jogo; mais de 1 job pesado por vez.
Ask me before: ligar `fullPlan` por padrão ou usar o save do dono.

## After that (ordem do BACKLOG, depois do item 6)
- Item 8: igualar modelo e follower (siderúrgicas, exploradores, emergência).
- Item 1: placar da campanha (vários resets).
- Item 7: relatório de desperdício (só leitura).
- Item 9: tabela de anos e custo da regra do TT.
- Item 10: trocar a régua do planner.
- Item 11: preços por recurso.
- Item 12: empregos por preço, com priests.
- Item 13/14 (condicionais, só se o item 7 mostrar perda): conversões por preço; bloco Comércio.
- Item 2: experimento do otimizador (adiado, depois dos passos 1 a 8).
- Item 3: campanha de Metaphysics completa.
- Item 5: ticks lentos no `fastcore.js` (só se virar gargalo).
- Item 4: segunda leva (F5, unicórnios, F6, F7).

## Now
- Fila (BACKLOG): 6 → 8 → 1 → 7 → 9 → 10 → 11 → 12 → 13/14 → 2 → 3 → 5 → 4.
- Chegada dos anciões no modelo (`e4c6d85`): 3,5%/ano por Pirâmide Negra (+10% por marcador), acumulada em vez de sorteada; comércio encurta a visita. Paridade 0%, foto 0 fora, 0 mortes.
- Comércio/embaixadas entram no plano completo (7.8); dono aprovou em "Observe only".
- O modelo do 7.7 está na `main`; o loader o entrega ao jogo real. `observeOnly` vem desligado.
- `fullPlan` desligado no script; não medido se ligá-lo deixa o jogo mais rápido.
- 7.6: o script executa `sm:`, `sp:`, `em:`, `tr:`, `am:um`, `ex:um`; Lua bloqueada; testado só em jogo descartável.
- k130: 378,5 anos em 24 seeds, 0 mortes; não mede o modelo novo.
- Não provado no save real: ações novas, conversão, botão Moon, energia 3.8.0, promoção, Adore/Transcend, painel. "Congelamento" g48 y45: suspeita.

## Gotchas
- Trava `.claude/hooks/so_quick.py`: o chat principal não busca, não lê arquivo grande e não roda o runner; delegar ao `quick`.
- O jogo local é 1.6.1.11 e o script conhece 1.6.1.12: ações sem volta e novas ficam travadas; teste precisa setar `game.telemetry.version`.
- Teste que rebaixa prédios precisa limpar `kgAuto.planner.hold` e `.seen`.
- `phototest.py` "0 falhas" não olha valores: ver coluna "fora" em `docs/PHOTO_REPORT.md` (gerado; não editar).
- `tools/model/corpus/` é antigo (sem `racas`) e não vai para o git.
- Fora de `relGame`, o `E` do modelo é nulo: proteger leituras novas.
- `gen.js`: item em `CALC` perde os efeitos da tabela (repor em `efeitos`, `model.js`).
- `trocar` usa `stk[0]`: teste direto precisa setá-lo antes.
- O plano completo aceitou `em:`/`tr:` de raças ainda fechadas sem `ex:um` (provavelmente ignorados; não verificado).

## Open questions
- Ligar `fullPlan`? Só depois de medir o ganho.
