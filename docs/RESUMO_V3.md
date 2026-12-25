# Resumo: Caminho Rápido, Fases 1 a 3 (2026-12-24)

## Em uma frase
O V3 chega a 130 gatinhos no ano **406** em média (24 sementes novas, 0 mortes), contra **667** da V2. Ainda **não está liberado** para o seu jogo: o `gate.py` reprova no item `late`.

## Antes e depois
| Medida (ano dos 130 gatinhos; menor é melhor) | Ano | Mortes |
|---|---|---|
| V2 0.18.1 (12 sementes) | 667 | 0 |
| Fase 0, primeiro plano (12 sementes) | 444 | 0 |
| Plano campeão da Fase 2 (11 sementes) | 409 | 0 |
| **V3 no núcleo Node (24 sementes, 301-324; pior 421)** | **406** | 0 |
| **V3 no navegador real (semente 301)** | **411** | 0 |

As medições do V3 usam o bônus de dezembro (+10 de felicidade). Sem ele ainda não foi medido.

## Fase 1: modelo igual ao jogo
Erro do modelo caiu de até 10,4% para no máximo 2,8% nos planos que chegam a 130, na mesma ordem. O plano da V2 nunca chega a 130 no jogo real (o modelo diz 769).
Causas: corte raso e mineração a céu aberto (+30%, não +0,3), falha de 30% nas trocas com zebras, bônus de ouro/cultura/fé, teto de catpower.

## Fase 2: busca longa
Uma rodada de 45 min (449 mil partidas) bastou: 409 (meta: até 420). Não fiz outras rodadas.

## Fase 3: script V3
| Teste | Resultado |
|---|---|
| Zero sondas | passou |
| 24 sementes novas | passou, 0 mortes, 0 erros |
| Recarregar a página (anos 100 e 250) | passou: -1,0 e +2,7 anos (antes da correção: +410 e +108) |
| Retomar save avançado de outra estratégia | cresce, 0 mortes, sem recompra, **mas devagar** (em 50 anos: 42→52, 32→33, 64→65, 71→77) |
| `gate.py` load, deaths, fresh, stall | passou (fresh 42,75 contra 32,5) |
| `gate.py` late | **reprovou**: 52 contra 62,5 (cidade montada pela V2, comparada com a própria V2) |
| Navegador real | passou |

**Atenção:** se o seu save atual veio do script antigo ou da V2, o V3 vai avançar devagar nele. Ele rende o esperado em jogo novo.

## Decisões tomadas pelo planner (Opus)
- Retomada de save: um lugar na janela por construção, faixa de moradia segura e resgate de armazém; sem replanejar.
- Depois, para o recarregar da página: o progresso fica guardado no navegador e é conferido com o jogo; o modo de retomada só liga após 5 anos sem casa.
- Não mexer nos números de referência do gate.

## Fase 4: mapa (detalhes com o planner)
| Área | Situação | Risco |
|---|---|---|
| **Reset (2ª partida)** | recomendado primeiro: 130 gatinhos dão 60 paragon (+60% produção) e ~+12,5 de felicidade; pouca mudança no modelo | médio (irreversível) |
| Energia | falta produção/consumo de watts e efeito do inverno | médio |
| Espaço | muita mecânica nova (foguetes, óleo, Lua, unobtainium) | alto |
| Fé avançada | itens já existem no modelo, faltam efeitos; ganho pequeno | baixo |
| Trocas com outras raças | hoje só zebras | médio |

Ordem: fechar a Fase 3 → save pós-reset de teste → rodar o V3 na 2ª partida → ensinar paragon/karma ao modelo → conferir erro ≤5% → nova busca → duas listas no script.

Meta sugerida: anos da 1ª partida + anos da 2ª até 130, 0 mortes; segue se a 2ª for pelo menos 15% mais rápida que a 1ª.

## O que você precisa decidir
1. **Gate `late`:** trocar as referências `late` e `fresh` pelos números do V3 (recomendado) ou continuar ajustando a retomada?
2. **Fase 4:** a meta é a 2ª partida (recomendado) ou o espaço na 1ª?
3. O reset pode ser automático? Recomendado: não, o script só avisa.
4. Aceita resetar com menos de 130 gatinhos se o total de anos cair?

## O que ficou como estava
- `loader.user.js` ainda baixa o script **antigo** do GitHub; nada muda no seu jogo.
- Sem merge na `main`. O PR 16 (`dev` → `main`) segue aberto.
- Plano campeão: `docs/prototipo-plano-rapido/fase2/champion.plan`. Trocar no script: `node tools/embed_plan.js <plano>`.
- Item estranho no plano: `fascism` está na lista, mas a `factory` que ele exige não está.
