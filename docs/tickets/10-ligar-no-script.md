# Ticket 10: Ligar o cérebro no script: compras e ofícios

| | |
|---|---|
| Situação | A fazer |
| Tamanho | 1 sessão: código, `embed_brain.js` e `kittens-auto.js` (~130 linhas) |
| Depende de | 09 |
| Libera | 11 |
| Rota | sonnet + `quick`; revisão do `planner` |

## 1. História
Como dono, quero que o cérebro compre de verdade no simulador, com uma chave desligada por padrão, e o script antigo intacto ao lado.

## 2. Situação hoje
- `cycle()` L3880-3925 chama `follow()`, que mistura lista, reservas, fé, trocas e empregos (L3558-3773).
- Reaproveitáveis, por ação: `purchase(x)` L220 (x = `{k, n}`), `craftFor` L293, `guard.canBuy` L997, `log`, `backup`, `shedEnergy`.
- `tools/embed_model.js` (26 linhas) mostra como embutir arquivos entre marcas dentro do script.

## 3. Regras
- Com `settings.params.brain !== true`, nada muda.
- Com a chave ligada **não** rodam: `follow`, `watch` (planner), `moonRestart`, `buyPerks`, lista, `fallback`, `late()`.
- Continuam valendo: pausa com outro script, `observeOnly`, `guard` só nas proteções (backup, jogo alterado), `shedEnergy`, `persist`, `autoReset` com a meta do contrato.
- Até o 12, empregos pelo `assignJobs` antigo (L3783), recebendo como `need` o `missing` do cérebro. Até o 11, só se abre troca e caça pelo que `assignJobs` e o jogo já fazem: o desempenho ainda não conta.

**Fora do escopo:** trocas e caça (11); empregos (12); desempenho (13); painel (25).

## 4. Implementação, em ordem
1. `tools/embed_brain.js`: cópia do `embed_model.js`, com `world`, `data`, `survival`, `brain`, `campaign`, marcas `BRAIN-BEGIN/END`; opção `--check` (sai 1 se o embutido estiver velho).
2. `kittens-auto.js`: inserir as marcas logo após `MODEL-END` e rodar o embute.
3. Entre `// BRAIN-CYCLE-BEGIN` e `// BRAIN-CYCLE-END`, a função `brainCycle()`:
   1. `observeHandler` se houver evento no céu; colher catnip à mão enquanto não houver gatinhos (como L3562-3568);
   2. `W = read(game)`; se `null`, sair;
   3. se algo mudou (compra, destravado, gatinho, estação), `D = decide(W, contrato, mem.brain, veto)`; senão, usar o `D` guardado;
   4. `D.buy`: fabricar o que falta com `D.uses` dos ofícios, conferir `veto`, `purchase`, registrar no `log` com o `why`; repetir até 20 compras no ciclo;
   5. para o `target`: fabricar só o que não gasta o `limit`;
   6. `assignJobs` com o `missing`;
   7. `state.target`, `state.queue` (de `D.top`) e `state.why`.
   8. `st` em `purchase`: `StagingBldBtnController.deltagrade(model, +1)` (sem a janela de confirmação) e comprar a 1ª unidade. Só com o preço dela no estoque; `backup` antes, pois vende os atuais.
4. `cycle()`: `brainOn() ? brainCycle() : follow();`, e pular `watch` e `moonRestart` com a chave ligada.
5. `goalNow()` (L566): com a chave ligada, `minKittens` do contrato.
6. Subir `VERSION` e `@version`.

## 5. Testes
```
bash tools/runner/run.sh t10_on "python tools/harness/jornada.py --runs 1 --seeds 1 --years 60 --settings tools/brain/settings-brain.json --contracts tools/harness/contracts-mvp.json --out t10_on" 0 --desc "cerebro comprando, 60 anos"
```
mais os comandos de revisão do README. Criar `tools/brain/settings-brain.json` com `params.brain: true`.

## 6. Critérios de aceite
- [ ] 60 anos com a chave ligada: 0 erros, 0 mortes, mais de 20 gatinhos.
- [ ] Todo registro de compra traz o motivo.
- [ ] Em cópia com estágio liberado, `st` troca o estágio e deixa 1 unidade; sem estoque, não faz nada.
- [ ] `same_game.py` OK com a chave desligada; `embed_brain.js --check` OK.
- [ ] Critério de revisão do README.

## 7. Armadilhas
- `guard.canBuy` inclui `pl.hold` e `energySafe` com `late()`: no veto, usar só o que é proteção; energia vem de `survival`.
- `persist`/`restore` guardam a lista: com a chave ligada, não restaurar plano.
- Ofício arredonda para cima: nunca fabricar além do que o preço pede.

## 8. Se não couber
Versão mínima: sem o passo 3.5 (fabricar para o alvo antes da hora). O 12 não depende dele.

## 9. Entrega
Commit: `feat: brain behind a switch buys and crafts`.
