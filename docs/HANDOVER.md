# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-23 by /finish

## Next step (read ONLY this section when /next runs)
Goal: BACKLOG 1, **Fase 2b**: comida e produção, com notas por T(130), para passar de 18 gatinhos.
Route: sonnet+quick
Read first: `docs/ARCHITECTURE.md` seções 1, 3 e 5; em `kittens-auto.js`, `chooseGoal`, `storageFor`, `analyseFood`; em `docs/GAME_KNOWLEDGE.md`, buscar `pasture`, `aqueduct`, `academy`.
Do:
1. Candidatos pasture, aqueduct, academy e upgrades de comida/produção da oficina (com as techs que faltarem); nota = ganho em T(130) ÷ tempo para pagar; `minGain` e `switchMargin`.
2. `node tools/core/zeroprobe.js` e o teste rápido do CLAUDE.md.
3. 20 seeds até o ano 50 **pelo runner** (o runner só aceita `python tools/harness/*.py`: se faltar, criar um script que rode `corerun.js` nas seeds e imprima uma linha de resumo).
Done when: 20 seeds com 0 mortes e `errors` vazio; zeroprobe OK; ≤ 0,15 ms por ciclo; média ≥ 25 gatinhos (referência do script antigo no ano 50: 32,5).
Do NOT: afrouxar a segurança da comida; pôr regra de segurança no genoma; chamar `updateCaches`; começar a Fase 2c ou 3; rodar várias seeds direto no chat.
Ask me before: mudar a arquitetura ou acrescentar parâmetros.

## After that
- BACKLOG 2 (Fase 2c: caça, luxos, líder, políticas, priests; `gate.py` passa), depois 3 a 5: ARCHITECTURE, seção 8.
- **Descontar o bônus dos compendiums no teto de science** quando ele for usado (ARCHITECTURE, "Armazéns").

## Now
- Fase 2a pronta em `kittens-auto.js` (0.2.0): 20 seeds até o ano 50, 0 mortes, 18 gatinhos em todas, ≤ 0,045 ms por ciclo. `gate.py` não rodado; não testada no jogo real.
- Trava em 18 no portão da comida (não há inverno seguro para mais gente).
- Meta atual: o mais barato em trabalho entre casa (com armazém), mine, workshop e library; ainda sem notas por T(130).
- Runner de testes em `tools/runner/` (uso no CLAUDE.md); só aceita scripts `python tools/harness/*.py`.
- Testes: `tools/core/zeroprobe.js`; `corerun.js` mede `recalcMs` à parte.

## Gotchas
- Política pede confirmação; no núcleo Node ela falha em silêncio (GAME_KNOWLEDGE, "Pegadinhas da API").
- `loader.user.js` ainda baixa o script antigo.
- Até 31/12 o jogo dá +10 de felicidade (Eldermass): não compare com medições de outras datas.

## Open questions
- <none>
