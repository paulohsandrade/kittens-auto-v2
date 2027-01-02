# Ticket 22: Run 4 e a queima de Paragon

| | |
|---|---|
| Situação | Depois do MVP |
| Tamanho | 1 sessão: código pequeno (~50 linhas) e 1 corrida |
| Depende de | 21 |
| Libera | 23 |
| Rota | sonnet + `quick`; revisão do `planner` |

## 1. História
Como dono, quero a Run 4 completa: 320 gatinhos, Chronomancy, Astromancy, e o resto do Paragon queimado antes do reset.

## 2. Situação hoje
- Conta: a Run 3 rende 150; Chronomancy 25 + Astromancy 50 = 75; sobram 75 para queimar. A Run 4 rende 250.
- Queimar já existe no script (`burnRest`, `kittens-auto.js` L454-470), com número de run fixo (`BURN_RUN`).
- Achados do 21 sobre a chegada a 320: (preencher aqui, se houver).

## 3. Regras
- `contract.burnBeforeReset === true`: depois dos perks e antes do `closeRun`, queimar todo o Paragon que sobrou. Ação sem volta: `backup` antes, e respeitar a chave `burnParagon`.
- Nenhum teste de número de run no código: quem sabe é o contrato.
- Comida depois da queima: a mesma regra dos perks (`survival.check`).

**Fora do escopo:** decidir sozinho se queimar vale a pena (a comparação é o 23).

## 4. Implementação, em ordem
1. `campaign.js` e `tools/harness/contracts-run4.json`: run 4 com 320, os dois perks e a queima.
2. Trecho do cérebro: passo da queima no fechamento, reusando a compra do `burnRest`.
3. Caso no teste `perks`: com a opção, sobra 0; sem ela, sobra o resto.

## 5. Medir
Run 4, 3 sementes, a partir dos resets da Run 3 (`t20_r123`), `--stall 150`, saída `t22_r4`. Guardar também um reset **sem** queimar, da mesma partida, para o 23.

## 6. Critérios de aceite
- [ ] 3 de 3 chegam a 320, com os 2 perks, Paragon 0 antes do reset, 0 mortes.
- [ ] Anos e TT anotados no BACKLOG.
- [ ] Dois saves de início da Run 5 por semente: queimado e guardado.
- [ ] Critério de revisão do README.

## 7. Armadilhas
- Karma e Paragon queimado têm limites decrescentes próprios: anotar o bônus antes e depois.

## 8. Se falhar
Não chegou a 320: diagnóstico de até 3 causas pelo `planner`, nas regras do 14, e **um** conserto geral no mesmo chat. Se ainda assim não chegar, fechar com a tabela e levar ao dono.

## 9. Entrega
Commit: `feat: burn leftover paragon when the contract asks`.
