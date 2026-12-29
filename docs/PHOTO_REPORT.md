# Foto: jogo x modelo, sem autocorreção

Gerado por `python tools/harness/phototest.py` (não editar). Erro em %, meta ≤ 0,1%.
Saves: 327 (27 fixos, 300 do corpus). Falhas: 0. Jogo alterado pelo teste: 0.

| Valor | casos | fora da meta | erro mediano | pior | pior caso (modelo / jogo, save) |
|---|---|---|---|---|---|
| bonus:paragon production | 327 | 0 | 0 | 0 |  |
| bonus:paragon storage | 327 | 0 | 0 | 0 |  |
| bonus:solar revolution | 327 | 0 | 0 | 0 |  |
| cap:catnip | 327 | 0 | 0 | 0 |  |
| cap:coal | 327 | 0 | 0 | 0 |  |
| cap:culture | 327 | 0 | 0 | 0 |  |
| cap:faith | 327 | 0 | 0 | 0 |  |
| cap:gold | 327 | 0 | 0 | 0 |  |
| cap:iron | 327 | 0 | 0 | 0 |  |
| cap:manpower | 327 | 0 | 0 | 0 |  |
| cap:minerals | 327 | 0 | 0 | 0 |  |
| cap:oil | 327 | 0 | 0 | 0 |  |
| cap:science | 327 | 0 | 0 | 0 |  |
| cap:titanium | 327 | 0 | 0 | 0 |  |
| cap:uranium | 327 | 0 | 0 | 0 |  |
| cap:wood | 327 | 0 | 0 | 0 |  |
| craft:alloy:steel | 74 | 0 | 0 | 0 |  |
| craft:alloy:titanium | 74 | 0 | 0 | 0 |  |
| craft:beam:wood | 327 | 0 | 0 | 0 |  |
| craft:blueprint:compedium | 88 | 0 | 0 | 0 |  |
| craft:blueprint:science | 88 | 0 | 0 | 0 |  |
| craft:compedium:manuscript | 211 | 0 | 0 | 0 |  |
| craft:compedium:science | 211 | 0 | 0 | 0 |  |
| craft:concrate:slab | 36 | 0 | 0 | 0 |  |
| craft:concrate:steel | 36 | 0 | 0 | 0 |  |
| craft:gear:steel | 327 | 0 | 0 | 0 |  |
| craft:manuscript:culture | 327 | 0 | 0 | 0 |  |
| craft:manuscript:parchment | 327 | 0 | 0 | 0 |  |
| craft:megalith:beam | 327 | 0 | 0 | 0 |  |
| craft:megalith:plate | 327 | 0 | 0 | 0 |  |
| craft:megalith:slab | 327 | 0 | 0 | 0 |  |
| craft:parchment:furs | 271 | 0 | 0 | 0 |  |
| craft:plate:iron | 327 | 0 | 0 | 0 |  |
| craft:scaffold:beam | 327 | 0 | 0 | 0 |  |
| craft:ship:plate | 144 | 0 | 0 | 0 |  |
| craft:ship:scaffold | 144 | 0 | 0 | 0 |  |
| craft:ship:starchart | 144 | 0 | 0 | 0 |  |
| craft:slab:minerals | 327 | 0 | 0 | 0 |  |
| craft:steel:coal | 209 | 0 | 0 | 0 |  |
| craft:steel:iron | 209 | 0 | 0 | 0 |  |
| happiness | 327 | 0 | 0 | 0 |  |
| housing | 327 | 0 | 0 | 0 |  |
| price:b | 27795 | 0 | 0 | 0 |  |
| price:p | 18875 | 0 | 0 | 0 |  |
| price:r | 6867 | 0 | 0 | 0 |  |
| price:t | 20632 | 0 | 0 | 0 |  |
| price:u | 69606 | 0 | 0 | 0 |  |
| rate:catnip | 327 | 321 | 7.38 | 1.38e+03 | 29.6997 / 2.00629, s315.sav |
| rate:coal | 188 | 165 | 52 | 196 | 0.204 / 0.069, g39_y100.txt |
| rate:culture | 254 | 0 | 1.13e-07 | 1.11e-05 |  |
| rate:faith | 179 | 178 | 2.24 | 36.4 | 0.00320592 / 0.0050393, g27_y100.txt |
| rate:furs | 327 | 30 | 0 | 32.8 | -0.065 / -0.0967262, s301.sav |
| rate:gold | 249 | 108 | 0.00016 | 100 | 0.034781 / 0, pc-s2-y300.txt |
| rate:iron | 295 | 150 | 1.96 | 100 | 0.77291 / 0, pc-s2-y300.txt |
| rate:ivory | 327 | 30 | 0 | 32.8 | -0.0455 / -0.0677084, s301.sav |
| rate:manpower | 238 | 236 | 5.76 | 58 | 1.30116 / 3.09724, s302.sav |
| rate:minerals | 295 | 263 | 13.6 | 1.16e+03 | -0.079956 / -0.00636, g13_y100.txt |
| rate:science | 143 | 143 | 9.51 | 14 | 1.76268 / 1.54621, s313.sav |
| rate:spice | 327 | 30 | 0 | 32.8 | -0.0065 / -0.0096727, s301.sav |
| rate:unicorns | 246 | 100 | 0.000373 | 65.1 | 0.0126902 / 0.0363648, g53_y200.txt |
| rate:wood | 327 | 288 | 6.03 | 672 | -0.754247 / 0.131917, g25_y100.txt |

