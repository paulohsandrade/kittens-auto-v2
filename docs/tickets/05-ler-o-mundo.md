# Ticket 05: Ler o jogo de forma uniforme

| | |
|---|---|
| Situação | **Reaberto** (2027-01-02): base feita (`51c2521`, 14 saves PASS); falta o passo 4 e os testes novos, antes do 06 |
| Tamanho | 1 sessão: código, `world.js` (~200 linhas), `data.js`, `test.js`, `brain.py` |
| Depende de | 03, 04 |
| Libera | 06, 07 |
| Rota | sonnet + `quick`; revisão do `planner` |

Ler antes: `docs/tickets/CONTRATOS.md` (seção "Mundo").

## 1. História
Como dono, quero que o cérebro veja prédio, pesquisa, troca e caça do mesmo jeito: custo, efeito e o que abre. Assim ele não precisa saber nomes.

## 2. Situação hoje
- O script já tem as funções por tipo (`kittens-auto.js`): `exists` L107, `done` L129, `open` L140, `prices` L170, `purchase` L220. Servem de modelo: portar, não chamar.
- Tabelas do jogo: `bld.buildingsData` (estágios em `stages`), `science.techs` e `policies`, `workshop.upgrades` e `crafts`, `religion` (zu, ru, tu), `space.programs` e `planets`, `diplomacy.races` (`buys`, `sells`), `prestige.perks`. Cada item traz `prices`, `effects`, `unlocks`, e prédios `priceRatio`.
- O titânio das zebras **não** está em `sells`: é calculado no código da troca. Conferir em `js/diplomacy.js` (`tradeImpl`, perto de L1026).

## 3. Regras
- `world.js` percorre tabelas por **tipo**; nenhum nome de item (o `generic.py` confere).
- `data.js` guarda só o que o jogo não expõe em tabela: ganhos extras de troca, caça, exploradores (preço e condição de cada raça) e itens que abrem por condição. Sempre coeficientes (`{ base, per, of }`), nunca função, com a fonte `arquivo:linha`.
- Só leitura.

**Fora do escopo:** prever efeito de compra (06); comida e energia (07); `zu`/`tu` além de preço e efeito; Time e Void.

## 4. Implementação, em ordem
1 a 3. **Feitos** em `51c2521`: `data.js`, `world.js` (`read`) e `test.js world`. Como cada campo é calculado está no código.
4. **Completar** (~120 linhas; formatos em `CONTRATOS.md`):
   - `st`: próximo estágio, com `swap`. Ler por cópia derivada do prédio (`stage + 1`, `val` 0) e rodar nela o `calculateEffects`, com `effects` próprio. `unlocks.stages` entra em `opens`.
   - `zu` e `tu`: preço pelo controlador; `zu` só abre com `game.bld.get(...).on > 0` do prédio dado por `data.js`.
   - `gives`: inverter `unlocks.jobs`. `grow` dentro de cada preço, em todos os tipos.
   - `ex`: `opens` = raças fechadas não ocultas + as de `data.explore.races`. Hoje `open` ignora as ocultas e fecha cedo demais (as zebras são ocultas): abrir também se uma oculta já cumpre a condição.
   - Trocas: os dois ganhos extras de `tradeImpl` (`js/diplomacy.js` L936-959), como dados em `data.js`.

## 5. Testes (`python tools/harness/brain.py world`)
| Caso | Esperado |
|---|---|
| produção | `base + trabalhadores x perWorker` a até 1% de `getResourcePerTick(res, true)` em todos os recursos com produção |
| preços | iguais aos do controlador do jogo em todos os itens abertos |
| abertos | `open` igual ao `open()` do script para b, t, u, p, r |
| só leitura | texto do save idêntico antes e depois do `read` |
| tempo | média de `read` até 3 ms |
| estágio, `zu`, `tu` | `open` e preço iguais aos do jogo (estágio: após `deltagrade`, em cópia) |
| `grow` | preço com +1 unidade, em cópia, igual a `val x grow` em b, st, sp, em, zu, tu |
| empregos | todo emprego fechado com `unlocks.jobs` aparece em algum `gives` |
| `ex` | em cópia: só ocultas fechadas, com a condição cumprida abre; sem, fecha |
| trocas | também o inverso: todo recurso que a troca real deu está em `makes` |
| cobertura | imprimir casos por teste; zero caso reprova (destravar em cópia, se preciso) |

## 6. Critérios de aceite
- [x] Os cinco primeiros testes passam nos saves.
- [ ] Os seis testes novos passam nos 14 saves.
- [ ] Critério de revisão do README, refeito com o passo 4.

## Destino do que tinha ficado de fora
| Item | Dono |
|---|---|
| Próximo estágio | ler: **aqui**; prever: 06; comprar: 10 |
| `zu` e `tu` | ler: **aqui**; comprar e dar nota: 16 |
| Explorador (`ex`) | abrir e `opens`: **aqui**; condição de cada raça: 06 e 08; enviar: 11 |
| `unlocks.jobs` | ler: **aqui**; usar: 06 e 08 |
| Petróleo a 1,05 | **aqui** (`grow` por preço); usar: 06 e 08 |
| Especiarias e blueprint | **aqui**; conferir de novo: 11 |
| Religião repetível | 16 |
| `opens` é só um sinal | 06 (`needs`, `after`), 08 (`reach`), 21 (políticas) |
| Outros tipos | `em` sem efeito: 11; `k`: 17; `p` sem `blocks`, `sm`, `sp`: 21 |

## 7. Armadilhas
- `village.getResProduction()` recalcula se o cache estiver vazio, e esse recálculo **mexe no líder**. Ler `village.resourceProduction`; se for nulo, devolver `null` em `read` e esperar o próximo ciclo.
- Prédio com estágios: o `b` é sempre o estágio atual; o próximo é a ação `st`.
- `priceRatio` muda com perks e upgrades: usar o valor efetivo do jogo, não o da tabela.

## 8. Se não couber
Não há versão mínima para o passo 4: o 06 e o 08 usam tudo. Se não couber, parar e avisar o dono.

## 9. Entrega
Commit: `feat: brain reads stages, religion tiers, jobs and explorers`.
