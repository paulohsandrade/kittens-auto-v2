# Kittens Auto v2 — regras do projeto

Userscript de automação do Kittens Game, via Tampermonkey. Reescrita do zero. Dono não é programador: respostas em português simples e curtas; decisões técnicas são suas.

**Meta:** completar a Quest de Metaphysics (Runs 1 a 7+, `docs/PROPOSTA_V4.md`) no menor tempo somado, com 0 mortes e o mesmo cérebro em todas. Em cada run: chegar ao mínimo de gatinhos e maximizar o Worship, que vira TT no fim (até 10% de tempo a mais por TT). T(130) é só teste de regressão.

## Regras obrigatórias
- **Zero sondas que mutam o jogo.** O script e os testes nunca alteram o estado do jogo para medir ou simular (comprar, mudar empregos, mexer em recursos). Só leitura; agir só na decisão real. Exceção: saves de teste editados em cópias descartáveis, só para conferir paridade; nunca o save do dono.
- **0 mortes.** Qualquer morte reprova a mudança.
- **1 job pesado por vez** (benchmark, corrida longa, tune).

## Cérebro generalizável (dono, 2027-01-02)
- O módulo de decisão recebe só o estado atual + o contrato da run. Sem lista de compras e sem reservas rígidas.
- **Proibido nele:** nomes de prédios, pesquisas, raças, recursos ou outros itens, e números de run/gatinhos. Exceções: tabelas de dados (sem lógica nem prioridade) e sobrevivência básica (comida, energia).
- **Teste automático:** o `gate.py` barra isso via `tools/harness/generic.py` (criado no ticket 03). Sem PASS, o ticket não fecha.
- **Revisão pelo `planner`** em todo ticket que mexe no cérebro (exceção à regra global): audita o `git diff` do módulo e lista cada `if` novo, confirmando que é 100% genérico. Um não genérico reprova.
- Caso travado se resolve na conta geral, nunca com regra para um item.

## Economia de tokens (dono, 2026-12-29)
- Ler e buscar em arquivos: **sempre** pelo subagente `quick`. No chat principal só o trecho que vai editar (até 80 linhas). A trava `.claude/hooks/so_quick.py` bloqueia o resto; não contorne por nenhum meio, e só a mude se o dono pedir.
- Um ticket (`docs/tickets/NN-*.md`) por chat, sem subetapas nem desenho novo; regras em `docs/tickets/README.md`.

## Mapa
- Leia primeiro: `docs/GAME_KNOWLEDGE.md` (mecânicas, achados, contrato com o simulador).
- Plano atual: `docs/PROPOSTA_V4.md`. Era da lista (`g2.plan`, Proposta V3, tickets 01-34): `docs/archive/era-lista/`, só consulta, nunca premissa.
- O script 3.18.4 segue a lista e é a régua: não consertar. `docs/plans/` fica (as ferramentas leem).
- Código: `kittens-auto.js` (o userscript). `loader.user.js`: baixa o v2 da `main` (`kittens-auto-v2`).
- Fonte do jogo: `../nuclear-unicorn/kittensgame` (confirme mecânicas nela).
- `tools/core/`: simulador rápido em Node. `tools/harness/`: testes (`python tools/harness/ka.py <sub>`).
- `tune.py`, `cmaes.py` e os pares L6 de `ka.py` esperam opções de scripts antigos: não usar no cérebro novo.

## Como rodar
- Python: o `python` do Bash não tem Playwright. Use `C:\Users\Paulo\AppData\Local\Microsoft\WindowsApps\PythonSoftwareFoundation.Python.3.13_qbz5n2kfra8p0\python.exe`.
- Teste rápido (só 1 seed): `node tools/core/corerun.js --ticks 8000 --seed 1 --fast-core`.
- **Todos os demais testes** (`gate.py`, `coretest`, `bench`, `long` e baterias de várias seeds): **sempre** pelo runner, delegado ao `quick`, nunca direto no Bash do chat.
- `tools/harness/saves/local/` é gerado e não vai para o git. O teste L5 precisa de `saves/local/long-s1/y*.txt`.
- `tools/harness/baselines.json`: números do script antigo; atualize só à mão.
- Medições: sempre com `--stop-when <marco>` (`navigation`, `titanium`, `ironwood`, `concrete`, `k130`) quando houver critério; `--years` é só o teto.

## Runner (`tools/runner/`)
Fila de testes numa janela do PC, **1 job por vez**, a partir da raiz. Uso completo (ligar, instalar, lotes): `tools/runner/README.md`.
- Rodar: `bash tools/runner/run.sh NOME "python tools/harness/<script>.py ..."`. Espera até 170 s.
- Esperar: `bash tools/runner/wait.sh NOME1 NOME2 --max 170 --lines 12`. `STILL RUNNING` = chamar de novo depois.
- `RUNNER CLOSED` = pedir ao dono para abrir o `tools\runner\start_runner.bat`.
- Delegue ao `quick` (devolve só o resumo).

## Git
- Commit a cada mudança terminada. Autor: `paulohsandrade`.
- PR: fazer o merge na `main` sempre (decisão do dono, 2026-12-23), a não ser que ele diga o contrário. No `/finish`, depois de abrir o PR, conferir as checagens e fazer o merge; checagem falhando ou conflito: parar e avisar. A branch `dev` continua.

<!-- claude-kit:start -->
## Docs workflow (claude-kit)
- Current state: `docs/HANDOVER.md` (/next reads only its "Next step", written by /finish). Backlog: `docs/BACKLOG.md`.
- Never read whole: docs/CHANGELOG.md, docs/DECISIONS.md, kittens-auto.js and tools/harness/*.py (grep first). Use grep or the summary at the top.
- Verification before /finish: the quick test in "Como rodar"; `python tools/harness/gate.py` must pass before releasing a script for real play. Tickets do cérebro: também `generic.py` PASS e a revisão do `planner`.
- Security review: none.
- Finish checklist (what /finish updates): DECISIONS (new user decisions, dated), CHANGELOG (finished items, benchmark numbers), BACKLOG, HANDOVER 'Now'.

# Compact instructions
Keep: job commands and result paths, the latest benchmark numbers, branch, user decisions not yet in DECISIONS. Plus the generic list in ~/.claude/CLAUDE.md.
<!-- claude-kit:end -->
