# Ticket 21: Alcance até 320 gatinhos

| | |
|---|---|
| Situação | Depois do MVP |
| Tamanho | 1 sessão: código em `world.js` e `data.js`, ~120 linhas, e 1 corrida |
| Depende de | 20 |
| Libera | 22 |
| Rota | sonnet + `quick`; revisão do `planner` |

## 1. História
Como dono, quero que o cérebro enxergue tudo o que o jogo oferece até 320 gatinhos, inclusive Espaço e políticas.

## 2. Situação hoje
- A Run 3 vai a 220. Até 320 podem ser precisos prédios espaciais, missões, políticas e recursos que o cérebro ainda não lê bem.
- O script antigo tem o código da Lua (`moonList`, `moonRestart`) atrás da chave `Moon`.

## 3. Regras
- Completar só a **leitura** (tipos `p`, `sm`, `sp` e recursos que faltarem). Nenhuma regra de decisão nova.
- Política exclui outras: emitir `blocks` no `read` (hoje falta) e tratar na cadeia como "fecha", o contrário de `opens`. Uma política só é candidata se o que ela fecha não estiver no `path`.
- Política tem `evaluateLocks` (`needs` com `null`), que o 08 deixa infinito: trocar por condições em `data.js` (exemplo: uma de duas políticas **e** um prédio).
- Ações espaciais respeitam a chave `Moon` do painel (por `data.toggles`); nos testes do cérebro ela fica ligada.

**Fora do escopo:** queima e perks da Run 4 (22); Time, Void e desafios.

## 4. Implementação, em ordem
1. Rodar `brain.py world` e `predict` com saves acima de 220 (da corrida `t20_r123`, run 3) e listar o que falta.
2. Completar `world.js` e, se for fato que o jogo não expõe, `data.js`.
3. `reach` com objetivo de 320 em cada save da Run 3: tempo finito.

## 5. Medir
Uma corrida: Run 4 com 1 semente, a partir do reset da Run 3 (`t20_r123`), meta 320, sem perks, `--stall 150`, saída `t21_r4`.

## 6. Critérios de aceite
- [ ] `world`, `predict` e `reach` passam nos saves novos.
- [ ] Em cópia: política comprada fecha os seus `blocks`; política fechada tem `needs` sem `null` e tempo finito no `reach`.
- [ ] `sm` e `sp`: preço, `grow` e `opens` iguais aos do jogo; prédio só abre com planeta e prédio liberados.
- [ ] `t21_r4` termina; chegou a 320 ou a causa está anotada na seção 2 do 22.
- [ ] As Runs 1 a 3 não mudaram para pior: teste `decide` nos 13 saves com tabela antes e depois.
- [ ] Critério de revisão do README.

## 7. Armadilhas
- Prédio espacial tem preço e efeito por planeta; `spaceRatio` já está na conta do jogo.
- Óleo e urânio para missão: são recursos comuns; não criar reserva.

## 8. Se não couber
Versão mínima: `sm` e `sp`. Políticas ficam de fora do cérebro (continuam não compradas) e vão para "Ideias".

## 9. Entrega
Commit: `feat: brain reads space and policies`.
