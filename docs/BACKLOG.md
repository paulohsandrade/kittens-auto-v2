# BACKLOG

Plano: `docs/PROPOSTA_V4.md`. Um ticket por chat, na ordem; ticket grande demais: quebrar antes de começar.
Os tickets 01-34 da era da lista foram encerrados em 2027-01-02 e estão em `docs/archive/era-lista/` (só consulta).

## Critério de revisão (obrigatório nos tickets 3 a 7)
Nenhum destes tickets fecha sem os quatro itens:
1. **Teste de generalização:** `generic.py` PASS, rodado pelo `gate.py`. Ele barra nomes de prédios, pesquisas, raças, recursos e afins, e números de run ou gatinhos, no módulo de decisão (`PROPOSTA_V4.md`, seção 4). Exceções: tabelas de dados e sobrevivência básica.
2. **Revisão pelo `planner`:** lê o `git diff` do módulo de decisão e lista cada `if` novo (também `?:`, `switch`, filtros e tabelas consultadas), com uma linha dizendo por que é genérico. Um não genérico reprova. A lista entra na descrição do PR.
3. **0 mortes** em todas as corridas do ticket.
4. **Régua intacta:** com a chave do cérebro novo desligada, o script se comporta como o 3.18.4.

## MVP: Runs 1 -> 2 -> 3 e saves do meio do jogo

- [x] **1. Documentos.** Arquivar a era da lista; criar `PROPOSTA_V4.md` e este arquivo; atualizar `CLAUDE.md` e `DECISIONS.md`.

- [ ] **2. Régua, contrato e teste de generalização.**
  - `jornada.py` aceita outro script inteiro e um contrato por run (`minKittens`, `targetPerks`, `burnBeforeReset`, `ttTradeoff`) e acusa travamento.
  - Criar `tools/harness/generic.py` e ligá-lo ao `gate.py`. Os nomes proibidos saem do código do jogo.
  - Medir o 3.18.4 nas Runs 1-3 com 3 sementes e no save `g00_y100`. Guardar saves do meio das três runs.
  - **Pronto:** tabela da régua preenchida na seção 6 da proposta (ou "não termina", se travar); `generic.py` reprova um arquivo com violações plantadas e aprova um limpo.

- [ ] **3. Conta econômica, só leitura.** Cadeia de dependências, folga e nota em anos. Nada é comprado.
  - Criar `tools/brain/` (`brain.js`, `survival.js`, `data.js`, `campaign.js`).
  - **Pronto:** em todos os saves guardados há próxima ação, motivo e tempo finito; no `g00_y100` a saída do navio aparece sem regra especial; a produção prevista após uma compra fica a até 5% da real; 95% das decisões em até 50 ms no Node.

- [ ] **4. Compras e fabricação.** O cérebro assume compras e ofícios, atrás de uma chave desligada por padrão. Empregos, caça e trocas ainda são os antigos, guiados pelo que o cérebro diz faltar.
  - **Pronto:** Run 1 em até 416 anos (média de 3 sementes); `g00_y100` chega a 130 até o ano 564; nenhum travamento nos saves do meio.
  - **Ponto de parada:** se falhar após duas rodadas de correção, acrescentar busca curta entre as 3 a 5 melhores ações. Se ainda falhar, parar e levar os números ao dono.

- [ ] **5. Empregos, caça, trocas e ouro.** Saem as travas antigas (`PROPOSTA_V4.md`, seção 5).
  - **Pronto:** nenhuma trava antiga em uso com a chave ligada; empregos não oscilam; resultados do ticket 4 não pioram.

- [ ] **6. Worship/TT e momento dos perks.** Praise, Adore, Transcend e perks pela mesma nota em anos.
  - **Pronto:** Run 2 em até 787 anos (mediana de 3 sementes), com os 3 perks e TT 3 ou mais ao fim.

- [ ] **7. Prova final: Runs 1 -> 2 -> 3.**
  - 3 sementes encadeadas: nenhum travamento, todas as metas e perks; tempo total e TT não piores que a régua, se ela terminar.
  - Teste surpresa: um contrato nunca usado no desenvolvimento (por exemplo, 150 gatinhos com outros perks), sem mudar o código.
  - **Pronto:** tudo acima e o aceite do dono.

## Depois do MVP (detalhar só após o ticket 7)
- Aposentar o código da lista (planner, worker, `PLAN`, `docs/plans/`, `docs/prototipo-plano-rapido/`).
- Run 4: Chronomancy, Astromancy e a queima. Medir também guardar os 75 de Paragon.
- Runs 5 a 7+: Vitruvian e Renaissance (2 x ~445 ou 3 x ~320).
- Teste no jogo real, só com a Quest inteira fechada no motor Node.

## Open questions for the user
- Mínimo de gatinhos da Run 5. Hipótese: ela já é a primeira das 2 ou 3 runs do Renaissance.
