# Velocidade antes da Fase 4

Objetivo: mais partidas por hora na busca, sem mudar as decisões do script. Nada começa sem o ok do dono.
Base: job `k130x` (24 seeds, ciclo 20): 24/24, média 678,6, 0 mortes, 976 s.

## Passo 1. Memória por plano em `kittens-auto.js`
1. Criar `once(fn)` (Map por função) e `clearMemos()`. Chamar `clearMemos()` no início de `planejar` e de novo logo após calcular `concreteOn`/`fascismOn` (antes ou depois de `fleetTarget`, onde o protótipo fez).
2. Embrulhar: `bld.getPrices`, `science.getPrices`, `getResCraftRatio`, `titaniumNeed`, `techShort`, `templeMore`, `capBuilding`, `ironWanted`, `storageFor`, `houses` (chave = os 2 argumentos), `paperLots`, `paperManuscripts`, `shipPrices`, `observatoryGain`, `mansionReady`, `metaOf`, `scienceCap`, `overCap`, e `unitLabour` só quando `craftExtra` for 0.
3. `agir()` não usa a memória: preço na hora da compra continua vindo do jogo.
4. Protótipo (pasta temporária, pode sumir): `C:\Users\Paulo\AppData\Local\Temp\claude\s\962053541310\scratchpad\patch.js`.

Pronto quando: seeds 1 a 5 até `k130`, versão antiga x nova, com `corerun.js --save-out`, dão saves iguais, exceto `telemetry.guid` e `time.timestamp`. Criar `tools/harness/same_game.py` para isso (roda as duas versões e compara), pelo runner.
Se falhar: tirar os embrulhos um a um até igualar; nunca aceitar diferença.

## Passo 2. Ferramentas de busca em Node
1. `tools/harness/tune.py` (linhas 298 e 323): trocar `kg.py` por `node tools/core/corerun.js --fast-core`, copiando a chamada de `race.py` (`play`). `cmaes.py` herda isso por `tune.Tuner`.
2. Declarar `SPACE`, `DEFAULTS` e `T130` com o genoma do v2 e refazer `variants()` de `race.py` e os pesos de `cmaes.py`, que ainda são do script antigo. Isto é a própria Fase 4.
3. `tools/harness/ka.py` (perto da linha 672): padrão de `--cycle-every` de 100 para 40.

Pronto quando: uma corrida de 2 variantes x 2 seeds termina sem abrir navegador.
Se falhar: parar e relatar; não voltar ao `kg.py`.

## Passo 3. Ciclo 40 só na triagem
1. Triagem com `--cycle-every 40`; finalistas sempre com 20, em 24 seeds, 0 mortes.
2. Antes de confiar: rodar 4 variantes bem diferentes com 40 e com 20, 24 seeds cada.

Pronto quando: a ordem das variantes é a mesma, dentro do erro.
Se falhar: usar 20 em tudo.

## Passo 4 (opcional). Motor em `tools/core`
1. Medir de novo o perfil depois do passo 1.
2. Atacar `updateEffectCached` (`fastcore.js`) e `compile`, sem mudar resultado.

Pronto quando: `coretest` passa pelo runner e os saves continuam iguais.
Se falhar: desfazer.

Não fazer agora: agrupar fabricações pequenas (beam, slab). Muda decisões e exigiria 24 seeds novas.

## Decisões do dono
1. Primeiro o `gate` (`fresh` 28,0, precisa 31) ou este plano?
2. Aceita ciclo 40 na triagem, com a final em 20?

## Resultados (2026-12-24)
- Dono aprovou o plano inteiro: régua do `gate` (`fresh` 28,0) só ao promover a campeã da Fase 4; triagem com ciclo 40, final sempre em 20.
- Passo 1 feito: 5/5 seeds com saves iguais; script 21% mais rápido (commit 61e8788).
- Passo 2 feito: `tune.py`/`race.py`/`cmaes.py` no Node com o genoma v2; teste 2 variantes passou sem navegador (ed285d8). `cmaes`/`tune` ainda não rodados de ponta a ponta.
- Passo 3 feito (24 seeds, 0 mortes): mesma ordem em 40 e 20 (atual 676,1/678,6; farm30 680,5/680,8; storage70 681,0/681,5; ships60 não chega a 130). As três primeiras estão empatadas dentro do erro.
- Passo 4 (motor): não feito (opcional).
