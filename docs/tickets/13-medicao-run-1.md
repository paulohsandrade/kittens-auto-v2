# Ticket 13: Medição 1: Run 1 e saves do meio (ponto de parada)

| | |
|---|---|
| Situação | A fazer |
| Tamanho | 1 sessão: só medição e diagnóstico, sem mudar código |
| Depende de | 04, 12 |
| Libera | 16 (passou) ou 14 (não passou) |
| Rota | sonnet + `quick`; `planner` para o diagnóstico, se não passar |

## 1. História
Como dono, quero saber cedo se o cérebro novo presta, antes de investir em fé e perks.

## 2. Números a bater
| Medida | Passa |
|---|---|
| Run 1 do zero, 3 sementes | média até 416 anos, nenhuma travada |
| `g00_y100` até 130 | até o ano 564 |
| 12 saves do meio | nenhum trava em 200 anos ou até a meta da run |
| Mortes e erros | 0 |
| Tempo do script por ciclo | anotar |

## 3. Regras
- Ainda sem fé (16) nem perks (17) pelo cérebro: a Run 1 mede sem eles. Os saves das Runs 2 e 3 já trazem os perks que tinham.
- **Não mudar código aqui**, nem um conserto de uma linha. Resultado ruim é resultado.

## 4. Execução, em ordem
1. Enfileirar a Run 1:
```
bash tools/runner/run.sh t13_r1 "python tools/harness/jornada.py --runs 1 --seeds 3 --stall 150 --settings tools/brain/settings-brain.json --contracts tools/harness/contracts-mvp.json --save-years 50,100,200,300 --out t13_r1" 0 --desc "cerebro, run 1" --base t04_regua
```
2. Os saves do meio, com a mesma forma de carregar usada no 04 (`t04_g00`), um job por save ou um job com todos, saída `t13_saves`, teto de 200 anos.
3. Tabela: medida, régua (04), cérebro, passa ou não.
4. Se algo não passou, **diagnóstico** (`quick` extrai, `planner` conclui), no máximo 3 causas, cada uma com: save e ano em que aparece; `target`, `limit` e `why` daquele momento; qual parte da conta errou (produção, teto, receita, tempo, nota, histerese, emprego); conserto geral sugerido. Escrever na seção 2 do `14-correcao-1.md`.
5. Se a causa for "a nota não enxerga um ganho distante", dizer isso com todas as letras: é o caso do 15.

## 5. Resultado
| Medida | Régua | Cérebro | Passa? |
|---|---|---|---|
| Run 1, sementes 1/2/3 | | | |
| `g00_y100` | | | |
| Saves do meio que travam | | | |
| Mortes / erros | | | |
| ms por ciclo | | | |

## 6. Critérios de aceite
- [ ] Tabela preenchida.
- [ ] Passou: marcar 14 e 15 como `[-]` no BACKLOG e seguir para o 16.
- [ ] Não passou: diagnóstico escrito no 14; próximo passo = 14.

## 7. Armadilhas
- 3 sementes variam bastante: perto do limite (400 a 430), rodar mais 3 sementes antes de concluir (`--first 4`).
- As pastas `t13*/` da raiz são rascunhos antigos, de outro ticket: não apagar nem confundir; por isso a saída é `t13_r1`.

## 8. Se não couber
Versão mínima: Run 1 com 3 sementes e o `g00_y100`. Os 12 saves entram no 14 ou no 18, o que vier primeiro.

## 9. Entrega
Commit: `test: brain against the ruler on run 1`.
