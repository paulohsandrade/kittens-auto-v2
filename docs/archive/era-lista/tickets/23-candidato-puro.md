# Ticket 23: Candidato Puro

| | |
|---|---|
| Situação | Curto. **Completar na REVISÃO 2** |
| Fase / tamanho | B / um a dois chats; quebrar antes de começar |
| Depende de | 15, 21 |
| Libera | 25 |
| Rota | sonnet + `quick`; desenho final pelo planner |

## 1. História
Como dono, quero testar um script sem lista, que a cada momento compra o que mais adianta a meta, como faria um bom jogador.

## 2. A regra
Tudo medido em **anos**:

```
valor da compra = (anos até a meta sem ela) − (anos até a meta com ela) − (espera para pagar)
```

Compra-se o maior valor positivo. Simular a partida inteira para cada item seria lento; por isso, preços por recurso:

1. **Meta atual:** a próxima casa e o que ela exige (tecnologia, armazém, energia).
2. **Preço de cada recurso, em anos:** quantos anos 1 unidade economiza para a meta. Recurso que limita tem preço alto; recurso com estoque cheio, zero.
3. **Conversões:** craft e troca valem quando o que sai vale mais que o que entra.
4. **Empregos:** o próximo gatinho vai para onde produz mais valor por ano. Fazendeiros primeiro (0 mortes).
5. **Prédio que produz ou guarda:** ganho anual × anos restantes, menos o preço.
6. Lua, perks e worship entram com o ganho deles na nota do 11.

## 3. Passos
1. Protótipo só no modelo: `tools/model/pure.js`. Alvo da partida 1: até 110% dos anos da Lista.
2. Se passar, ligar ao script como modo (`params.mode = 'pure'`), usando os mesmos executores (`buy`, empregos, trocas).
3. Quatro inícios na arena.

## 4. Critérios de aceite
- [ ] 4 resultados na arena, 6 sementes, 0 mortes.
- [ ] Cada decisão explicável em uma linha no log: item, valor, segundo colocado.
- [ ] Decisão em menos de 50 ms por ciclo.

## 5. Armadilhas
- Compra gulosa não vê combinações (armazém → casa → tecnologia). O item vale junto com o que ele destrava: usar `withRequirements`.
- Já existem peças: `laborplan.py` e a troca de empregos no modelo. Reaproveitar.

## 6. Se falhar
Protótipo acima de 130% da Lista na partida 1 depois de um chat: registrar "Puro eliminado no modelo" e não levar ao script. É um resultado válido para o passo 25.
