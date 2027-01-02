# Runner: uso completo

Uma janela no PC executa os testes em fila, **1 job por vez**, e mostra o progresso. Rode os comandos a partir da raiz do projeto.

- Ligar: o dono abre `tools\runner\start_runner.bat` e deixa a janela aberta. Só um runner aberto por vez (inclusive o do `kittens-auto` antigo).
- `setup.bat`: instala o Playwright e grava `python.txt` (fora do git). Só se o `python.txt` não existir ou parar de funcionar.
- Rodar: `bash tools/runner/run.sh NOME "python tools/harness/ka.py <sub> ..."` (só `python tools/harness/<script>.py` é aceito). Espera até 170 s; opcionais `[segundos] [linhas] --desc "o que testa" --base JOB_ANTERIOR`; segundos `0` = só enfileira.
- Esperar: `bash tools/runner/wait.sh NOME1 NOME2 --max 170 --lines 12`. `STILL RUNNING` = chamar de novo depois.
- Lote: `bash tools/runner/batch.sh "o que e por quê" NOME1 NOME2` antes de enfileirar.
- Resultados: `tools/runner/results/NOME.txt` (pronto quando existe `NOME.txt.done`). `RUNNER CLOSED` = pedir ao dono para abrir o `start_runner.bat`.
- Delegue `run.sh`/`wait.sh` ao subagente `quick`, que devolve só o resumo.
