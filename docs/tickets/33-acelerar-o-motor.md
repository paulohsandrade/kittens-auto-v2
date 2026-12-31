# Ticket 33: Acelerar o motor

| | |
|---|---|
| Situação | Curto. Depois da quest; antecipar só com o sim do dono |
| Fase / tamanho | Extra / um chat |
| Depende de | nada; não rodar durante uma medição |
| Libera | medidas mais baratas |
| Rota | sonnet + `quick` |

## 1. História
Como dono, quero testes mais rápidos, sem mudar nenhum resultado.

## 2. Situação hoje
- Motor em Node: 104 a 159 mil ticks por segundo; cerca de 159 partidas de 130 por hora.
- Perto de 65% do tempo é o próprio script, não o jogo.
- Pista registrada: ticks ficam lentos quando o estoque está baixo (`tools/core/fastcore.js`). Causa não confirmada.
- Ferramentas: `perfsplit.py`, `speedprof.py`, `profile.py`.

## 3. Passos
1. Perfil da partida 1 e da 3 (a longa): 5 funções mais caras.
2. Confirmar ou descartar a pista do estoque baixo.
3. Uma mudança por vez, só no motor de teste (`tools/core/`) ou em cache de leitura no script.
4. Depois de cada uma: `same_game.py --seeds 6` **idêntico**.

## 4. Critérios de aceite
- [ ] Partidas idênticas às de antes, bit a bit.
- [ ] Ganho ≥ 20% em partidas por hora; senão, desfazer.

## 5. Quando vale antecipar
Se a fila da arena (21 a 24) ou da Jornada passar de uma noite. Nesse caso, pedir o sim do dono.
