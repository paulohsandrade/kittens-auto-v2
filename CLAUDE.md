# Kittens Auto v2 — regras do projeto

Userscript de automação do Kittens Game, via Tampermonkey. Reescrita do zero. Dono não é programador: respostas em português simples e curtas; decisões técnicas são suas.

**Meta:** menor tempo total, somando as partidas, até as Metaphysics iniciais, com 0 mortes (`docs/PLAN.md`). TT ≥ resets está suspenso (2026-12-31). Nova regra: otimizar a chegada a X gatinhos e, ao mesmo tempo, maximizar o worship da partida para converter em TT no fim (ideal ~1 TT por partida, não fixo; aceita até 10% de tempo a mais por partida para 1 TT). T(130) é marco e teste de regressão.

## Regras obrigatórias
- **Zero sondas que mutam o jogo.** O script e os testes nunca alteram o estado do jogo para medir ou simular (nada de comprar, mudar empregos ou mexer em recursos "para ver"). Só leitura; agir só na decisão real. Exceção (dono, 2026-12-29): saves de teste editados em cópias descartáveis, só para conferir paridade; nunca o save do dono.
- **0 mortes.** Qualquer morte reprova a mudança.
- **1 job pesado por vez** (benchmark, corrida longa, tune).

## Economia de tokens (dono, 2026-12-29)
- Ler e buscar em arquivos: **sempre** pelo subagente `quick`. No chat principal só o trecho que vai editar (até 80 linhas). A trava `.claude/hooks/so_quick.py` bloqueia o resto; não contorne (nem com outro comando ou outro tipo de agente), e só a mude se o dono pedir.
- Um passo do `docs/BACKLOG.md` por chat; passo grande demais: quebrar antes de começar.

## Mapa
- Leia primeiro: `docs/GAME_KNOWLEDGE.md` (mecânicas, achados, contrato com o simulador).
- Plano atual e como o script funciona hoje: `docs/PLAN.md`. Planos antigos (só consulta): `docs/archive/`.
- Código: `kittens-auto.js` (o userscript). `loader.user.js`: baixa o v2 da `main` (`kittens-auto-v2`).
- Fonte do jogo: `../nuclear-unicorn/kittensgame` (fora deste repositório; confirme mecânicas nele).
- `tools/core/`: simulador rápido em Node. `tools/harness/`: testes (`python tools/harness/ka.py <sub>`).
- `tools/harness/tune.py`: o espaço de busca é o da v2, que o script atual não tem; revisar `SPACE` antes de usar. `cmaes.py` e os pares L6 em `ka.py` ainda esperam opções do script antigo.

## Como rodar
- Python: o `python` do Bash não tem Playwright. Use `C:\Users\Paulo\AppData\Local\Microsoft\WindowsApps\PythonSoftwareFoundation.Python.3.13_qbz5n2kfra8p0\python.exe`.
- Teste rápido (só 1 seed): `node tools/core/corerun.js --ticks 8000 --seed 1 --fast-core`.
- **Todos os demais testes** (`gate.py`, `coretest`, `bench`, `long`, `tune` e qualquer bateria de múltiplas seeds): **sempre** pelo runner abaixo (`tools/runner/run.sh`, delegado ao subagente `quick`), nunca direto no Bash do chat.
- `tools/harness/saves/local/` é gerado e não vai para o git. O teste L5 precisa de `saves/local/long-s1/y*.txt`.
- `tools/harness/baselines.json` são os números do script antigo: referência a bater, atualize só à mão.
- Medições: sempre com `--stop-when <marco>` (`navigation`, `titanium`, `ironwood`, `concrete`, `k130`) quando houver critério; `--years` é só o teto.

## Runner (`tools/runner/`)
Uma janela no PC executa os testes em fila, **1 job por vez**, e mostra o progresso. Rode os comandos a partir da raiz do projeto.
- Ligar: o dono abre `tools\runner\start_runner.bat` e deixa a janela aberta. Só um runner aberto por vez (inclusive o do `kittens-auto` antigo).
- `setup.bat`: instala o Playwright e grava `python.txt` (fora do git). Só se o `python.txt` não existir ou parar de funcionar.
- Rodar: `bash tools/runner/run.sh NOME "python tools/harness/ka.py <sub> ..."` (só `python tools/harness/<script>.py` é aceito). Espera até 170 s; opcionais `[segundos] [linhas] --desc "o que testa" --base JOB_ANTERIOR`; segundos `0` = só enfileira.
- Esperar: `bash tools/runner/wait.sh NOME1 NOME2 --max 170 --lines 12`. `STILL RUNNING` = chamar de novo depois.
- Lote: `bash tools/runner/batch.sh "o que e por quê" NOME1 NOME2` antes de enfileirar.
- Resultados: `tools/runner/results/NOME.txt` (pronto quando existe `NOME.txt.done`). `RUNNER CLOSED` = pedir ao dono para abrir o `start_runner.bat`.
- Delegue `run.sh`/`wait.sh` ao subagente `quick`, que devolve só o resumo.

## Git
- Commit a cada mudança terminada. Autor: `paulohsandrade`.
- PR: fazer o merge na `main` sempre (decisão do dono, 2026-12-23), a não ser que ele diga o contrário. No `/finish`, depois de abrir o PR, conferir as checagens e fazer o merge; checagem falhando ou conflito: parar e avisar. A branch `dev` continua.

<!-- claude-kit:start -->
## Docs workflow (claude-kit)
- Current state: `docs/HANDOVER.md`. Next step: top section "Next step" of `docs/HANDOVER.md` (written by /finish; /next reads only it). Backlog: `docs/BACKLOG.md`.
- Never read whole: docs/CHANGELOG.md, docs/DECISIONS.md, kittens-auto.js and tools/harness/*.py (grep first). Use grep or the summary at the top.
- Verification before /finish: the quick test in "Como rodar"; `python tools/harness/gate.py` must pass before releasing a script for real play.
- Security review: none.
- Finish checklist (what /finish updates): DECISIONS (new user decisions, dated), CHANGELOG (finished items, benchmark numbers), BACKLOG, HANDOVER 'Now'.
- Extra rules: none yet.

# Compact instructions
Keep: job commands and result paths, the latest benchmark numbers, branch, user decisions not yet in DECISIONS. Plus the generic list in ~/.claude/CLAUDE.md.
<!-- claude-kit:end -->