Produção: empregos e construções (sem caça, comércio nem eventos do céu); o modelo conta todo forno como ligado.

## Preços fora da meta (tipo, recurso, pior erro %)

nenhum

## O que falta no modelo

Sem efeito = o modelo nem cita o item (ter efeito citado não garante a fórmula certa).

- **buildings**: 5/40 sem efeito: calciner, steamworks, magneto, accelerator, brewery; fora da tabela (7): chronosphere, aiCore, zebraOutpost, zebraWorkshop, zebraForge, stasisPod, ivoryTemple
- **techs**: 3/62 sem efeito: construction, ecology, rocketry; fora da tabela (12): metaphysics, quantumCryptography, blackchain, antimatter, terraformation, hydroponics, exogeophysics, chronophysics, tachyonTheory, cryptotheology, voidSpace, paradoxalKnowledge; só liberam outros: 39
- **policies**: 37/64 sem efeito: republic, socialism, scientificCommunism, liberalism, technocracy, expansionism, transkittenism, necrocracy, radicalXenophobia, isolationism, bigStickPolicy, cityOnAHill, outerSpaceTreaty, militarizeSpace, lizardRelationsEcologists, lizardRelationsPriests, lizardRelationsDiplomats, sharkRelationsMerchants, sharkRelationsBotanists, griffinRelationsMetallurgists, griffinRelationsScouts, griffinRelationsMachinists, nagaRelationsCultists, spiderRelationsGeologists, spiderRelationsChemists, spiderRelationsPaleontologists, dragonRelationsPhysicists, dragonRelationsAstrologers, dragonRelationsDynamicists, epicurianism, carnivale, extravagance, rationing, frugality, sustainability, conservation, terraformingInsight; fora da tabela (3): siphoning, feedingFrenzy, upfrontPayment; só liberam outros: 2
- **upgrades**: 41/143 sem efeito: energyRifts, photovoltaic, solarSatellites, reactorVessel, railgun, nanosuits, miningDrill, oxidation, steelPlants, automatedPlants, nuclearPlants, rotaryKiln, fluidizedReactors, nuclearSmelters, orbitalGeodesy, printingPress, offsetPress, photolithography, uplink, starlink, combustionEngine, fuelInjectors, carbonSequestration, factoryOptimization, factoryRobotics, spaceEngineers, spaceManufacturing, unicornSelection, gmo, cadSystems, logistics, augumentation, neuralNetworks, assistance, enrichedUranium, hubbleTelescope, satnav, satelliteRadio, oilRefinery, oilDistillation, factoryProcessing; fora da tabela (45): unobtainiumAxe, unobtainiumSaw, storageBunkers, stasisChambers, voidEnergy, darkEnergy, chronoforge, tachyonAccelerators, fluxCondensator, lhc, thinFilm, qdot, unobtainiumHuts, eludiumHuts, freightfulExchange, transportSuperposition, unobtainiumDrill, cryocomputing, machineLearning, aiEngineers, chronoEngineers, unobtainiumReflectors, eludiumReflectors, hydroPlantTurbines, amBases, aiBases, amFission, amReactors, amReactorsMK2, voidReactors, relicStation, amDrive, alicornStable, coldFusion, thoriumReactors, enrichedThorium, astrophysicists, mWReactor, eludiumCracker, thoriumEngine, longRangeSpaceships, voidAspiration, distorsion, turnSmoothly, invisibleBlackHand; só liberam outros: 11
- **religion**: 0/11 sem efeito: -
- **perks**: 25/40 sem efeito: codexVox, codexLogos, codexAgrum, megalomania, blackCodex, codexLeviathanianus, diplomacy, zebraDiplomacy, zebraCovenant, navigationDiplomacy, ambassadors, treaties, chronomancy, astromancy, unicornmancy, alicornmancy, anachronomancy, carnivals, willenfluff, pawgan, numerology, numeromancy, voidOrder, adjustmentBureau, ascoh
- **sistemas inteiros fora**: energia, poluição, segundo estágio, engenheiros, líder, embaixadas, desafios, espaço, ziggurat, cryptotheology, time, pactos; comércio só com zebras.
