# Ticket 20: Prova final do MVP

| | |
|---|---|
| Situação | A fazer |
| Tamanho | 1 sessão: só medição, com sementes novas e contrato surpresa |
| Depende de | 18 (ou 19) |
| Libera | 21 |
| Rota | sonnet + `quick`; auditoria final do `planner` |

## 1. História
Como dono, quero a prova de que o cérebro é geral mesmo: sementes que ele nunca viu e uma meta inventada, sem mudar o código.

## 2. Números a bater
| Medida | Passa |
|---|---|
| Runs 1 -> 2 -> 3, sementes 11 a 13 | 3 de 3 chegam, todos os perks, 0 mortes, 0 travas |
| Tempo total e TT | não piores que a régua onde ela terminou; senão, os números fixos da proposta |
| Contrato surpresa A: 150 gatinhos + Chronomancy, save de início da Run 2 | chega, com o perk |
| Contrato surpresa B: 100 gatinhos, sem perk, do zero | chega; anos menores que os da Run 1 |
| Saves do meio | nenhum trava |

## 3. Regras
- Código congelado no commit do 18 ou 19. Qualquer mudança invalida a prova.
- Os contratos surpresa vão em `tools/harness/contracts-surpresa.json`; nenhum foi usado antes.

## 4. Execução, em ordem
```
bash tools/runner/run.sh t20_r123 "python tools/harness/jornada.py --runs 3 --seeds 3 --first 11 --stall 150 --settings tools/brain/settings-brain.json --contracts tools/harness/contracts-mvp.json --out t20_r123" 0 --desc "prova final" --base t18_r123
```
Depois os dois contratos surpresa (A com o save de reset da Run 1 da semente 11), os saves do meio e o `gate.py`.
Auditoria do `planner`: ler os arquivos de `tools/brain/` inteiros, não só o diff, e responder: há alguma regra, tabela ou constante que só exista por causa de um item, run ou save?

## 5. Resultado
Tabela como a do 18, mais uma linha por contrato surpresa.

## 6. Critérios de aceite
- [ ] Todos os números da seção 2.
- [ ] `gate.py` PASS, com `generic`.
- [ ] Auditoria do `planner` sem achado.
- [ ] Aceite do dono. Marca o fim do MVP.

## 7. Armadilhas
- Chronomancy custa 25 e já vem aberto (`js/prestige.js` L221-225): os 60 de Paragon da Run 1 pagam.

## 8. Se falhar
Não corrigir aqui. Levar ao dono o que falhou e a causa apontada pelo `planner`. Falha só no contrato surpresa também é falha: significa que não está geral.

## 9. Entrega
Commit: `test: MVP final proof, runs 1-3 and surprise contracts`.
