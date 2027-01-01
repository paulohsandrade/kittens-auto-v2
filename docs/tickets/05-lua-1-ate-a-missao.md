# Ticket 05: Lua I, de 130 gatinhos até a Moon Mission

| | |
|---|---|
| Situação | Pronto para começar depois do 4 |
| Fase / tamanho | A / um chat; se passar disso, ver seção 9 |
| Depende de | Nada do 1 ao 4 no código; a ordem é a do backlog |
| Libera | 6 (Outpost e Metaphysics) |
| Rota | sonnet + `quick` |

Linhas conferidas no commit `37267ad`. `S:` = `kittens-auto.js`; `J:` = `../nuclear-unicorn/kittensgame/js`.

## 1. História
Como dono, quero que o script, com a chave Moon ligada, saia dos 130 gatinhos e lance a Moon Mission, porque sem a Lua não existe Metaphysics.

## 2. Situação hoje
- `onMoon` (S:93) proíbe a Moon Mission e tudo do planeta Lua, em três lugares: definição, `open` (:137) e `blocked` (:2801).
- Com a chave Moon ligada e 130 gatinhos, `moonList()` (S:709-731) já faz a preparação: Geodesy, Mining Drill, Oxidation, 11 calciners, 5 factories e Electronics. Provado em 20 saves (`moon-b1.txt`): mediana de 98 anos, 0 mortes.
- O kit de compra já conhece missão (`sm`) e prédio espacial (`sp`): `purchase`, `prices`, `open`, `done`.
- Itens mais caros que o armazém são **pulados** em silêncio (`pr.some(q => q.val > lim(q.name))`, no laço de `follow()`). É por isso que listar a missão não basta: é preciso construir armazém.

## 3. O que falta comprar
Rota mínima, lida no código do jogo:

| Item | Preço que importa | Abre |
|---|---|---|
| `t:biology` | 85 mil ciência, 100 compendium | Bio Lab (armazém de ciência) |
| `t:electronics` | 135 mil ciência, 70 blueprint | Rocketry, Nuclear Fission |
| `t:rocketry` | 175 mil ciência, 125 blueprint | aba Space |
| `sm:orbitalLaunch` | 15 mil óleo, 5 mil catpower, 100 mil ciência, 250 starchart | Moon Mission |
| `sm:moonMission` | 45 mil óleo, 5 mil titânio, 125 mil ciência, 500 starchart | planeta Lua |

**Medido em três saves de 130 gatinhos** (s301 a s303):

| | Tem | Precisa | Conclusão |
|---|---|---|---|
| Armazém de ciência | ~125 mil | 175 mil | gargalo 1 |
| Armazém de óleo | 1.500 (0 poços) | 45 mil | gargalo 2: cada Oil Well dá 1.500 |
| Titânio | 9.932 | 5.000 | cabe |
| Catpower | 6.025 | 5.000 | cabe |
| Starchart | 2.460 a 3.230 | 750 | sobra |

Satellites e Orbital Geodesy **não** são necessários (o `campaign.js` as inclui à toa; ver passo 12).

**Fora do escopo:** Nuclear Fission, reator, urânio, Outpost, Metaphysics (6); começar a Lua antes dos 130 (13).

## 4. Desenho
Uma lista de objetivos em ordem e uma regra única: *se o objetivo não cabe no armazém, compre o armazém que falta*.

```js
const MOON_GOALS = ['t:biology', 't:electronics', 't:rocketry', 'sm:orbitalLaunch', 'sm:moonMission'];
const ROOM = { science: ['biolab', 'observatory'], oil: ['oilWell'], titanium: ['warehouse', 'harbor'], manpower: [] };
```
`roomFor(res)`: entre os prédios liberados de `ROOM[res]`, devolve o de maior `ganho / priceRatio ^ quantidade`, onde ganho = `meta.effects[res + 'Max']`. Com 40 observatórios e 0 biolabs, escolhe o biolab.

`moonGoal()`:
1. Pega o primeiro objetivo que não está `done`.
2. Não está `open` → devolve `null` e escreve `state.moonHint = 'Moon: waiting for ' + nome`.
3. Algum preço maior que `lim()` → devolve `roomFor(recurso)`; sem opção, dica e `null`.
4. Senão, devolve o objetivo.

Só um objetivo por vez, para não dividir ciência e óleo.

