# Kittens Auto v2 — regras do projeto

Userscript de automação do Kittens Game, via Tampermonkey. Reescrita do zero. Dono não é programador: respostas em português simples e curtas; decisões técnicas são suas.

**Meta:** menor tempo até 130 gatinhos, com 0 mortes.

## Regras obrigatórias
- **Zero sondas que mutam o jogo.** O script e os testes nunca alteram o estado do jogo para medir ou simular (nada de comprar, mudar empregos ou mexer em recursos "para ver"). Só leitura; agir só na decisão real.
- **0 mortes.** Qualquer morte reprova a mudança.
- **1 job pesado por vez** (benchmark, corrida longa, tune).

## Mapa
- Leia primeiro: `docs/GAME_KNOWLEDGE.md` (mecânicas, achados, contrato com o simulador).
- Código: `kittens-auto.js` (esqueleto vazio). `loader.user.js`: ainda baixa o script **antigo** do GitHub; trocar antes de jogar com o v2.
- Fonte do jogo: `../nuclear-unicorn/kittensgame` (fora deste repositório; confirme mecânicas nele).
- `tools/core/`: simulador rápido em Node. `tools/harness/`: testes (`python tools/harness/ka.py <sub>`).
- **Não use como referência de arquitetura:** `tools/harness/probes/`, `refs/`, `variants/` e `tune.py` são do script antigo (nomes internos antigos; `probes/elec.js` altera configurações do script).

## Como rodar
- Python: o `python` do Bash não tem Playwright. Use `C:\Users\Paulo\AppData\Local\Microsoft\WindowsApps\PythonSoftwareFoundation.Python.3.13_qbz5n2kfra8p0\python.exe`.
- Teste rápido: `node tools/core/corerun.js --ticks 8000 --seed 1 --fast-core`.
- Corridas longas: comando em segundo plano.
- `tools/harness/saves/local/` é gerado e não vai para o git. O teste L5 precisa de `saves/local/long-s1/y*.txt`.
- `tools/harness/baselines.json` são os números do script antigo: referência a bater, atualize só à mão.

## Git
- Commit a cada mudança terminada. Autor: `paulohsandrade`.
