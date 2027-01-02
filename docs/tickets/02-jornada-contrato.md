# Ticket 02: Jornada aceita outro script, contrato e acusa travamento

| | |
|---|---|
| Situação | Feito |
| Tamanho | 1 sessão: código, 2 arquivos, ~100 linhas |
| Depende de | 01 |
| Libera | 04 |
| Rota | sonnet + `quick` |

## 1. História
Como dono, quero comparar o script antigo e o novo na mesma prova, com a mesma meta por run, e saber na hora quando um deles trava.

## 2. Situação hoje
- `tools/harness/jornada.py` (206 linhas): `script_for` L54-65 sempre parte do `kittens-auto.js`; `play` L68-95 monta `settings` e chama `corerun`; argumentos L146-160; colunas `COLS` L10-11; veredito `fim` perto de L80; linha final L197-198.
- `tools/core/corerun.js` (206 linhas): opções L30-39; laço principal a partir de L100; JSON final L173-200; `--save-out` já grava um save.
- Não há detector de travamento, nem forma de guardar saves no meio (`--snap-years` só guarda dados no JSON).

## 3. Regras
- Contrato por run em JSON (`CONTRATOS.md`): uma lista, uma posição por run.
- **Travamento:** N anos sem o máximo histórico de gatinhos subir, antes de chegar a `minKittens`. N padrão = 150; 0 desliga.
- O script antigo só entende a meta de gatinhos; os perks dele vêm das tabelas dele. Não mudar isso.

**Fora do escopo:** medir a régua (04); mudar `kittens-auto.js`; mudar `gate.py`.

## 4. Implementação, em ordem
1. `corerun.js --stall-years N --stall-until K`: guarda o maior número de gatinhos e o ano em que subiu. Se passar N anos sem subir e o maior for menor que K, para com `stopped: 'stall'` e `stall: { year, kittens, since }` no JSON.
2. `corerun.js --save-years 100,200,300 --save-years-out PREFIXO`: no começo de cada ano da lista grava `PREFIXO_y100.txt`, com a mesma função do `--save-out`. Gravar o save não pode mudar o jogo (conferir no teste 5.2).
3. `jornada.py --script CAMINHO` (padrão `kittens-auto.js`): usado em `script_for` no lugar do nome fixo. Com `--plans`, recusar junto de `--script`, com mensagem.
4. `jornada.py --contracts ARQ.json`: por run, `s['contract'] = lista[n-1]` e `meta = minKittens`. Com `--start-run`, a posição continua sendo o número da run. Run sem contrato na lista: erro claro, sem repetir o último. Sem a opção, tudo como hoje.
5. `jornada.py --stall 150` repassa ao corerun. `fim = 'travou'` quando `stopped == 'stall'`; conta como falha. Mostrar o ano e os gatinhos em que parou. **Decisão 2027-01-02: a régua usa `--stall 0` (sem limite), porque 150 e 200 cortam sementes boas da Run 2; ver `PROPOSTA_V4.md` seção 6 e ticket 04.**
6. `jornada.py --save-years LISTA` repassa, com prefixo `s{seed}-g{n}` na pasta de saída.
7. Criar `tools/harness/contracts-mvp.json`: run 1 `{minKittens:130, targetPerks:[]}`; run 2 `{170, ['diplomacy','engeneering','goldenRatio']}`; run 3 `{220, ['divineProportion']}`; todas com `burnBeforeReset:false, ttTradeoff:0.10`.

## 5. Testes
```
bash tools/runner/run.sh t02_check "python tools/harness/jornada.py --check" 0 --desc "encadeamento de sempre"
bash tools/runner/run.sh t02_stall "python tools/harness/jornada.py --runs 1 --seeds 1 --years 60 --stall 5 --contracts tools/harness/contracts-mvp.json --save-years 20,40 --out t02_stall" 0 --desc "travamento com limite curto"
bash tools/runner/wait.sh t02_check t02_stall --max 170 --lines 12
```
1. `t02_check` PASS, com os mesmos números de antes (o `quick` roda uma vez antes da mudança).
2. Teste rápido do corerun com e sem `--save-years`: mesmo `year`, `kittens` e `bld`.
3. Com `--stall 5`, termina com `travou` ou chega ao ano 60, e a linha mostra ano e gatinhos. Se não travar, repetir com `--stall 1`.

## 6. Critérios de aceite
- [x] Os três testes passam.
- [x] Sem as opções novas, a saída da `jornada.py` é igual à de antes (o travamento, ligado por padrão em 150 anos, só age se travar).
- [x] `kittens-auto.js` sem mudança.

## 7. Armadilhas
- `play` força `reset=True` e `autoReset=1`; manter.
- `settings.resetAt` precisa de 4 valores (`[meta] * 4`); manter.
- Os `.sav` têm um `.ls` ao lado (progresso do script): gravar os dois nos saves do meio.

## 8. Se não couber
Versão mínima: passos 1, 3, 4, 5 e 7. Sem os saves do meio, o 04 usa os do `tools/model/corpus`.

## 9. Entrega
Commit: `feat: jornada takes a script, run contracts and reports a stall`.
