# CHANGELOG (finished work, newest first; one line per change)
## Summary (max 12 lines: what the project can do now)
- No simulador, chega a theology (~ano 99), 1º templo, Astronomy (~ano 155) e Navigation (~ano 367), 45 gatinhos, com 0 mortes; 24,9 no ano 50; ainda não testado no jogo real.

## Log
- 2026-12-23 v2 Fase 3b-4 (Navigation; observatórios no teto de science, scaffolds; script 0.12.0): 20 seeds até ano 450 = Navigation 20/20 (ano 364/367/372), 45 gatinhos, 0 mortes, 0 erros, 0,49 ms/ciclo no pior (20 em paralelo), zeroprobe OK; gate reprova `fresh` 24,25 e `late` 55, sem mudança (490183c).
- 2026-12-23 v2 Fase 3b-3 (Astronomy depois do templo; bibliotecas e academias para o teto; script 0.11.0): 20 seeds até ano 200 = Astronomy 20/20 (ano 153/155/157), 45 gatinhos, 0 mortes, 0 erros, 0,43 ms/ciclo no pior (20 em paralelo), zeroprobe OK; gate reprova `fresh` 24,25 e `late` 55, sem mudança (90c4cd0).
- 2026-12-23 v2 Fase 3b-2 (1º templo depois de theology; ouro reservado antes de religião e trocas; script 0.10.0): 20 seeds até ano 150 = templo 20/20, theology mediana 99, 42 gatinhos, 0 mortes, 0 erros, 0,42 ms/ciclo no pior (20 em paralelo), zeroprobe OK; gate reprova `fresh` 24,25 e `late` 55, sem mudança (626389f).
<!-- - YYYY-MM-DD - <what changed, in plain words> (PR/commit) -->
- 2026-12-23 v2 Fase 3b-1 (philosophy, theology, manuscripts, melhorias de caça, academias para o teto; script 0.9.0): 20 seeds até ano 150 = theology e 1+ priest em 20/20 (ano 93/99/103), 0 mortes, 0 erros, 42,0 gatinhos; ano 50 = 0 mortes, 24,9; `gate.py` reprova `fresh` (24,25 vs 32,5) e `late` (55 vs 62,5), aceito pelo dono (a4d53c8).
- 2026-12-23 v2 Fase 3a (ferro, Currency, fundição só ligada enquanto falta ferro, Gold Ore e trocas; script 0.8.0): 20 seeds até ano 50 = 0 mortes, 0 erros, 34,3 gatinhos (33–36; com a fundição sempre ligada 31,4); 0 trocas (não compensam); zeroprobe OK; `gate.py` reprova só `late` (ano 200: 55 vs 62,5) (bb8b539).
- 2026-12-23 v2 Fase 2c-4 (priests com `faithShare`, upgrades de religião, praise; script 0.7.0): 20 seeds até ano 50 = 0 mortes, 0 erros, 33,5 gatinhos; zeroprobe OK; `gate.py` reprova só `late` (ano 200: 55 vs 62,5), igual à 0.6.0; priests só em saves com Theology (10ae5e3).
- 2026-12-23 v2 Fase 2c-3 (Tradition comprada: Writing, anfiteatro, caçadores e caça em lote para pergaminho): 20 seeds até ano 50 = 20/20 com Tradition, 0 mortes, 0 erros, 33,5 gatinhos (33–34; antes 36,0), zeroprobe OK; Monarchy ainda não (7d9c020).
- 2026-12-23 v2 Fase 2c-2 (líder por lista `leaderTraits`, Civil Service): 20 seeds até ano 50 = 0 mortes, 0 erros, 36,0 gatinhos (34–37); regra nova: no ano 50 só reprovam mortes ou erros (09d15f2, 353b452). Políticas testadas e não entraram: 0 compradas, média 34,6 (5122937).
- 2026-12-23 v2 Fase 2c-1 (caça e luxos): 20 seeds até ano 50 = 0 mortes, 0 erros, 36,2 gatinhos (36–37; antes 34), ~0,13 ms/ciclo sozinho (até 0,30 em paralelo), zeroprobe OK (2c4058a).
- 2026-12-23 Runner: barra de progresso e ETA passam a contar todos os jogos do job (seeds e gate) (55dd14d).
- 2026-12-23 v2 Fase 2b (pasture, aqueduct, academy, enxadas e machados por T(130); `tools/harness/seeds.py`): 20 seeds até ano 50 = 0 mortes, 0 erros, 34 gatinhos (antes 18; script antigo 32,5), ~0,1 ms/ciclo sozinho (até 0,27 em paralelo), zeroprobe OK (9a18560, 05fd46c).
- 2026-12-23 v2 Fase 2a (preço em trabalho, meta de moradia, fabricação, armazéns): 20 seeds até ano 50 = 0 mortes, 0 erros, 18 gatinhos (antes 14), script ≤0,045 ms/ciclo, zeroprobe OK; testes com várias seeds passam a ser só pelo runner (d802967, aa92654).
- 2026-12-23 Runner de testes no PC (`tools/runner/`, 1 job por vez) e regra de sempre fazer merge do PR (d778ff1, a421bb2).
- 2026-12-23 v2 Fase 1 (leitura, comida, início): 20 seeds até ano 50 = 0 mortes, 0 erros, 14 gatinhos em todas (teto de madeira, falta armazém da Fase 2), script ≤0,027 ms/ciclo, zeroprobe OK.
- 2026-12-23 - Arquitetura do v2 escrita e aprovada; GAME_KNOWLEDGE ampliado com fórmulas conferidas no código e a previsão de catnip validada em 5 saves (c0164f7, 4063d45, d65130e).
