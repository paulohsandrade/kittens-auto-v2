# Ticket 04: Medir a régua e guardar saves do meio

| | |
|---|---|
| Situação | Feito (2027-01-02) |
| Tamanho | 1 sessão: só medição, 2 corridas longas (~30 min de máquina cada, estimativa) |
| Depende de | 02 |
| Libera | 05, 13, 18, 20 |
| Rota | sonnet + `quick` |

## 1. História
Como dono, quero os números do script atual na prova nova, para saber se o cérebro novo é melhor.

## 2. Situação hoje
- Conhecidos: T(130) = 378,5 anos (24 sementes); Run 2 = 1061/786/787 anos, TT 3 nas 3 sementes.
- Não conhecidos: Run 3 até 220 pelo script sozinho; se ele trava, e onde.
- Save do travamento: `tools/model/corpus/g00_y100.txt` (55 gatinhos no ano 100).
- Referência de velocidade: 683 anos levaram ~425 s, com 3 jogos ao mesmo tempo.

## 3. Regras
- Script: `kittens-auto.js` 3.18.4 como está. Não aplicar o conserto antigo.
- "Não termina" é um resultado válido da régua.

**Fora do escopo:** mudar código; investigar por que trava.

## 4. Execução, em ordem
1. `--start` da `jornada.py` (L99-101) espera uma **pasta** com `s{semente}.sav`. Criar `tools/brain/saves/start-g00/` com a cópia de `g00_y100.txt` como `s1.sav`, e o `.ls` ao lado com o nome que o `corerun.js` procura (L128). Enfileirar:
```
bash tools/runner/run.sh t04_regua "python tools/harness/jornada.py --runs 3 --seeds 3 --stall 150 --contracts tools/harness/contracts-mvp.json --save-years 50,100,200,300,400,600 --out t04_regua" 0 --desc "regua runs 1 a 3"
bash tools/runner/run.sh t04_g00 "python tools/harness/jornada.py --runs 1 --seeds 1 --start tools/brain/saves/start-g00 --stall 150 --contracts tools/harness/contracts-mvp.json --out t04_g00" 0 --desc "regua no save travado"
bash tools/runner/wait.sh t04_regua t04_g00 --max 170 --lines 20
```
2. Se uma run trava, a seguinte não existe naquela semente. Anotar; não insistir.
3. Escolher 12 saves do meio e copiar para `tools/brain/saves/` (com o `.ls`): 4 por run, com gatinhos bem espalhados, mais o `g00_y100`. Nome: `r{run}_s{semente}_y{ano}.txt`. Se a Run 3 não existir, usar 6 + 6.
4. Criar `tools/brain/saves/README.md`: uma linha por save (run, ano, gatinhos, perks, Paragon).
5. Preencher a tabela da seção 6 da `PROPOSTA_V4.md`.

## 5. Conferência
- O limite de 150 anos acusa alguma semente que depois chegaria à meta? Comparar com os 1061 anos da semente 1 da Run 2. Se sim, usar 200 e anotar em `02-jornada-contrato.md` e na proposta.
- **Resultado (com o plano da campanha `--plans docs/plans/camp`, `--stall 0`, job t04_plan):** Run 2 = 1061/786/787 anos (reproduz o passo 13); Run 3 = 517/465/474 anos; TT 3 nas duas; 0 mortes. O limite 150 corta as 3 sementes da Run 2 (745/534/541) antes de chegarem à meta; o 200 ainda corta 2 (795/584). Por isso o limite foi trocado por 0 na régua (`--stall 0`, decisão 2027-01-02). Sem o plano, a Run 2 não chega à meta em 1500 anos (135 gatinhos).

## 6. Critérios de aceite
- [x] Tabela com anos, TT, mortes e situação por run e semente (`PROPOSTA_V4.md` seção 6).
- [x] 12 saves + `g00_y100` em `tools/brain/saves/`, no git (não ignorados; ~0,75 MB no total).
- [x] Limite de travamento trocado por `--stall 0` na régua: 150 corta as 3 sementes da Run 2 e 200 corta 2 delas. Decisão técnica do agente principal (2027-01-02), em `PROPOSTA_V4.md` seção 6.

## 7. Armadilhas
- Corrida longa: enfileirar com `0` e esperar com `wait.sh`; não ficar em laço de consulta.
- O teste do save precisa do contrato da run 1, mesmo começando no ano 100.
- O `--start` foi feito para saves de início de run. Antes de enfileirar, conferir com `--years 2` que a partida começa no ano 100 com 55 gatinhos. Se não começar, usar `corerun.js --load` por um script Python curto, como o `stall.py`.
- `tools/model/corpus/` não vai para o git: por isso as cópias em `tools/brain/saves/` (~46 KB cada).

## 8. Se não couber
Versão mínima: Runs 1 e 2 e o `g00_y100`. A régua da Run 3 vira "não medida" e o 18 usa só os números fixos.

## 9. Entrega
Commit: `test: ruler numbers for runs 1-3 and mid-run saves`.
