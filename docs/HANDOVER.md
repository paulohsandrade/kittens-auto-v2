# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-23

## Next step (read ONLY this section when /next runs)
Goal: **Fase 1** do `kittens-auto.js` v2: leitura, comida e início de jogo, com 0 mortes até o ano 50.
Route: sonnet+quick
Read first: `docs/ARCHITECTURE.md` (inteiro, aprovado); em `docs/GAME_KNOWLEDGE.md`, as partes A2 e C; `kittens-auto.js` (20 linhas, só o esqueleto).
Do:
1. `planejar()` só lê e devolve ações; `agir()` é o único que toca no jogo. Expor `planejar` em `window.kgAuto`.
2. Declarar os 20 parâmetros com os valores iniciais da seção 6, com mescla profunda das configurações.
3. Comida (seção 1): previsão fechada, 5 estações com clima frio, portão de moradia, farmers mínimos, catnip livre, emergência, autoconferência.
4. Início simples: coletar, campos, huts pelo portão, library, primeiras tecnologias, lenhadores e scholars, barn se o teto de catnip travar. Metas, armazéns e trocas ficam para as Fases 2 e 3.
5. Teste "zero sondas" em `tools/core/`: estado e `Math.random` iguais antes e depois de `planejar()`, em partida nova e nos saves `long-s1`.
6. 20 seeds até o ano 50 (segundos com script vazio), no Bash:
   `seq 1 20 | xargs -P 6 -I{} node tools/core/corerun.js --ticks 200000 --seed {} --fast-core --log 0`
Done when: nas 20 seeds, `deaths - startDeaths` = 0 e `errors` vazio; teste "zero sondas" passa; `timing.cycleMs / (ticksRun / 20)` ≤ 0,15 ms, com o recálculo do jogo medido à parte no `corerun.js`; gatinhos por seed informados.
Do NOT: aceitar "0 mortes" com vila parada (script vazio também dá 0 mortes, com 0 gatinhos; o antigo tinha média 32,5 no ano 50); usar `calcResourcePerTick(res, estação)` para prever o inverno; chamar `updateCaches`; pôr regra de segurança no genoma; começar a Fase 2.
Ask me before: mudar a arquitetura, afrouxar a segurança da comida ou acrescentar parâmetros.

## After that
- Fase 2: preços, metas, empregos e armazéns. **Descontar o bônus dos compendiums no teto de science** (ARCHITECTURE, "Armazéns").
- Fases 3 a 5: ARCHITECTURE, seção 8.

## Now
- Arquitetura, 20 parâmetros e regra do tempo (média ≤ 0,15 ms por ciclo do script) aprovados em 2026-12-23.
- `kittens-auto.js` ainda não decide nada. Branch `dev`.

## Gotchas
- Política pede confirmação; no núcleo Node ela falha em silêncio (GAME_KNOWLEDGE, "Pegadinhas da API").
- `loader.user.js` ainda baixa o script antigo.
- Até 31/12 o jogo dá +10 de felicidade (Eldermass): não compare com medições de outras datas.

## Open questions
- `docs/GAME_KNOWLEDGE.md` passou do limite de palavras: `/cleanup` ou classificar como "referência"?
