# DECISIONS (binding user decisions, newest first; never edit old entries, add a new one that replaces them)
## Summary (max 12 lines: the decisions in force right now)
- Arquitetura: cérebro generalizável, sem lista nem reservas rígidas (`docs/PROPOSTA_V4.md`).
- Generalização: nada de nomes de itens ou números de run/gatinhos no módulo de decisão; teste automático + revisão do `planner`.
- Objetivo: a Quest de Metaphysics (Runs 1 a 7+), com 0 mortes, no menor tempo somado.
- Worship/TT é prioridade: até 10% de tempo a mais por TT.
- Auto-reset desligado por padrão no jogo real, ligado nas simulações. Jogo real só após a Quest fechar no Node.
- Zero sondas; saves editados só em cópias descartáveis, nunca o do dono.
- PR: merge sempre na `main`.
- Cada ticket tem seu .md em `docs/tickets/` e cabe em uma única sessão; nada de subetapas.

## Log
- 2027-01-02 - Dono: redesenhar o cálculo do ticket 08 (`reach`) em chat novo.
- 2027-01-02 - Dono: nada é adiado sem ticket dono escrito nele; senão é cancelamento e precisa da permissão do dono.
- 2027-01-02 - Dono: sacrificar unicórnios por lágrimas fica fora da primeira versão (MVP). Rever ao reler os tickets 21 a 26.
- 2027-01-02 - Dono aceita exceção: tickets 06 e 07 no mesmo chat (`/next auto`), com um PR; demais, um ticket por chat.
- 2027-01-02 - Dono: todo ticket do backlog tem um .md próprio em `docs/tickets/`, no modelo dos antigos, e cabe em uma única sessão. Precisar quebrar um ticket na hora é falha de planejamento. Com a nova divisão (01 a 26), a revisão do `planner` vale para todo ticket que mexe no cérebro; substitui "de 3 a 7".
- 2027-01-02 - Dono: a Run 5 (Vitruvian) é a primeira das 2 ou 3 runs de 320 a 445 que juntam os 750 do Renaissance. Substitui "Runs 6+" na decisão da Quest.
- 2027-01-02 - Dono: o `gate.py` (ou teste próprio) barra nomes de prédios, pesquisas e raças e números de run/gatinhos no módulo de decisão, fora das tabelas de dados e da sobrevivência básica. Todo ticket de 3 a 7 passa por revisão do `planner`, que audita o `git diff` e lista cada `if` novo.
- 2027-01-02 - Dono: pivô de arquitetura. Encerrados os passos 14 a 20 e a era `g2.plan`; o conserto do ticket 14 não será aplicado. Régua = script 3.18.4 sem o conserto. Substitui a ordem A -> B -> C (2026-12-31), o `g2.plan` como plano oficial (2027-01-01) e "uma ordem de compra por partida" (2026-12-30).
- 2027-01-02 - Dono: Quest. Run 1: 130. Run 2: 170, com Diplomacy, Enlightenment e Golden Ratio. Run 3: 220, com Divine Proportion. Run 4: 320, com Chronomancy e Astromancy, e queimar o Paragon restante antes do reset. Run 5: Vitruvian. Runs 6+: Renaissance, medindo 2 x ~445 contra 3 x ~320.
- 2027-01-02 - Dono: o momento de comprar cada perk é calculado pelo cérebro. Substitui os pontos fixos de 2026-12-31 (Golden Ratio ~155-160, Divine Proportion ~200, Vitruvian no fim da Run 5).
- 2027-01-02 - Dono: o MVP cobre as Runs 1 -> 2 -> 3 encadeadas e saves do meio do jogo.

## Ainda valem (trazidas do arquivo, com a data original)
- 2027-01-01 - Testes nunca usam o presente de dezembro (data do PC).
- 2026-12-31 - Aceita até 10% a mais de tempo por partida para 1 TT; cerca de 1 TT por partida é ideal, não fixo. "TT >= resets" suspenso.
- 2026-12-31 - Anachronomancy por último.
- 2026-12-30 - O script pode gastar cultura, catpower e ouro sozinho em trocas e embaixadas; a chave começa desligada.
- 2026-12-30 - O script converte prédios para o 2º estágio sozinho, com travas de comida e armazenamento.
- 2026-12-29 - Saves de teste editados só em cópias descartáveis, para conferir paridade; nunca o save do dono.
- 2026-12-29 - Ler e buscar em arquivos pelo subagente `quick`; quebrar tarefas grandes em passos menores.
- 2026-12-29 - Lua atrás do botão `Moon`, desligado. Promoção do líder ligada.
- 2026-12-25 - Chave própria para cada ação sem volta; só Auto-Praise começa ligada. Interface em inglês.
- 2026-12-25 - O script não troca de ciclo nem de meta sozinho; reset abaixo de 130 é só sugerido. Auto-Start Challenge desligado.
- 2026-12-25 - O loader baixa o v2 da `main`. Save real começa em "Observe only".
- 2026-12-24 - Porte para C++/Rust/WASM descartado.
- 2026-12-24 - Regras do gate (load, deaths, stall) nunca relaxam; `baselines.json` só muda pelo dono.
- 2026-12-23 - PR: merge sempre na `main`.
- 2026-12-23 - Medições com `--stop-when`; `--years` é só o teto. Só o teste rápido de 1 seed roda no chat; o resto, pelo runner.
- 2026-12-23 - Script até 0,15 ms médio por ciclo. Descontar o bônus de compendiums no teto de science.
- 2026-12-23 - `GAME_KNOWLEDGE.md` é referência e não é encurtado.

Histórico completo até 2027-01-01: `docs/archive/era-lista/DECISIONS.md`. Se algo de lá não está aqui, não vale como regra; na dúvida, perguntar ao dono.
