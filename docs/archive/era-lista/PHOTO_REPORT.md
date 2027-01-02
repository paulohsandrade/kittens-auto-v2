# Foto: jogo x modelo, sem autocorreção

Gerado por `python tools/harness/phototest.py` (não editar). Erro em %, meta ≤ 0,1%.
Saves: 327 (27 fixos, 300 do corpus). Falhas: 0. Jogo alterado pelo teste: 0.
Compactado à mão em 2026-12-30: a tabela completa anterior está em `docs/archive/PHOTO_REPORT-2026-12.md`. O gerador ainda escreve a tabela completa (ver HANDOVER).

Resumo: todas as 101 linhas têm 0 casos fora da meta. A coluna "pior caso" ficou vazia em todas as linhas.

Sem erro (mediana 0, pior 0); casos entre parênteses:
ambassador:effects (327), ambassador:limit (327), bonus:paragon production (327), bonus:paragon storage (327), bonus:solar revolution (327), cap:catnip (327), cap:coal (327), cap:culture (327), cap:faith (327), cap:gold (327), cap:iron (327), cap:manpower (327), cap:minerals (327), cap:oil (327), cap:science (327), cap:titanium (327), cap:unobtainium (327), cap:uranium (327), cap:wood (327), corruption/tick (327), craft:alloy:steel (74), craft:alloy:titanium (74), craft:beam:wood (327), craft:blueprint:compedium (88), craft:blueprint:science (88), craft:compedium:manuscript (211), craft:compedium:science (211), craft:concrate:slab (36), craft:concrate:steel (36), craft:gear:steel (327), craft:manuscript:culture (327), craft:manuscript:parchment (327), craft:megalith:beam (327), craft:megalith:plate (327), craft:megalith:slab (327), craft:parchment:furs (271), craft:plate:iron (327), craft:scaffold:beam (327), craft:ship:plate (144), craft:ship:scaffold (144), craft:ship:starchart (144), craft:slab:minerals (327), craft:steel:coal (209), craft:steel:iron (209), effect:UniversalKnowHow (327), effect:blackLibraryBonus (327), effect:deficitRecoveryRatio (327), effect:necrocornPerDay (327), effect:pyramidFaithRatio (327), effect:pyramidGlobalProductionRatio (327), effect:pyramidGlobalResourceRatio (327), effect:pyramidSpaceCompendiumRatio (327), effect:umbraBoostRatio (327), elders:cap (327), elders:energy (327), embassy:level (327), embassy:price (327), energy:cons (327), energy:prod (327), engineer count (327), happiness (327), housing (327), hunt:furs (327), hunt:ivory (327), kittens/tick (327), pacts:slots (327), race:met (327), race:standing (327), sky:alicorns/tick (327), sky:ivory/tick (327), sky:rift unicorns/tick (327), sky:starcharts/tick (327), trade:cost (327), trade:gain (327), trade:ok (327), void:worship/tick (327).

Preços (casos): price:a (2289), price:b (27795), price:c (4578), price:k (4251), price:p (18875), price:r (6867), price:sm (2616), price:sp (7521), price:t (21286), price:u (69606), price:z (9483); todos sem erro.

Com erro (casos, mediana, pior):

| Valor | casos | erro mediano | pior |
|---|---|---|---|
| rate:catnip | 327 | 2.83e-07 | 0.00058 |
| rate:coal | 188 | 4.73e-06 | 7.98e-05 |
| rate:culture | 254 | 1.13e-07 | 1.11e-05 |
| rate:faith | 179 | 0.000123 | 0.00216 |
| rate:furs | 327 | 0 | 9.35e-05 |
| rate:gold | 155 | 4.01e-05 | 0.000861 |
| rate:iron | 170 | 1.12e-06 | 1.66e-05 |
| rate:ivory | 327 | 0 | 0.000106 |
| rate:manpower | 238 | 2.61e-06 | 9.96e-05 |
| rate:minerals | 254 | 4.38e-08 | 0.000138 |
| rate:science | 143 | 1.71e-06 | 7.92e-05 |
| rate:spice | 327 | 0 | 0.00109 |
| rate:unicorns | 246 | 2.61e-05 | 0.00107 |
| rate:wood | 309 | 2.25e-07 | 0.000229 |

Produção: empregos e construções (sem caça, comércio nem eventos do céu); fundidoras: só as ligadas e com insumo.

## Preços fora da meta (tipo, recurso, pior erro %)

nenhum

## Energia e indústria (16 cenas, meta ≤ 0.1%; 5 filmes sem combustível, meta ≤ 2%)

tudo dentro da meta

## O que falta no modelo

Sem efeito = o modelo nem cita o item (ter efeito citado não garante a fórmula certa).

- **buildings**: 0/40 sem efeito: -; fora da tabela (7): chronosphere, aiCore, zebraOutpost, zebraWorkshop, zebraForge, stasisPod, ivoryTemple
- **techs**: 2/62 sem efeito: construction, ecology; fora da tabela (11): quantumCryptography, blackchain, antimatter, terraformation, hydroponics, exogeophysics, chronophysics, tachyonTheory, cryptotheology, voidSpace, paradoxalKnowledge; só liberam outros: 37
- **policies**: 10/64 sem efeito: socialism, scientificCommunism, technocracy, expansionism, transkittenism, militarizeSpace, lizardRelationsDiplomats, sharkRelationsMerchants, spiderRelationsChemists, terraformingInsight; fora da tabela (3): siphoning, feedingFrenzy, upfrontPayment; só liberam outros: 2
- **upgrades**: 4/143 sem efeito: factoryOptimization, factoryRobotics, spaceEngineers, neuralNetworks; fora da tabela (45): unobtainiumAxe, unobtainiumSaw, storageBunkers, stasisChambers, voidEnergy, darkEnergy, chronoforge, tachyonAccelerators, fluxCondensator, lhc, thinFilm, qdot, unobtainiumHuts, eludiumHuts, freightfulExchange, transportSuperposition, unobtainiumDrill, cryocomputing, machineLearning, aiEngineers, chronoEngineers, unobtainiumReflectors, eludiumReflectors, hydroPlantTurbines, amBases, aiBases, amFission, amReactors, amReactorsMK2, voidReactors, relicStation, amDrive, alicornStable, coldFusion, thoriumReactors, enrichedThorium, astrophysicists, mWReactor, eludiumCracker, thoriumEngine, longRangeSpaceships, voidAspiration, distorsion, turnSmoothly, invisibleBlackHand; só liberam outros: 8
- **religion**: 0/11 sem efeito: -
- **perks**: 25/40 sem efeito: codexVox, codexLogos, codexAgrum, megalomania, blackCodex, codexLeviathanianus, diplomacy, zebraDiplomacy, zebraCovenant, navigationDiplomacy, ambassadors, treaties, chronomancy, astromancy, unicornmancy, alicornmancy, anachronomancy, carnivals, willenfluff, pawgan, numerology, numeromancy, voidOrder, adjustmentBureau, ascoh
- **sistemas inteiros fora**: poluição, segundo estágio, engenheiros, líder, embaixadas, desafios, espaço, ziggurat, cryptotheology, time, pactos; comércio só com zebras.
