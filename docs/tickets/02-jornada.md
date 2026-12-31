# Ticket 02: Jornada (partidas em sequência)

| | |
|---|---|
| Situação | Pronto para começar depois do 1 |
| Fase / tamanho | A / um chat |
| Depende de | Passo 1 (`corerun.js --reset-out`, campo `carry`) |
| Libera | Todas as provas dos passos 3 a 9 e 20 a 32 |
| Rota | sonnet + `quick` |

Linhas conferidas no commit `37267ad`. `S:` = `kittens-auto.js`. Linha mudou: procurar pelo nome.

## 1. História
Como dono, quero um comando que jogue várias partidas seguidas no motor real e mostre uma tabela curta, para saber se estamos mais perto da quest a cada mudança.

## 2. Situação hoje
- Não existe. `campaign.py` encadeia partidas só no modelo; `planrun.py` joga uma partida no navegador com bônus escritos à mão.
- Com o passo 1, uma partida é: `corerun.js --load A --stop-kittens N --reset-out B`.
- No corerun o replanejamento fica desligado (`KGA_MANUAL`, S:2793): o script segue a lista `PLAN` fixa (S:22). Ela foi feita para 130; no modelo, com ela a partida 2 para em 137 gatinhos (comentário em `campaign.js:22-23`). Para 170 é preciso dar outra lista.
- `planrun.py` já resolve isso: `script_with(plan)` troca a linha `PLAN` por regex numa cópia do script, e `node tools/harness/planrun.js --game N --carry ARQ --plans DIR` devolve um JSON cujo campo `plan` é a lista completa.

## 3. Regras
- 0 mortes; qualquer morte reprova a semente.
- Mínimos do dono por partida: 130, 170, 220, 320 (a última meta se repete).
- O script de produção roda sem nenhuma mudança além da linha `PLAN` na cópia temporária.
- 1 job pesado por vez; dentro do job as sementes rodam em paralelo.

**Fora do escopo:** comprar perks (7), fazer o TT subir (3), o script resetar (4), melhorar plano (13). A Jornada mede; não conserta.

## 4. Desenho
`tools/harness/jornada.py`: para cada semente, um laço de partidas; cada partida é um processo `corerun.js`; o save de uma entra na outra.

| Opção | Padrão | Efeito |
|---|---|---|
| `--runs` | 2 | quantas partidas |
| `--targets` | `130,170,220,320` | meta por partida; a última se repete |
| `--seeds` / `--first` | 3 / 1 | sementes; a partida `n` usa `semente + 1000*(n-1)` |
| `--plans DIR` | vazio | `gN.plan` / `gN-whole.plan` pelo `planrun.js`; sem arquivo para a partida: `PLAN` do script |
| `--settings JSON` | `{"tap":1,"toggles":{"praise":true,"adore":true,"transcend":true}}` | chaves do script; texto JSON ou caminho de um `.json` |
| `--years` | 1500 | teto de anos por partida |
| `--start DIR` | vazio | usar saves de início (`sN.sav`) em vez de jogo novo |
| `--start-run` | 1 | número da primeira partida quando há `--start` |
| `--out DIR` | `tools/harness/saves/local/jornada/NOME` | guarda `sN-gM.sav` e `resumo.json` |
| `--jobs` | 5 | processos ao mesmo tempo |

Sem `"tap":1` o script desliga Adore e Transcend sozinho (S:42): a Jornada ficaria sem TT e sem aviso.

Tabela, uma linha por partida:
```
sem partida  meta  anos  acum  gatinhos  paragon+  paragon  queimado  TT  worship  epifania  perks  mortes  fim
  1       1   130   378   378       130        60       60         0   0    48.0K    0.0048      -       0  ok
```
`fim`: `ok`, `sem-meta` (bateu no teto), `morte`, `erro`. Depois as medianas por partida e a linha `JORNADA: PASS|FAIL partidas=… sementes=… anos=… mortes=…`.
Semente que falha para ali; as outras continuam. Qualquer `fim` diferente de `ok` dá FAIL e código 1.

