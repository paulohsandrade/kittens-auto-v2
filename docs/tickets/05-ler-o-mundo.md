# Ticket 05: Ler o jogo de forma uniforme

| | |
|---|---|
| Situação | Feito (2027-01-02): 5 testes + livres/trocas/destrava PASS em 14 saves; generic.py 0 violacoes; revisão do planner feita e 4 correções aplicadas |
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
- `data.js` guarda só o que o jogo não expõe em tabela. Lista fechada:
  1. troca com zebras: titânio (chance `0,15 + 0,0035 x navios`; quantidade `1,5 + 0,03 x navios`), com a fonte `arquivo:linha`;
  2. caça: 100 de catpower menos o efeito `huntCatpowerDiscount` (`js/village.js` L1032); peles `40 + 32,5 x hunterRatio`; marfim `(0,45 + 0,02 x hunterRatio) x (25 + 20 x hunterRatio)`;
  3. exploradores: 1000 de catpower; condição de cada raça aparecer;
  4. prédios que o jogo destrava por condição, e não por `unlocks`.
  Como são fórmulas, escrever como coeficientes (`{ base, per, of }`), nunca como função.
- Só leitura.

**Fora do escopo:** prever efeito de compra (06); comida e energia (07); `zu`/`tu` além de preço e efeito; Time e Void.

## 4. Implementação, em ordem
1. `data.js` com as quatro tabelas.
2. `world.js`: `read(game)` monta `res` e depois `acts`, por tipo, no formato do contrato.
   - `base` = `game.calcResourcePerTick` sem empregos + conversões; conferir em `game.js` L4582 (`getResourcePerTick(res, true)`) o que entra na conversão.
   - "Sem empregos": objeto derivado do `village` cujo `getResProduction()` devolve `{}` (ver 06, seção 3).
   - `perWorker`: com trabalhadores no emprego, produção real ÷ trabalhadores; sem nenhum, `modifiers` do emprego x felicidade, passado pela mesma conta.
   - `opens`: inverter os `unlocks` de todos os tipos + tabela 4 do `data.js`.
   - `makes` de ofício = `1 + getResCraftRatio(nome)`; de troca, média `chance x valor x estação x bônus`.
3. `test.js` com `world`: abre cada save de `tools/brain/saves/` (modelo: `tools/model/node_game.js` L4-9), chama `read` e confere a seção 5. `tools/harness/brain.py` repassa.

## 5. Testes (`python tools/harness/brain.py world`)
| Caso | Esperado |
|---|---|
| produção | `base + trabalhadores x perWorker` a até 1% de `getResourcePerTick(res, true)` em todos os recursos com produção |
| preços | iguais aos do controlador do jogo em todos os itens abertos |
| abertos | `open` igual ao `open()` do script para b, t, u, p, r |
| só leitura | texto do save idêntico antes e depois do `read` |
| tempo | média de `read` até 3 ms |

## 6. Critérios de aceite
- [x] Os cinco testes passam nos 13 saves.
- [x] Critério de revisão do README.

## Adiado
- Próximo estágio de prédio e `unlocks.stages` não emitidos (o 3.18.4 também não sobe estágio).
- `zu`/`tu` fora (sem `kind` no contrato).
- `ex` sem `opens` (ticket 11 liga a `tr:` de raças travadas).
- `unlocks.jobs` sem lugar no contrato (regra 4 do 08 vai precisar).
- Petróleo de prédio espacial cresce 1,05 e não `priceRatio`.
- Especiarias e blueprint fora das trocas.
- Melhorias religiosas repetíveis ficam `open=false` depois da primeira (paridade com o script).

## 7. Armadilhas
- `village.getResProduction()` recalcula se o cache estiver vazio, e esse recálculo **mexe no líder**. Ler `village.resourceProduction`; se for nulo, devolver `null` em `read` e esperar o próximo ciclo.
- Prédio com estágios: preço, efeito e nome vêm do estágio atual; o próximo estágio é outra ação (`kind` `b` com ordem própria no script: conferir `purchase`).
- `priceRatio` muda com perks e upgrades: usar o valor efetivo do jogo, não o da tabela.

## 8. Se não couber
Versão mínima: tipos b, t, u, r, x, tr, h. Os demais (p, sm, sp, em, ex, k) entram no ticket que os usa: `ex` e `em` no 11, `k` no 17; `p`, `sm` e `sp` no 21.

## 9. Entrega
Commit: `feat: brain reads the game as uniform actions`.
