# Ticket 12: Empregos e fábricas

| | |
|---|---|
| Situação | A fazer |
| Tamanho | 1 sessão: código, `kittens-auto.js` (trecho do cérebro) e `brain.js`, ~120 linhas |
| Depende de | 11 |
| Libera | 13 |
| Rota | sonnet + `quick`; revisão do `planner` |

## 1. História
Como dono, quero os gatinhos e as fábricas trabalhando no que falta de verdade, sem ficar trocando a toda hora.

## 2. Situação hoje
- O trecho do cérebro ainda usa o `assignJobs` antigo (`kittens-auto.js` L3783), que tem nomes e regras próprias.
- `timeTo` já devolve `alloc`: quantos trabalhadores cada emprego precisa para o `target`.
- Fundição: o código antigo liga e desliga por nome (L3755-3768), com mínimos de madeira e minério.

## 3. Regras
**Empregos**
1. `survival.minFarmers` primeiro.
2. Luxo: o jogo consome peles, marfim e afins; `base` negativa de um recurso que dá felicidade é coberta se o ganho de produção pagar os trabalhadores. Mesma conta de nota, com `whatIf` na felicidade.
3. O resto segue `D.alloc`.
4. Gatinhos que sobram vão para o recurso do próximo item de `D.top`; se não houver, para o de maior valor no `path`.
5. **Histerese:** só mover se o tempo até o `target` cair mais de 10%, ou se faltar fazendeiro (aí, na hora). Mover no máximo o necessário.
6. Empregos de `data.manualJobs` (`CONTRATOS.md`) postos pelo jogador ficam como estão.

**Fábricas** (qualquer prédio que consome um recurso para fazer outro)
- Ligada se `tempo até o target` com ela ligada for menor ou igual ao sem ela. Um prédio por vez, do maior consumo para o menor.
- Se um insumo está em queda e vai acabar antes de um ciclo, desligar o que for preciso para não zerar.

**Fora do escopo:** líder e promoção (o `makeLeader` e o `lead` antigos ficam só se não citarem regra por run; senão, só `makeLeader`); empregos da Lua.

## 4. Implementação, em ordem
1. `brain.jobs(W, D, now) -> { [emprego]: n }` e `brain.plants(W, D) -> { [id]: ligados }`, puros.
2. Em `brainCycle()`, aplicar com `village.assignJob`/`unassign` como o `assignJobs` antigo faz no fim dele (o `quick` traz o trecho) e com o controlador de prédio (modelo L3762-3767).
3. Remover a chamada ao `assignJobs` antigo do trecho do cérebro.

## 5. Testes
- `python tools/harness/brain.py jobs`: nos 13 saves, soma dos empregos = gatinhos livres; fazendeiros >= mínimo; chamar duas vezes seguidas dá o mesmo resultado.
- Oscilação: em 120 anos, contar mudanças de emprego por ano; sem gatinho novo nem troca de alvo, no máximo 4 por ano (uma por estação).
- Corrida: comando do 10, com `--years 200 --out t12_on`.
- Revisão do README.

## 6. Critérios de aceite
- [ ] Testes `jobs` e oscilação passam.
- [ ] 200 anos: 0 erros, 0 mortes.
- [ ] Nenhuma trava da tabela da `PROPOSTA_V4.md`, seção 5, é alcançada com a chave ligada (o `planner` confere a lista, uma a uma).
- [ ] Tempo médio do script por ciclo anotado (limite do projeto: 0,15 ms; medir no corerun, campo `timing.cycleMs`).
- [ ] Critério de revisão do README.

## 7. Armadilhas
- Felicidade muda com o número de gatinhos e com luxo: recalcular o `perWorker` na decisão, não a cada ciclo.
- Desligar fábrica muda a energia: conferir `survival` depois.

## 8. Se não couber
Versão mínima: luxo mantido no nível atual (caçadores que cobrem o consumo), sem a conta de felicidade; fábricas só com a regra do insumo em queda. O tempo por ciclo acima do limite não reprova aqui: vai para a tabela do 13.

## 9. Entrega
Commit: `feat: brain assigns jobs and runs converters`.
