# Ticket 07: Sobrevivência

| | |
|---|---|
| Situação | Feito |
| Tamanho | 1 sessão: código, `survival.js` (~120 linhas) e `test.js` |
| Depende de | 05 |
| Libera | 09 |
| Rota | sonnet + `quick`; revisão do `planner` |

## 1. História
Como dono, quero 0 mortes, com a regra de comida separada do resto e valendo antes de qualquer conta.

## 2. Situação hoje
O script já faz isso e não tem mortes. Em `kittens-auto.js`: `catnipMult` L328, `eaten` L339, `food` L349, `farmers` L361, `perK` L375, `reserve` L377, `houseUnsafe` L390, `energySafe` L787, `foodMargin` (grep).

## 3. Regras
- **Portar** as fórmulas, sem mudar nenhuma. Não é hora de melhorar comida.
- Únicos nomes permitidos: `catnip`, `energy`, `farmer`.
- `energySafe` hoje depende de `late()` (130 gatinhos) e de `mem`: levar só a conta (consumo até 95% da produção de inverno), valendo em qualquer fase.
- `HOUSES` (lista de casas) vira: qualquer ação com efeito `maxKittens`.

**Fora do escopo:** escolher o que produzir; trocar as funções antigas do script.

## 4. Implementação, em ordem
1. `survival.js` com `check`, `minFarmers` e `reserve`, no formato de `CONTRATOS.md`. Recebem `game` e `W`; sem variável global nem memória.
2. Teste `food` no `test.js`. Para comparar com o script, abrir uma cópia do texto de `kittens-auto.js` **na memória** e, antes do `})();` final, acrescentar `globalThis.__t = { food, farmers, reserve, houseUnsafe, energySafe };` (modelo de carga: `tools/core/zeroprobe.js` L9-11). O arquivo não muda.

## 5. Testes (`python tools/harness/brain.py food`)
| Caso | Esperado |
|---|---|
| fazendeiros | `minFarmers` igual ao `farmers` do script nos 13 saves |
| reserva | igual, com diferença até 0,1% |
| casas | mesmo veredito de `houseUnsafe` para toda ação com `maxKittens` |
| energia | veredito igual ao de `energySafe` nos saves com 130 ou mais; nos outros, listar diferenças e explicar |
| faminto | em cópia, com catnip 0 no outono: toda casa vetada e `minFarmers` maior que 0 |
| só leitura | save idêntico antes e depois |

Diferença de energia listada pelo teste: abaixo de 130 gatinhos o cérebro aplica o limite de energia em qualquer fase (seção 3), então só veta a mais que o script (lado seguro).

## 6. Critérios de aceite
- [x] Os seis testes passam.
- [x] Critério de revisão do README (o `planner` confere também que só há os três nomes).

## 7. Armadilhas
- `farmers` é chamado no script com consumo aumentado por gatinhos a caminho (`kittens-auto.js` L3788): portar também essa conta, ou faltará comida quando nascerem.
- Inverno frio é sorteado; a conta antiga já usa o pior caso. Não trocar por média.

## 8. Se não couber
Versão mínima: comida e moradia. Energia fica com o `energySafe` do script, chamado pelo veto do ticket 10.

## 9. Entrega
Commit: `feat: survival rules for the brain, same as the script`.
