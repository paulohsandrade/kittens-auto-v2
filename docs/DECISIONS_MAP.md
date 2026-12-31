# Mapa de decisões: quem decide o quê, e como otimizar (proposta, 2026-12-30)

**Resumo**
1. Hoje o planner só ordena compras; o follower faz o resto com regras fixas, quase nenhuma otimizada.
2. No script do dono, **ninguém** decide embaixadas, embaixadores e trocas (fora zebras): só existem com `fullPlan`, desligado.
3. O planner só mede "tempo até 130 gatinhos". Não dá valor a paragon, TT nem fé guardada para o reset.
4. Por isso, 1 priest nunca foi provado certo: o teste "sem ganho" (2026-12-26) usou essa régua curta.
5. Proposta em 3 níveis: **campanha** (estratégico), **planner** (tático), **follower** (operacional).
6. A ligação entre eles é uma **tabela de preços**: quantos anos economiza 1 unidade a mais de cada recurso.
7. Comércio vira um bloco só: trocas, embaixadas, exploradores e embaixadores usam o mesmo preço, no follower.
8. Há lenhador demais quando mover 1 gatinho para outro emprego economiza mais tempo.
9. Tudo é testado no simulador; o jogo nunca é mexido para medir.
10. Alerta: 7 a 10 resets exigem TT 7 a 10, e o PLAN estima TT 7+ inviável com os bônus atuais.
11. Primeiro passo: a partida nova do modelo, que trava em 36 gatinhos. Sem ela não há campanha.
12. Perguntas ao dono no fim.

## (a) Quem decide

Níveis: **E** = estratégica (vale para a partida ou campanha), **T** = tática (próximos anos), **O** = operacional (agora).

| Decisão | Hoje | Otimizada? | Nível | Deveria decidir |
|---|---|---|---|---|
| Meta da partida, quando resetar | Dono; conselheiro sugere | Pouco (uma partida por vez) | E | Campanha sugere, dono confirma |
| Meta de TT, Adore, Transcend | Dono (desligado) | Não | E | Campanha sugere, dono confirma |
| Quais perks e em que ordem | Dono | Não | E | Campanha sugere, dono confirma |
| Ordem de prédios, ciências, upgrades | Planner | Sim, até 130 | T | Planner, com a nova régua |
| Políticas | Lista do planner | Só como item da lista | E | Planner; fora do plano, dono |
| Espaço e Lua | Ninguém (`fullPlan`) | Não | E/T | Campanha decide ir; planner ordena |
| Preço de cada recurso | Não existe | Não | T | Planner calcula e publica |
| Embaixadas | Ninguém (`fullPlan`) | Não | T | **Follower, bloco Comércio** |
| Trocas com raças | Follower, só zebras, sob demanda | Não | O | **Follower, bloco Comércio** |
| Exploradores | Follower, regra fixa | Não | O | **Follower, bloco Comércio** |
| Nº de embaixadores | Ninguém (`fullPlan`) | Testado, sem ganho | O | **Follower, bloco Comércio** |
| Fazendeiros | Follower, mínimo seguro | É segurança | O | Follower (trava) |
| Lenhador, minerador, scholar, geólogo, caçador | Follower: iguala a demanda das próximas compras | Em parte | O | Follower, por preço |
| Sobra de gatinhos | Follower: 30% / 40% / resto lenhador | Não | O | Follower, por preço |
| Priests | Follower: 1 fixo | Não para a campanha | O, com meta E | Follower; preço da fé vem da campanha |
| Praise | Follower: fé ≥ 98% | Não | O | Follower |
| Manuscript, compendium, ship | Lista fixa + demanda | Só a ordem | T | Meta mínima do planner; excedente do follower |
| Blueprint | Só sob demanda | Não | O | Follower, por preço |
| Refino, caça, siderúrgicas | Follower, regras fixas (35%) | Não | O | Follower, por preço |
| Energia, comida, frio | Follower, ordem fixa | É segurança | O | Follower (trava, acima de tudo) |
| Líder | Só promoção | Testado, sem ganho | O | Fica como está |
| Festival, unicórnios, leviatãs, time crystals, pactos | Ninguém | Não | T/O | Dono, até a segunda leva |

## (b) Arquitetura

**Regra 1: uma decisão, um dono.** Decide quem tem a informação e o prazo certos: difícil de desfazer e com efeito de décadas sobe; o que muda a cada minuto desce.

**Regra 2: mesmo código no jogo e no modelo.** O planner precisa simular o follower de verdade; senão otimiza outro jogador. Hoje diferem: siderúrgicas, exploradores, regra de emergência.

O que cada nível entrega ao de baixo:

- **Campanha → planner:** meta da partida (gatinhos, TT, Lua sim/não) e valor em anos de +1 paragon, +1 TT e +1 worship.
- **Planner → follower:** lista de compras, metas mínimas de itens, **preço por recurso** e reserva (o que não pode ser gasto).
- **Follower → planner:** o previsto contra o real; se desviar, replaneja.

**Por que as embaixadas ficam com o follower.** Uma embaixada só vale pelas trocas futuras. O Comércio faz uma conta só:

- Troca vale se: ganho médio × preço > catpower e gold gastos × preço.
- Embaixada vale se: ganho extra nas trocas previstas até o fim da partida > cultura gasta × preço.

O planner não perde o longo prazo: ele fixa o preço da cultura e simula essa mesma regra. As ações `em:`, `tr:`, `am:`, `ex:` da lista ficam só para comparação nos testes.

## (c) Como otimizar