## 5. Implementação, em ordem
1. **Conserto no script (vazamento entre partidas).** `restore()` (S:490-501) copia `s.shed` antes de verificar se o progresso é deste jogo (:493). `shed` é a lista de prédios que o script desligou por falta de energia. Depois do reset ela viria da partida velha e o script religaria coisas que nunca desligou. Mudar a linha 493 para só aceitar quando `now() - s.time >= -4000` (o mesmo limite da :496). O resto de `restore()` já devolve `false` no ano 0 e o script recomeça a lista, que é o que queremos. Subir `VERSION` e o `@version` (correção).
2. **Função `play(seed, n, load, plan)`** em `jornada.py`: monta o comando do corerun (`--fast-core --ticks anos*4000 --stop-kittens META --reset-out B --script COPIA --settings JSON --seed S`), lê a última linha do stdout como JSON, devolve o dicionário. Copiar o jeito de `same_game.py:play`.
3. **Plano por partida.** Se `--plans` tem arquivo para a partida: gravar o carry num JSON temporário, chamar `planrun.js --game N --carry ARQ --plans DIR --target META`, usar `plan`. Importar `script_with` de `planrun.py` exige Playwright no topo do arquivo; por isso **copiar** a troca por regex (4 linhas), com o mesmo erro se `PLAN` não for achada.
4. **Carry no formato do modelo.** `planrun.js` lê `{ prestigio: { paragon, burnedParagon, karma, perks }, religiao: { epifania, TT, obeliscos, ateismo, ceuNegro, cripto } }` (ver `carry()` em `tools/model/reset.js:39`). Montar a partir do save seguinte, não do campo `carry` do fim da partida: rodar `corerun.js --load B --ticks 0 --no-script` e ler dele o `carry` (já com paragon e karma novos).
5. **Laço por semente** com `ThreadPoolExecutor(jobs)`; `progress.plan(sementes*partidas)` como em `same_game`/`planrun`, para a barra do runner.
6. **Tabela, medianas, linha final** e `resumo.json` com tudo o que foi impresso.
7. **`--check`**: roda 1 semente com metas pequenas (`--targets 40,45`) e confere o encadeamento em 1 a 2 minutos. Com 40 gatinhos o reset não dá paragon, então o caso só confere `resets` 1 e 2, ano 0, 0 mortes. É o teste que se roda sempre.

## 6. Testes
| Caso | Esperado |
|---|---|
| `--check` | duas partidas, `resets` 1 e 2, sem erro |
| mesma chamada duas vezes | tabelas iguais |
| `.ls` com `shed: {"calciner": 5}` forjado ao lado de um save do ano 0 | `ka.mem.shed` vazio após o 1º ciclo |
| o mesmo `.ls` ao lado do save do qual saiu (k130) | `shed` recuperado como hoje |
| partidas 1 e 2, 3 sementes, sem `--plans`, metas 130,130 | chega nas 6; a 2ª mais rápida que a 1ª |
| idem com `--plans docs/plans/camp`, metas 130,170 | roda até o fim ou até o teto; anotar os anos |

O caso do `.ls` entra em `tools/model/taptest.js` ou num arquivo próprio pequeno; saves forjados só em cópias.

Comandos (pelo `quick`):
```
bash tools/runner/run.sh t02_check "python tools/harness/jornada.py --check" --desc "jornada: encadeamento curto"
bash tools/runner/run.sh t02_same "python tools/harness/same_game.py --seeds 5 --stop-when k130" --desc "conserto do shed: partida 1 igual"
bash tools/runner/run.sh t02_gate "python tools/harness/gate.py" --desc "portao"
bash tools/runner/run.sh t02_j130 "python tools/harness/jornada.py --runs 2 --targets 130,130 --seeds 3" 0 --desc "jornada: 2 partidas a 130"
bash tools/runner/run.sh t02_j170 "python tools/harness/jornada.py --runs 2 --plans docs/plans/camp --seeds 3" 0 --desc "jornada: linha de base 130 e 170"
bash tools/runner/wait.sh t02_check t02_same t02_gate t02_j130 t02_j170 --max 170 --lines 14
```

## 7. Critérios de aceite
- [ ] `t02_j130`: 6 partidas `ok`, 0 mortes, script recomeçando a lista na partida 2 sem ajuda.
- [ ] Repetição idêntica.
- [ ] `same_game` 5/5 iguais e `gate.py` PASS depois do conserto do `shed`.
- [ ] `t02_j170` rodou e os números estão no HANDOVER como **linha de base** da partida 2. Não precisa chegar a 170: isso é dos passos 9 e 13.

## 8. Armadilhas
- Colar partidas no mesmo processo: o jogo fica pausado depois do reset (ticket 01).
- `planrun.js` joga a partida no modelo para montar a lista; se o modelo não chega à meta, `years` vem nulo. A lista ainda serve: usar mesmo assim e marcar `modelo não chega`.
- As listas `docs/plans/camp/*.plan` saíram de busca e têm centenas de linhas; não imprimir.
- `karma` do carry: ler o recurso `karma` do save novo já convertido, não `karmaKittens`.
- Partida lenta: com estoque baixo o motor cai para o tick real. Se passar de 30 min por partida, anotar (vira o passo 33).

## 9. Se falhar
- Partida 2 não sai do ano 0: conferir processo novo e `errors` do JSON.
- Partida 2 mais lenta que a 1 a 130: provável lixo do progresso antigo; repetir sem o `.ls` e comparar.
- Morte na partida 2: é achado, não defeito da Jornada. Registrar semente, ano e estoque de catnip, e avisar.
- Duas tentativas sem passar: parar e anotar no HANDOVER.

## 10. Não verificado
- Tempo real de uma partida de 170 a ~800 anos no corerun.
- Se `ka.mem.shed` antigo chega a causar dano; o conserto vale de qualquer jeito.
- Se o `carry` do save novo traz os mesmos números que o modelo calcula (`reset.js carry`). Vale imprimir a diferença uma vez.

## 11. Entrega
Commit: `feat: jornada.py plays runs in a row; fix stale shed after a reset`. Atualizar na matriz a linha "Várias partidas seguidas" e acrescentar `jornada.py` ao mapa do CLAUDE.md só se o dono pedir. O resto dos docs no `/finish`.