## 5. Implementação, em ordem
1. **Trava.** Manter `onMoon` e criar `const moonLocked = x => onMoon(x) && !moonOn();`. Usar `moonLocked` em :137 e :2801. `moonOn` é declarada adiante; como é chamada só em tempo de execução, funciona.
2. **`moonList()`**: o trecho final, que trata `MOON.techs`, passa a usar `moonGoal()` quando `out` está vazio. Remover `techs` de `MOON`. Tecnologias levam `sage: true`, como hoje.
3. **Óleo.** `oilKept` (S:733) impede compras que zerem o óleo com magnetos ligados. A missão gasta 45 mil: exigir estoque de `preço + 1`. Se o armazém for só o preço exato, faltaria 1: em `moonGoal`, comparar `preço + 50 > lim('oil')`.
4. **Produção de óleo.** Cada poço dá 0,02 por tick (80 por ano, sem bônus). Magnetos gastam 0,05 e calciners 0,024. Se `getResourcePerTick('oil', true) <= 0` com objetivo de óleo pendente, devolver `oilWell` antes do objetivo.
5. **Missão.** `purchase` `sm` já usa o controlador do jogo. Acrescentar ao mapa do `log` nada: `mission` já existe. Gravar `state.msYears[x.n]` também para `sm` (hoje só `t` e `u`).
6. **Painel.** Mostrar `state.moonHint` junto de `hint`. Rótulo da chave: `Moon (from 130 kittens)`.
7. **`corerun.js`** STOP (:16-26): acrescentar `moonMission: g => g.space.getProgram('moonMission').val > 0`.
8. **Teste** `tools/harness/moonroute.py`: `--first 301 --seeds 3 --goal moonMission --years 400 --jobs 3 [--settings JSON]`. Um corerun por save k130, como `moon.py`; imprime por semente anos até cada objetivo, quantos poços, biolabs e observatórios, gatinhos, mortes, déficit de energia; mediana e `PASS`/`FAIL`.
9. Versão menor.

## 6. Testes
```
node tools/core/corerun.js --ticks 8000 --seed 1 --fast-core
bash tools/runner/run.sh t05_moon "python tools/harness/moonroute.py --goal moonMission --seeds 3" 0 --desc "Moon Mission a partir de 130"
bash tools/runner/run.sh t05_prep "python tools/harness/moon.py --seeds 5 --base origin/main" 0 --desc "preparacao antiga intacta; chave desligada igual"
bash tools/runner/run.sh t05_same "python tools/harness/same_game.py --seeds 5 --stop-when k130" 0 --desc "partida 1 igual"
bash tools/runner/run.sh t05_gate "python tools/harness/gate.py" 0 --desc "portao"
bash tools/runner/wait.sh t05_moon t05_prep t05_same t05_gate --max 170 --lines 14
```
`moon.py` conta como feito só com Electronics; continua válido, porque o objetivo vem antes de Rocketry.

## 7. Critérios de aceite
- [x] `t05_moon`: 3 de 3 sementes com Moon Mission, 0 mortes, 0 déficit de energia, sem erros.
- [x] Anos de cada objetivo anotados no CHANGELOG (vão alimentar o passo 9).
- [x] `t05_prep` PASS; `t05_same` 5/5; `gate` PASS.
- [x] Com a chave desligada, nenhuma missão da Lua é comprada.

## 8. Armadilhas
- `lim()` é o armazém com a folga do script, não `maxValue` puro. Comparar sempre com `lim`.
- Poço custa aço, engrenagem e andaime, com crescimento por unidade: 30 poços pedem muito ferro e carvão. O tempo pode ser dominado por isso.
- `pyrolysis`, geólogos e calciners já são cuidados pela preparação; não duplicar.
- Não ligar a chave por padrão: isso mudaria a partida 1.

## 9. Se falhar
- **Trava em ciência:** ver no log qual prédio `roomFor` escolhe. Se alternar sem subir, falta compendium/liga: olhar `state.target`.
- **Trava em óleo:** produção negativa; conferir quantos magnetos estão ligados.
- **Tempo acima de 400 anos:** não é falha de lógica. Anotar o tempo e o gargalo, seguir, e levar ao passo 13.
- **Não coube no chat:** entregar até `orbitalLaunch` e abrir "5b" no backlog.
- Duas tentativas no mesmo defeito: parar.

## 10. Não verificado
- Quantos poços bastam (30 é a conta sem bônus; há bônus de armazém por paragon).
- Se 5 mil de titânio chegam depressa só com comércio de Zebras.
- Se Nuclear Fission ajudaria antes (energia).

## 11. Entrega
Commit: `feat: Moon route up to Moon Mission (Moon toggle)`. Matriz: linha "Lua" com o job `t05_moon`.
