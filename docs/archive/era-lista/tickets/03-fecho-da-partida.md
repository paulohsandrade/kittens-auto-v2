# Ticket 03: Fecho da partida (worship vira TT)

| | |
|---|---|
| Situação | Pronto para começar depois do 2 |
| Fase / tamanho | A / um chat |
| Depende de | Passo 1 (reset no corerun). O 2 serve para a prova corrida |
| Libera | Passo 4 (o reset chama o fecho), 8 e 11 |
| Rota | sonnet + `quick` |

Linhas conferidas no commit `37267ad`. `S:` = `kittens-auto.js`; `J:` = `../nuclear-unicorn/kittensgame`. Linha mudou: procurar pelo nome.

## 1. História
Como dono, quero que, na hora de resetar, o script transforme todo o worship em TT, para não perder o que a partida juntou.

## 2. Situação hoje
- `tap()` (S:434-458) faz Transcend e depois Adore durante a partida, com regra cautelosa: Adore só quando o bônus solar volta em um ano (`adoreNow`, S:405). Não olha se o Adore paga o próximo TT. Correto para o meio da partida, errado para o fim: antes do reset o bônus solar não vale mais nada.
- O reset sozinho já converte worship em epiphany, mas só com Apocrypha comprada, e **não** faz Transcend (J:game.js:5613-5615). O TT só viria na partida seguinte.
- No modelo, `tapHook` (`tools/model/reset.js:86-112`) faz Transcend e Adore; `carry()` usa `resetEpiphany()`. Também não há fecho.

## 3. Fatos do jogo
- Praise: `worship += fé × (1 + bônus de Apocrypha)`; o bônus cresce com a epiphany (J:religion.js:1600). Por isso o Praise vem **antes** de gastar epiphany.
- Adore: `epiphany += worship / 1e6 × (TT+1)² × 1,01`, worship zera (:1648). O TT maior antes do Adore rende mais; por isso, se um Transcend já cabe, ele vem **antes**.
- Transcend: exige epiphany **maior** que o preço; um nível por vez (:1655).
- Sem `apocripha` ligada não existe Adore; sem `transcendence` não existe Transcend.

**Achado importante.** Li os cinco saves de 130 gatinhos (`k130/s301` a `s305`): worship entre 48 mil e 84 mil, sem Apocrypha nem Transcendence.

| | Worship para abrir | Ouro | Fé | Armazém nesses saves |
|---|---|---|---|---|
| Apocrypha | 100 mil | 5.000 | 5.000 | ouro 5.364; fé 3.925 a 4.150 |
| Transcendence | 125 mil | 7.500 | 7.500 | idem |

Ou seja: **hoje a partida 1 acaba sem poder fazer nenhum TT e o worship dela se perde.** O fecho não resolve isso; ele aproveita o worship das partidas que compram as duas. Decidir quando vale comprá-las é do passo 11 (nota) e 13 (plano). Não mudar a lista `PLAN` aqui.

**Fora do escopo:** clicar no reset (4), queimar paragon (8), regra do Adore no meio da partida, comprar Apocrypha.

## 4. Desenho
Função única `closeRun(act)` no script, com a mesma ordem no modelo:

1. Praise, se houver fé.
2. Transcend enquanto couber.
3. Adore (1,01).
4. Transcend enquanto couber.

`act = false` devolve só a previsão, sem tocar no jogo. Só pode ser chamada com o reset logo a seguir, no mesmo ciclo.

| Chave desligada | O que faz |
|---|---|
| `praise` | pula 1 e 3 (o Adore já exige Praise, `guard.canAdore`) |
| `adore` | faz 1 e 2 |
| `transcend` | faz 1 e 3 |
| `observeOnly` | nada |

Exemplo com TT 0, epiphany 0, worship 140 mil: Adore dá 0,1414. Preços: 0→1 custa 0,0118 e 1→2 0,0466. Sobe a TT 2 e sobra 0,083.

## 5. Implementação, em ordem
1. **Função pura no modelo** (`tools/model/model.js`, objeto `religion`, perto da :79): `closing({ worship, faith, epiphany, tt, praise, adore, transcend })` → `{ steps, tt, epiphany, worship }`, onde `steps` é uma lista como `['praise','transcend','adore','transcend']`. Usar `adoreGain`, `transcendPrice` e `apocrypha`, que já existem. É a única cópia da regra.
2. **Modelo do fim da partida** (`tools/model/reset.js`): `closeRun(sim)` aplica `closing` na simulação: soma a fé guardada ao worship, depois `sim.transcend()` / `sim.adore()` na ordem de `steps`. Exportar. Chamar dentro de `carry()`? **Não**: `carry` é usada em teste de paridade do reset puro (`resettest.py`). Chamar em `campaign.js` logo antes de `X.carry(...)` do fim da partida.
3. **Script.** Depois de `tap()` (S:458), `closeRun(act)`:
   - montar a entrada com `game.religion` e as chaves;
   - se `!act`, devolver o resultado de `closing`;
   - um único `backup('closing')` antes de tudo (o `backup()` guarda só 2 cópias, S:614; chamar `guard.canTranscend()` a cada nível apagaria a cópia boa);
   - executar cada passo e **conferir** o efeito: Transcend que não aumentou `transcendenceTier` para a sequência;
   - um `log` por ação (`transcend 2`, `adore 0.1414`), no formato dos atuais.
   Usar `transcend()` (S:426), que responde a confirmação do jogo e a devolve no `finally`. Adore por `game.religion.resetFaith(1.01, false)`, igual à S:455.
