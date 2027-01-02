# Ticket 16: Ouro para a Solar Revolution

| | |
|---|---|
| Situação | Depois do 15 |
| Fase / tamanho | A / um chat |
| Depende de | 2 (Jornada), 13 (planos das partidas 2 e 3) |
| Libera | 20 |
| Rota | sonnet + `quick` |

Linhas conferidas no commit `37267ad`. `S:` = `kittens-auto.js`.

## 1. História
Como dono, quero que o script não gaste em trocas o ouro da Solar Revolution, que dá bônus de produção até o fim da partida.

## 2. Fatos
- Solar Revolution: precisa de 1.000 de worship; custa 500 de ouro e 750 de fé.
- Medido: sai no ano **339** no motor real e no **45** no modelo. O modelo não vê a disputa pelo ouro.
- Quem gasta: trocas com zebras (`Math.floor(R('gold').value / goldCost)`, S:3368-3407) e promoção do líder (`lead()`, S:3205-3218, já para quando `need.gold`).
- **Tentativa anterior** (`GOLD_PATCH`, `tools/harness/planrun.py:105-110`, opção `--exp-gold`): reservar o preço de **qualquer** item em que só falta ouro. Partida 3 melhorou (432,1); partida 2 piorou (parou em 166 de 170). Rejeitada.
- Por que piorou, hipótese: a reserva geral corta a troca por titânio, que constrói casas.

## 3. Regra proposta (reserva estreita)
Guardar 500 de ouro **só** quando todas forem verdade:
1. `solarRevolution` não comprada, na janela do plano;
2. worship ≥ 1.000;
3. fé atual + fé dos próximos 2 anos ≥ 750;
4. limite de ouro ≥ 500;
5. a reserva começou há menos de 10 anos (depois solta por 10 anos).

Com a reserva, a troca usa `ouro − 500`. Não muda empregos nem fornalhas.

Variante B, se a A não passar: igual, mas **soltar** quando titânio for a única falta de uma casa da janela.

**Fora do escopo:** reservar ouro para outros itens; mudar preço de troca.

## 4. Implementação, em ordem
1. **Medir antes** (`t16_base`): anos e ano da Solar Revolution, partidas 2 e 3, 6 sementes.
2. **Função em `follow()`**, antes das trocas:
   ```js
   // gold kept for Solar Revolution, which the Zebra trades would spend for centuries (docs/tickets/16)
   function keepForSolar() {
     const sr = game.religion.getRU('solarRevolution');
     const on = sr && !sr.on && inWindow('r', 'solarRevolution') && game.religion.faith >= 1000   // worship
       && R('faith').value + 2 * YEARTICKS * perTick('faith') >= 750 && lim('gold') >= 500;
     if (!on) { mem.solarAt = 0; return 0; }
     if (!mem.solarAt) mem.solarAt = now();
     return (now() - mem.solarAt) % 20 < 10 ? 500 : 0;
   }
   ```
   `inWindow` e `perTick` são nomes ilustrativos: usar o que `follow()` já tem para ler a janela e a taxa. `game.religion.faith` é o worship; `R('faith')` é a fé.
3. **Aplicar** nas trocas com zebras e em `otherTrades`: `(R('gold').value - keep) / goldCost`, no mínimo 0.
4. **Chave de medida:** `settings.params.solarGold` (`undefined` = ligado depois de aprovado; `false` = antigo).
5. Remover `GOLD_PATCH` e `--exp-gold` do `planrun.py` quando a decisão sair.
6. **Modelo:** se aprovado, aplicar a mesma reserva onde o `sim` troca com zebras, em `model.js`, atrás de `relGame`. Se ficar grande, deixar para o 20 e anotar.

## 5. Medir
```
bash tools/runner/run.sh t16_base "python tools/harness/jornada.py --runs 3 --targets 130,170,220 --seeds 6 --plans docs/plans/camp5 --out t16_base" 0 --desc "partidas 2 e 3 antes"
bash tools/runner/run.sh t16_a "python tools/harness/jornada.py --runs 3 --targets 130,170,220 --seeds 6 --plans docs/plans/camp5 --out t16_a" 0 --desc "reserva estreita" --base t16_base
bash tools/runner/run.sh t16_gate "python tools/harness/gate.py" 0 --desc "portao"
bash tools/runner/wait.sh t16_base t16_a t16_gate --max 170 --lines 14
```
`t16_base` com a chave em `false` por `--settings`. Se a partida 3 ainda não chega a 220 no motor, usar meta 200 nas duas e dizer isso. Com saves de início salvos pela Jornada, `--start`/`--start-run` evita repetir a partida 1.

Tabela, por partida: anos (mediana), sementes que chegam, ano da Solar Revolution, titânio trocado.

## 6. Critérios de aceite
- [ ] Partidas 2 e 3: mediana não piora mais de 1% e nenhuma semente deixa de chegar.
- [ ] Ao menos uma melhora 2% ou mais.
- [ ] 0 mortes; `gate` PASS.
- [ ] Partida 1: `same_game` com diferença explicada (a regra também vale nela).
- [ ] Decisão escrita em EXPERIMENTS, mesmo se rejeitada.

## 7. Armadilhas
- Mesma semente, decisões diferentes: o jogo sorteia outra sequência. Comparar mediana de 6, não semente a semente.
- `need.gold` também liga fornalhas: não criar necessidade nova de ouro.
- O nome do campo de compra em religião: conferir no código que já lê `solarRevolution` (`grep -n "solarRevolution" kittens-auto.js`).

## 8. Se falhar
A e B rejeitadas: **não** tentar uma terceira. Desligar, registrar e passar ao 17. Aí o defeito está no modelo, que promete o ano 45: assunto do 20.

## 9. Entrega
Commit: `feat: keep gold for Solar Revolution` ou `docs: gold reserve rejected`.
