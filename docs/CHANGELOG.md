# CHANGELOG (finished work, newest first; one line per change)
## Summary (max 12 lines: what the project can do now)
- No simulador, joga o início até 18 gatinhos com 0 mortes; ainda não testado no jogo real.

## Log
<!-- - YYYY-MM-DD - <what changed, in plain words> (PR/commit) -->
- 2026-12-23 v2 Fase 2a (preço em trabalho, meta de moradia, fabricação, armazéns): 20 seeds até ano 50 = 0 mortes, 0 erros, 18 gatinhos (antes 14), script ≤0,045 ms/ciclo, zeroprobe OK; testes com várias seeds passam a ser só pelo runner (d802967, aa92654).
- 2026-12-23 Runner de testes no PC (`tools/runner/`, 1 job por vez) e regra de sempre fazer merge do PR (d778ff1, a421bb2).
- 2026-12-23 v2 Fase 1 (leitura, comida, início): 20 seeds até ano 50 = 0 mortes, 0 erros, 14 gatinhos em todas (teto de madeira, falta armazém da Fase 2), script ≤0,027 ms/ciclo, zeroprobe OK.
- 2026-12-23 - Arquitetura do v2 escrita e aprovada; GAME_KNOWLEDGE ampliado com fórmulas conferidas no código e a previsão de catnip validada em 5 saves (c0164f7, 4063d45, d65130e).
