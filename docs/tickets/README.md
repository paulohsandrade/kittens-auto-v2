# Tickets: regras comuns

Valem para todos os tickets desta pasta. Ordem e situação: `docs/BACKLOG.md`. Formatos de código: `docs/tickets/CONTRATOS.md`.
Os tickets 01-34 antigos estão em `docs/archive/era-lista/tickets/` e não valem. Comentários antigos no código que citam `docs/tickets/NN` falam deles.

## Uma sessão por ticket
Cada ticket foi dimensionado para abrir e fechar em um chat. Limites de projeto:
- até 3 arquivos de código e ~250 linhas novas;
- **ou** código, **ou** medição longa; ticket de código só roda testes curtos;
- até 2 rodadas de correção; depois disso vale a seção "Se falhar" do ticket;
- arquivo do ticket com até 80 linhas, para ser lido de uma vez.

**Nunca abrir "parte 2", "5b" ou subetapas.** Se não couber, entregar a **versão mínima** escrita no ticket. Se nem ela couber, parar, não improvisar e avisar o dono: foi erro de planejamento, e o `planner` corrige os tickets seguintes antes de continuar.

Medição que não atinge o número **não** é ticket aberto: o ticket fecha com a tabela, e o resultado manda para o ticket condicional já escrito.

## O executor não decide desenho
- Nada é adiado sem dono: o que ficar de fora (inclusive pela versão mínima) entra nos passos e no aceite de um ticket existente, no mesmo commit. Sem ticket que sirva, perguntar ao dono; "Ideias" não conta como dono.
- Seguir os nomes de arquivo, função e campo de `CONTRATOS.md`. Mudar um formato só se ele for impossível; então corrigir `CONTRATOS.md` no mesmo commit e dizer ao dono.
- Não acrescentar função, opção, peso ou exceção que o ticket não peça. Ideia nova: uma linha em "Ideias" no BACKLOG.
- Caso travado se resolve na conta geral, nunca com regra para um item.
- Número de linha pode ter mudado: o `quick` confere com grep antes de editar.
- Fato do jogo que não está no ticket: conferir no código do jogo (`../nuclear-unicorn/kittensgame`), não supor.

## Critério de revisão (todo ticket que mexe em `tools/brain/` ou no trecho do cérebro no script)
Não fecha sem os quatro:
1. **Generalização:** `generic.py` PASS.
2. **Revisão do `planner`:** lê o `git diff` e lista cada `if` novo (também `?:`, `switch`, filtros e tabelas consultadas), com uma linha dizendo por que é genérico. Um não genérico reprova. A lista vai na descrição do PR.
3. **0 mortes** em todas as corridas.
4. **Régua intacta:** chave do cérebro desligada = mesmo jogo do 3.18.4 (`same_game.py` OK contra o commit `d9153bb`, o do 3.18.4). Só quando `kittens-auto.js` mudar.

Comandos, pelo `quick`:
```
bash tools/runner/run.sh tNN_gen "python tools/harness/generic.py" 0 --desc "generalizacao"
bash tools/runner/run.sh tNN_same "python tools/harness/same_game.py --ref d9153bb --seeds 3" 0 --desc "regua intacta"
bash tools/runner/wait.sh tNN_gen tNN_same --max 170 --lines 6
```

## Rotina de cada sessão
1. Ler o ticket inteiro, `CONTRATOS.md` se ele pedir, e mais nada além do que o ticket cita.
2. `quick` confere as linhas citadas e devolve os trechos literais que serão editados.
3. Implementar na ordem. Testar. Revisão.
4. Marcar os critérios no ticket e `[x]` no BACKLOG, com os números. Commit na `dev`.
5. Lembrar o dono de `/finish` e `/clear`.

## Símbolos no BACKLOG
`[ ]` a fazer; `[x]` feito; `[-]` condicional que não foi preciso.
