# Ticket 03: Teste automático de generalização

| | |
|---|---|
| Situação | Feito (2027-01-02) |
| Tamanho | 1 sessão: código, 3 arquivos pequenos + 2 de exemplo |
| Depende de | 01 |
| Libera | 05 |
| Rota | sonnet + `quick`; revisão do `planner` |

## 1. História
Como dono, quero que um teste reprove sozinho qualquer regra feita para um item ou uma run, para a lista não voltar disfarçada.

## 2. Situação hoje
- `tools/harness/gate.py` (71 linhas): `check(nome, ok, msg)` em L44-46; imprime PASS ou FAIL no fim.
- `tools/core/l2.js` L182 exporta `boot()`, que abre o jogo no Node (exemplo de 1 linha em `tools/model/gen.js` L5).
- O runner só aceita `python tools/harness/<script>.py`.

## 3. Regras
| Arquivo em `tools/brain/` | O que o teste exige |
|---|---|
| `brain.js`, `world.js` | nenhum nome de item; nenhuma comparação de gatinhos, ano ou run com número escrito |
| `survival.js` | só os nomes de uma lista curta: `catnip`, `energy`, `farmer` |
| `data.js`, `campaign.js` | só dados: sem função, `if`, `?:`, laço ou conta |
| trecho entre `BRAIN-CYCLE-BEGIN` e `BRAIN-CYCLE-END` do `kittens-auto.js` | igual a `brain.js`, mais a lista de `survival.js` |

Arquivo que ainda não existe: avisar e não reprovar. Comentários não contam.

**Nomes proibidos**, tirados do jogo aberto no Node, nunca escritos à mão: prédios (e estágios), pesquisas, políticas, upgrades, ofícios, recursos, empregos, raças, perks, religião (zu, ru, tu), programas espaciais, planetas e prédios deles.

**O que conta como uso:** texto entre aspas igual a um nome; texto entre aspas que começa com nome de recurso e termina em sufixo de efeito (`woodMax`, `goldPerTickBase`); propriedade (`.titanium`, `['titanium']`, `{ titanium: ... }`).
**Não conta:** propriedade logo após o objeto do jogo que é um gerenciador (`game.calendar`, `game.religion`, `game.diplomacy`, `game.space`, `game.workshop`, `game.village`, `game.prestige`, `game.science`, `game.time`, `game.challenges`). Aspas nunca têm exceção.
**Número:** comparação (`< > <= >= == === != !==`) em que um lado contém `kitten`, `year` ou `run` e o outro é número maior que 1.

**Fora do escopo:** nomes montados por partes (é papel da revisão); analisar o código antigo.

## 4. Implementação, em ordem
1. `tools/brain/generic.js`: abre o jogo, junta os nomes, separa o código em comentários, textos e resto (um leitor simples de caracteres; sem dependência nova), aplica as regras e imprime `arquivo:linha  motivo  trecho`. Saída 1 se houver violação.
2. `tools/harness/generic.py`: chama o `generic.js`, repassa argumentos (`--files A B --as brain` para testar exemplos), última linha `PASS` ou `FAIL`.
3. Exemplos em `tools/brain/fixtures/`: `bad.js`, com uma violação de cada tipo (prédio entre aspas, recurso como propriedade, efeito com nome de recurso, raça, perk, `kittens > 160`, `run === 1`), e `good.js`, limpo, com um nome em comentário e `game.calendar.year`.
4. `generic.py --selftest`: `bad.js` tem de dar **exatamente** as 7 violações; `good.js`, zero.
5. `gate.py`: chamar `generic.py --selftest` e `generic.py`; `check('generic', ...)`.

## 5. Testes
```
bash tools/runner/run.sh t03_self "python tools/harness/generic.py --selftest" 60 --desc "prova do teste"
bash tools/runner/run.sh t03_gate "python tools/harness/gate.py" 0 --desc "portao com o teste novo"
bash tools/runner/wait.sh t03_gate --max 170 --lines 14
```

## 6. Critérios de aceite
- [x] `--selftest` PASS: 7 violações em `bad.js`, 0 em `good.js`.
- [x] `gate.py` PASS, com a linha `generic`.
- [x] Revisão do `planner` sobre as regras acima: aponta brechas; corrigir só as que caibam em uma regra existente.

Feito além do texto: brechas da revisão fechadas (fixtures/loopholes.js, 10 violações); `W.kittens` permitido; `run` conta a partir de 1; só `game.<gerenciador>` é isento. `switch` fica com a revisão.

## 7. Armadilhas
- Há nomes que são palavras comuns (`field`, `mint`, `calendar`, `time`): por isso só contam textos, propriedades e chaves, nunca variáveis soltas.
- `maxKittens` é efeito, não item: permitido.

## 8. Se não couber
Versão mínima: sem a regra do número, que fica só com a revisão. Anotar no README dos tickets.

## 9. Entrega
Commit: `feat: generic.py blocks item names and run numbers in the brain`.
