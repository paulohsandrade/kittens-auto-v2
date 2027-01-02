# Ticket 32: FIM DA QUEST (REVISÃO 4)

| | |
|---|---|
| Situação | Curto. Completo para o uso |
| Fase / tamanho | C / meio chat e fila longa |
| Depende de | 31 |
| Libera | teste do dono no jogo real |
| Rota | sonnet + `quick`; revisão pelo planner |

## 1. História
Como dono, só volto a testar no meu jogo quando a simulação fizer a quest inteira, várias vezes, sem morte.

## 2. Passos
1. Congelar a versão do script (commit) e não mudar nada até o fim da bateria.
2. Rodar **6 Jornadas completas**, da partida 1 até a Renaissance, com sementes nunca usadas nas buscas.
3. `gate.py` na mesma versão.
4. Rodar a mesma versão no navegador (`plannerbrowser.py`), num save de teste perto de um reset: painel, chaves e auto-reset.
5. Montar o relatório: tempo total por Jornada, tabela por partida, ordem das compras.

## 3. Critérios de aceite
- [ ] 6 de 6 completas, 0 mortes, 0 erros.
- [ ] Mínimos e compras iguais aos combinados.
- [ ] `gate` PASS.

## 4. REVISÃO 4 e entrega ao dono
1. Planner confere a tabela contra a definição da quest no `docs/PLAN.md`.
2. **Roteiro de teste para o dono**, em português simples: exportar o save antes, quais chaves ligar, o que esperar por dia, quando parar.
3. **Aviso obrigatório:** com o save dele já acima de 130, ligar o auto-reset faz o jogo resetar em cerca de 60 segundos. Padrão: desligado.
4. Quem liga e quem publica é o dono.

## 5. Se falhar
Uma Jornada falhou: voltar ao ticket da parte culpada, corrigir e repetir **as seis**, com sementes novas.
