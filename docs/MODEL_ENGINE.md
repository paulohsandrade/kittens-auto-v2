# Motor geral do modelo (Bloco 1, PR 2): desenho do planner, 2026-12-29

Resumo: tudo atrás de `relGame` (false = ano 0, igual ao sim.h, não muda). Efeitos vêm das tabelas do jogo (`gen.js` -> `tables.js`); o leitor lê só ESTADO (nunca taxa, teto, preço ou total de efeito calculado); o que é calculado no jogo é escrito à mão em `model.js`. Foto compara `effect:<nome>` com `game.getEffect`. Nunca usar `calibrar` para esconder erro. Arquivo novo de modelo não: `embed_model.js` só leva tables/model/planner/reset.

## Causas por grupo (arquivos do jogo em `../nuclear-unicorn/kittensgame`)
| Grupo | Causa | Fonte | Situação |
|---|---|---|---|
| Tetos, moradia, teto de cultura | base do armazém também multiplica; liberty +1; manuscrito é UDR | core.js updateEffectCached, resources.js addBarnWarehouseRatio, workshop.js fastforward | parte 1.1 |
| Preços t/u (5%), r (11%) | líder cientista / sábio (monarquia multiplica) | village.js getEffectLeader ~234-287 | confirmada |
| Ofícios (10%) | líder engineer + metallurgist/chemist por tag | game.js getCraftRatio ~4412, resources.js tags | confirmada |
| Luxos (33%) | demanda com LDR por gerente; o modelo usa min(.9, .04*tradeposts) | core.js, game.js LDR | corrigida (1.3) |
| Ferro/ouro 100%, madeira | fundidoras desligadas (`on`) contadas como ligadas; faltava também o bônus da autocracia (nível do líder) | buildings.js ~1088-1150, game.js ~3745 | corrigida (1.3) |
| Minerais 1160% | fundidora sem insumo roda em fração (getAmtDependsOnStock) | resources.js ~695 | corrigida (1.4) |
| Carvão | steamworks -0.8; geólogo = .015 + bônus; carvão da fundidora é Autoprod (5% do paragon) | buildings.js ~1281, village.js | corrigida (1.4) |
| Produção por emprego (2-14%) | habilidade, rank e líder de cada gatinho | village.js ~618-735, 782 | corrigida (1.4) |
| Catnip 1380% (s315) | gatinhos livres, poluição, clima, cervejaria/biolab? | game.js calcResourcePerTick | corrigida (1.4) |
| Manpower 58% (s302) | railgun, weaponEfficency, zebras, mint | workshop.js, village.js | corrigida (1.4) |
| Unicórnios 65%, fé 36% | paragon, unicornSelection, ziggurate; líder/habilidade | workshop.js, religion.js | corrigida (1.4) |

## Ordem de produção (parte 1.3/1.4)
Seguir `calcResourcePerTick` (game.js ~3666): base x clima; + empregos; razões; steamworks; paragon; poluição; + Autoprod; magneto; reator; solar; CMBR (não no carvão); + PerTickProd; festival; + PerTick; política; + consumo. `getResourcePerTick(res, true)` soma conversores. Uma só função de produção para `avancar`, `calibrar` e `phototest.js rates()`.

## Riscos e conferência
Previsões de reset mudam (reset.js usa relGame). `modelspeed` só mede o ano 0: medir também relGame. Conferir: modelparity, religiontest, resettest (formula, noise, worship, cases), modelpredict, phototest completo; `kittens-auto.js` intacto.

- 1.2 feito (2026-12-29): líder nos preços e ofícios. Antes de embutir no script, o leitor do `kittens-auto.js` precisa mandar `village.leader` e `village.nagaEmbassies` (o `adaptSnapshot` já os espera). Fora do modelo: desconto de navio por satélite.
