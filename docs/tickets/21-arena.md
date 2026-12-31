# Ticket 21: Arena

| | |
|---|---|
| Situação | Curto. **Completar na REVISÃO 2** (passo 20) |
| Fase / tamanho | B / um chat |
| Depende de | 11, 13, 15, 20 |
| Libera | 22 a 26 |
| Rota | sonnet + `quick` |

## 1. História
Como dono, quero um campo de prova igual para todos, para saber qual jeito de decidir é melhor: Lista, Puro ou Híbrido.

## 2. O que construir
`tools/harness/arena.py`: recebe um candidato, dá a ele os mesmos inícios e o mesmo tempo, e julga no **motor real**.

| Peça | Definição |
|---|---|
| Inícios | 4 saves fixos: começo das partidas 1, 2, 3 e 4, gerados uma vez pela Jornada (`--reset-out`) e guardados em `tools/harness/saves/local/arena/` |
| Metas | 130, 170, 220 e 320, com as perks da partida |
| Busca | 30 min por início, 10 processos, no modelo |
| Julgamento | o melhor resultado joga 6 sementes no motor real |
| Portas | 0 mortes, mínimo de gatinhos, perks |
| Nota | `runScore` do passo 11, mediana das 6 |
| Saída | uma linha por início: `ARENA candidato inicio nota anos TT perks mortes chegaram/6`, e um JSON |

Candidato = um arquivo com `prepare(start, minutes) → {plan, settings}`. O Puro e o Híbrido decidem durante o jogo: para eles, `settings` liga o modo no script.

## 3. Passos
1. Gerar e congelar os 4 inícios. Anotar bônus, paragon e TT de cada um.
2. Escrever `arena.py` por cima de `jornada.py` (uma partida por vez, `--start`).
3. Modo `--smoke`: 1 minuto, 1 semente.
4. Rodar a **Lista duas vezes**, com sementes de busca 1 e 2. A diferença é o ruído.

## 4. Critérios de aceite
- [ ] Mesmo comando duas vezes, mesma semente de busca: resultado do motor real idêntico para o mesmo plano.
- [ ] Ruído anotado por início em EXPERIMENTS.
- [ ] Uma noite basta para os três candidatos (alvo: 6 h de busca, 1 a 2 h de jogo real).

## 5. Armadilhas
- Busca com limite por tempo não é reproduzível: guardar sempre o plano achado.
- Ruído maior que 5%: a regra de vitória não separa ninguém. Subir para 12 sementes antes de seguir.
- Se a partida 4 não chegar a 320 com ninguém, a nota do início 4 vira "gatinhos alcançados".

## 6. A completar na REVISÃO 2
Quantos finalistas por início vão ao motor real; se os inícios mudam; linhas exatas de `jornada.py`.