### Régua da campanha
`custo = anos desta partida + anos que ainda faltarão depois do reset`

A segunda parte vem de uma tabela "anos restantes por paragon, TT e resets feitos", feita encadeando partidas no simulador. Morte reprova. TT < resets reprova (ou recebe custo, conforme o dono). Fim: Metaphysics iniciais com Renaissance (~1.375 paragon). T(130) segue como teste de regressão.

### Preço de cada recurso
- **Rápido, ao vivo:** quanto tempo as compras do plano esperam por cada recurso. Recurso no limite ou que ninguém espera vale perto de zero.
- **Conferência, offline:** no **modelo**, dar +10% de produção de um recurso e ver quantos anos o plano economiza. Nada toca o jogo.

### Empregos: tem lenhador demais?
Valor de 1 gatinho no emprego = produção extra × preço, somada nos recursos. Comparar o pior emprego com o melhor:
- diferença > 10%: mover 1 gatinho por vez e recalcular (o valor cai quando o recurso deixa de faltar);
- fazendeiros mínimos nunca entram na conta;
- manter o intervalo de 100 ticks contra vaivém.

Trocar de emprego não apaga a experiência do gatinho, então corrigir é barato.

### Priests
A fé vale por duas vias: bônus solar agora (planner) e worship → Adore → TT (campanha). Com o preço somado, o priest disputa vaga como os outros. Esperado: poucos no começo e muitos perto do reset. Comparar 1, 5%, 15%, 30% e "todos os dispensáveis nos últimos N anos", na régua da campanha.

### Embaixadores
O emprego exige o perk `ambassadors` (100 paragon), portanto **não existe na 1ª partida**. Vagas: uma por raça conhecida, mais as dos Tratados. Gastam cultura, que disputa com embaixadas e manuscripts. O teste atual não achou ganho: padrão zero, a menos que a conta de preço diga o contrário. Comprar o perk é decisão da campanha.

### Ciência e conversões contínuas
Ciência parada no limite vale zero. Convertida, vale o que o produto valer. A regra:
- converter quando valor do produto > valor dos ingredientes, sem invadir a reserva da próxima compra;
- perto do limite, a ciência é quase grátis e a conversão costuma valer;
- achar o gargalo da corrente (peles → parchment → manuscript → compendium → blueprint). Se faltam peles, mais scholars não ajudam: faltam caçadores. Se falta cultura, ela disputa com embaixadas.

Então "scholars o tempo todo" só compensa enquanto a ciência for o gargalo. Compendium também aumenta o limite de ciência, e isso entra no valor.

## (d) Roteiro (um passo por chat)

Tudo nasce desligado. **Aceite padrão** para regra nova: ≥ 12 saves pareados no modelo, mediana ≥ 1% melhor e vitória em 9 de 12; depois 6 jogos de teste sem piora; `gate.py` PASS; 0 mortes. Falhou em 2 rodadas: registrar e deixar desligada.

| # | Passo | Pronto quando |
|---|---|---|
| 1 | Consertar a partida nova do modelo (trava em 36) | Chega a 130; diferença para o jogo ≤ 5% na mediana |
| 2 | **Placar**: encadear resets em `tools/model/` | Mesmo número em 2 execuções; mostra anos, paragon e TT por partida |
| 3 | Relatório de desperdício (só leitura): tempo no limite, gatinhos por emprego, o que cada compra esperou | 3 maiores perdas listadas, em 12 saves |
| 4 | Igualar modelo e follower (siderúrgicas, exploradores, emergência) | Paridade mantida; desvio previsto x jogo não piora |
| 5 | Tabela de anos restantes e custo da regra do TT | Valor de +10 paragon e +1 TT; resposta à pergunta 1 |
| 6 | Trocar a régua do planner | Placar melhora; T(130) piora no máximo 3% |
| 7 | Preços por recurso | Rápido e offline concordam nos 3 recursos mais caros em 9 de 12 saves |
| 8 | Empregos por preço, com priests | Aceite padrão, no placar |
| 9 | Conversões por preço | Aceite padrão; nenhuma compra atrasada por reserva gasta |
| 10 | Bloco Comércio | Aceite padrão; embaixada só com troca que a pague |

**Substituído (2026-12-31): o otimizador não é adiado, ver `docs/BACKLOG.md`.**

**Antes de otimizar a 1ª campanha:** 1 a 8 obrigatórios. 9 e 10 entram se o passo 3 mostrar perda relevante. Depois: experimento do otimizador e campanha completa (BACKLOG 2 e 3). `tune.py` só volta com um `SPACE` novo, feito dessas regras.

**A conferir na fonte:** limite de fé (passo 8; leituras divergentes) e receitas de craft (passo 9).

## (e) Perguntas ao dono (respondidas 2026-12-30: ver `DECISIONS.md`, Log)

1. **Regra do TT:** se o passo 5 confirmar que TT ≥ resets é inviável ou muito cara, prefere menos resets com partidas maiores, ou aceitar menos TT? *Sugestão: decidir com o custo em anos na mão.*
2. **Comércio automático:** depois de aprovado nos testes, o follower pode gastar cultura, catpower e gold sozinho em trocas e embaixadas? *Sugestão: sim, com chave no painel, desligada no início.*
3. **Ordem:** posso adiar o experimento do otimizador para depois dos passos 1 a 8? *Sugestão: sim; sem a régua certa ele otimiza a coisa errada.*
4. **1ª partida:** aceita que ela chegue mais tarde aos 130 se o total da campanha cair? *Sugestão: sim, até 3%, como no passo 6.*
