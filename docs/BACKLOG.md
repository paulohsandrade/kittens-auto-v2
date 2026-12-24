# BACKLOG (priority order; /finish proposes the top items as next steps)
(Compendiums saíram da 3b: só são necessários a partir de Architecture; ver na 3c/3d.)
1. Velocidade: `wake.js` lê os preços da meta do v2; validar `wake 200` em 4 variantes x 24 seeds - small - pronto quando: 0 mortes e mesma ordem do ciclo 20.
2. Velocidade: eliminar os ticks lentos por estoque baixo de madeira/minério no `fastcore.js` - medium - pronto quando: saves idênticos no `same_game.py`.
3. Fase 4 rodada 2: conectar `growthW`, `cultureW`, `sideDelay`, `storageSlack` e otimizar (testar `shipW`=2); baixar T(130) de ~663 para menos de 605,8 - medium - pronto quando: ganho em seeds novas, ciclo 20, 24/24, 0 mortes.
4. Promover a campeã para `main`: ajustar a régua `fresh` do `gate.py` (hoje 28,0; precisa >= 31) e merge - medium - depois do item 3; baselines só com ok do dono.
5. Fase 5: jogo real no navegador (inclui a compra de política) e `loader.user.js` apontando para o v2 - small - só com autorização do dono.

## Done
- Perfil de velocidade (2026-12-24): o motor é o gargalo (69-75%); `wake 200` mediu 241 partidas/hora contra 99; `docs/PERF_PROFILE.md`.
- Fase 4 rodada 1 (2026-12-24): `faithShare` 0,02; 24 seeds novas 663,5 vs 684,2, 0 mortes.
- Velocidade antes da Fase 4 (2026-12-24): script 21% mais rápido, busca no Node, ciclo 40 na triagem, ~114 partidas/hora.
- Ferro e carvão no final (2026-12-24): T(130) em 24/24 seeds, média 678,6 (antes 772,2), 0 mortes.
- Fase 3d + platô de 103 (2026-12-24): T(130) em 19/24 seeds, média 772,2 (antigo ~605,8), 0 mortes; `fresh` 28,0 aceito como falha conhecida.
- Fase 3c-4: lotes de navios, harbor, compendiums, Concrete Huts (2026-12-23): 20 seeds até 500, 0 mortes, 0 erros; architecture 20/20 (237), physics 20/20 (358), electricity+ 0/20; 75 gatinhos (antes 64); ano 50 24,9; gate late 62,0, fresh 24,75; pior ciclo 0,87 ms (meta 0,15 já estourada). Concrete Huts: cadeia provada a partir de save (ano 613), não alcançada do zero até 800 (82 gatinhos).
- Fase 3c-3: aço, carvão, Ironwood Huts (2026-12-23): 20 seeds, 0 mortes, 0 erros; Ironwood 20/20 (anos 169-174); no ano 300: 64 gatinhos (antes 46), Navigation 20/20 (189-194), titânio 19/20; ano 50 24,9; gate `late` 62,0 (antes 55; ref 62,5), `fresh` 24,75.
- Fase 3c-2: navio, Zebras, titânio (2026-12-23): 20 seeds, 0 mortes, 0 erros; titânio 20/20 (anos 212-224), goldOre e troca 20/20; ano 50 24,9; gate `late` 55, `fresh` 24,75.
- Fase 3c-1: produção de ferro (2026-12-23): 20 seeds, 0 mortes, 0 erros; Navigation mediana no ano 197 (antes 367), 47 gatinhos; ano 50 em 24,9; gate `late` 55 (igual), `fresh` 24,25.
- Fase 3b-4: Navigation (2026-12-23): 20 seeds até o ano 450, 0 mortes, 0 erros, Navigation em 20/20 (anos 364 a 372; meta: 18/20 até o ano 380), 45 gatinhos.
- Fase 3b-3: Astronomy (2026-12-23): 20 seeds até o ano 200, 0 mortes, 0 erros, Astronomy em 20/20 (anos 153 a 157; meta: 18/20 até o ano 160), 45 gatinhos.
- Fase 3b-2: 1º templo e gasto de religião (2026-12-23): 20 seeds até o ano 150, 0 mortes, 0 erros, templo e theology em 20/20 (ano mediano 99), 42 gatinhos; gate reprova `fresh` e `late` como antes (esperado).
- Fase 3b-1: theology e priests (2026-12-23): 20 seeds até o ano 150, 0 mortes, 0 erros, theology e priest em 20/20 (ano mediano 99), 42 gatinhos; ano 50 caiu para 24,9 (aceito pelo dono).
- Fase 3a: ferro e primeiras trocas (2026-12-23): fundição só ligada enquanto falta ferro; 20 seeds até o ano 50, 0 mortes, 0 erros, 34,3 gatinhos; gate só reprova `late` (55). Requisito de Gold Ore e trocas passou para a 3c por decisão do dono.
- Fase 0: arquitetura e genoma aprovados (2026-12-23).
- Fase 1: leitura, comida, início e "zero sondas" (2026-12-23): 20 seeds até o ano 50, 0 mortes, 14 gatinhos.
- Fase 2a: preço em trabalho, meta de moradia e armazéns (2026-12-23): 20 seeds até o ano 50, 0 mortes, 18 gatinhos (trava no portão da comida), ≤ 0,045 ms por ciclo.
- Fase 2b: notas por T(130) para comida e produção (2026-12-23): 20 seeds até o ano 50, 0 mortes, 34 gatinhos em todas, ~0,1 ms por ciclo.
- Fase 2c-1: caça e luxos (2026-12-23): 20 seeds até o ano 50, 0 mortes, 36.2 gatinhos (antes 34).
- Fase 2c-2: líder por lista de traços (2026-12-23): 20 seeds até o ano 50, 0 mortes.
- Fase 2c-3: Tradition comprada no simulador (2026-12-23): 20/20 seeds, 0 mortes, 33,5 gatinhos.
- Fase 2c-4: priests e religião (2026-12-23): 20/20 seeds, 0 mortes, 33,5 gatinhos; `gate.py` só reprova `late` (esperado até a Fase 3). Fase 2c fechada.
- Runner de testes no PC (`tools/runner/`, 1 job por vez) (2026-12-23).

## Open questions for the user
- <none>
