# Ticket 31: Partidas 6+: Renaissance e Anachronomancy

| | |
|---|---|
| Situação | Curto. **Completar na REVISÃO 3** |
| Fase / tamanho | C / um a dois chats |
| Depende de | 30 |
| Libera | 32 |
| Rota | sonnet + `quick`; planner na escolha |

## 1. História
Como dono, quero comprar Renaissance (750 de paragon) no ponto que dá o menor tempo total, e saber se Anachronomancy compensa antes.

## 2. As contas
Depois do Vitruvian, com paragon zerado:

| Reset com | Paragon por partida | 750 juntos depois de | Compra na partida |
|---|---|---|---|
| 320 gatinhos | 250 | 3 resets | 8 |
| 445 gatinhos | 375 | 2 resets | 7 |

(Contando o reset da 5ª partida como o primeiro.)

## 3. Perguntas para medir
1. Resets de 320 (mais partidas, mais curtas) ou de ~445 (menos, mais longas)? Ajuste: `resetAt`.
2. Comprar Renaissance assim que juntar 750, ou no fim da partida? O dono quer o ponto simulado: o desconto pode render mais gatinhos no mesmo reset.
3. Anachronomancy antes: só se a soma dos anos até a Renaissance cair.

## 4. Passos
1. Triagem no modelo com `campaign.py`, partidas 6 a 9, para as perguntas 1 a 3. Comparar soma de notas.
2. Os 2 melhores caminhos no motor real, 3 sementes, a partir dos saves do passo 30.
3. O melhor com 6 sementes. Gravar em `PERKS` e `resetAt`.

## 5. Critérios de aceite
- [ ] Renaissance comprada no motor real, 6 sementes, 0 mortes.
- [ ] Tabela dos caminhos, com anos totais até a compra.
- [ ] Anachronomancy: resposta com número.

## 6. Armadilhas
- Guardar 750 de paragon também dá bônus: gastar tudo de uma vez reduz a produção naquele momento.
- O modelo nunca foi conferido acima de 320 gatinhos: não decidir só por ele.
- Preço conferido no jogo: 750 (`js/prestige.js:133`). Ela só destrava depois da perk anterior da fila, o Vitruvian.