4. **`api`** (S:3680): acrescentar `closeRun`.
5. **corerun.js**: em `resetGame` (ticket 01), antes do reset: `if (ka && ka.closeRun) ka.closeRun(true)`. O `carry` da saída é lido depois do fecho; acrescentar `closing: { steps, ttBefore, ttAfter }`. O passo 4 troca esta chamada pela do próprio script.
6. **Conselho no painel** (`ttAdoreText`, S:2976): quando o conselho for "RESET NOW", acrescentar a linha `Before the reset: Praise, Adore, Transcend (TT a -> b)`, vinda de `closeRun(false)`.
7. `node tools/embed_model.js`, subir `VERSION` e `@version` (versão menor).

## 6. Testes
Arquivos novos `tools/model/closetest.js` e `tools/harness/closetest.py`, pelo molde de `taptest.js`/`taptest.py` (um processo por caso, tabela `EXPECT`). Save: `tools/model/corpus/g08_y200.txt`, com os upgrades de religião postos em `setup` como lá.

| Caso | Início | Esperado |
|---|---|---|
| `full` | TT 0, epiphany 0, worship 140 mil | praise, adore, transcend, transcend; TT 2 |
| `first` | epiphany 0,02, worship 140 mil | praise, transcend, adore, depois transcend; TT ≥ 2 |
| `poor` | worship 3 mil | praise, adore; TT 0; epiphany maior |
| `noApo` | sem Apocrypha | só praise |
| `noTrans` | sem Transcendence | praise, adore; TT igual |
| `adoreOff`, `transOff`, `praiseOff` | uma chave desligada | conforme a tabela da seção 4 |
| `observe` | observar | nenhuma chamada |
| `dry` | `closeRun(false)` | previsão igual ao caso `full` e jogo idêntico (impressão digital) |
| `parity` | todos acima | `closing()` do modelo = resultado do jogo, erro ≤ 1e-9 |
| `reset` | `full` + `_resetInternal` + novo processo | partida seguinte começa com TT 2 |

Em todos: 0 mortes e `game.ui.confirm` devolvido.

Comandos (pelo `quick`):
```
bash tools/runner/run.sh t03_close "python tools/harness/closetest.py" --desc "fecho: casos"
bash tools/runner/run.sh t03_tap "python tools/harness/taptest.py" --desc "regra do meio da partida intacta"
bash tools/runner/run.sh t03_reset "python tools/harness/resettest.py" --desc "paridade do reset"
bash tools/runner/run.sh t03_same "python tools/harness/same_game.py --seeds 5 --stop-when k130" --desc "partida 1 igual"
bash tools/runner/run.sh t03_gate "python tools/harness/gate.py" --desc "portao"
bash tools/runner/wait.sh t03_close t03_tap t03_reset t03_same t03_gate --max 170 --lines 14
```

## 7. Critérios de aceite
- [x] `closetest` PASS; no caso `reset` o TT passa para a partida seguinte.
- [x] `taptest`, `resettest`, `gate` PASS; `same_game` 5/5 iguais.
- [x] Nada chama `closeRun(true)` no script em jogo normal (só a API e, no passo 4, o reset).
- [x] Jornada curta (`--check`) continua passando.

## 8. Armadilhas
- Adore sem reset em seguida derruba o bônus solar, inclusive da catnip: pode matar. Por isso a função não entra em `tap()`.
- `adoreNow` guarda o último Adore em `kgAuto.tap`; o fecho não deve gravar ali, senão a partida seguinte lê um registro velho.
- `faithRatio > preço` é estrito. Não usar `>=`.
- O bloco MODEL (S:767-2788) é gerado; editar em `tools/model/` e rodar o `embed_model.js`.

## 9. Se falhar
- `parity` diferente só no Praise: conferir se a fé usada foi lida antes do Praise e o bônus com a epiphany daquele momento.
- `resettest` mudou: a chamada entrou em `carry()`; tirar.
- Duas tentativas sem passar: parar e anotar no HANDOVER.

## 10. Não verificado
- Os saves de 130 foram gerados com Adore e Transcend desligados ou não (não muda o achado: faltam as duas compras).
- Black Pyramid / Mausoleum no Transcend (J:religion.js:1672): só com pactos, fora da quest.

## 11. Entrega
Commit: `feat: end-of-run closing (Praise, Adore, Transcend)`. Atualizar na matriz as linhas "Fecho da partida" e "Transcend". Levar o achado da seção 3 ao HANDOVER para os passos 11 e 13.
