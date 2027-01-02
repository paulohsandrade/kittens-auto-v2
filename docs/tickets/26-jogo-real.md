# Ticket 26: Primeiro uso no jogo real

| | |
|---|---|
| Situação | Depois do MVP |
| Tamanho | 1 sessão: roteiro com o dono, sem mudar código |
| Depende de | 25 |
| Libera | aposentar o código antigo (ticket a escrever depois do aceite) |
| Rota | sonnet, com o dono no navegador |

## 1. História
Como dono, quero ligar o cérebro no meu save com calma, podendo voltar atrás a qualquer momento.

## 2. Situação hoje
O save do dono já passou de 130 gatinhos na Run 1. O cérebro só foi usado no simulador.

## 3. Regras
- Quem clica no jogo real é o **dono**. O agente só lê o que ele colar ou mostrar.
- Save exportado e guardado **antes** de ligar qualquer coisa.
- Reset, perks e queima desligados nesta sessão.

## 4. Roteiro, em ordem
1. Dono exporta o save (Options > Export) e guarda o texto em um arquivo fora do projeto.
2. Atualizar o script e conferir a versão no painel.
3. `Brain (new)` ligado **com** `Observe only`: ler a ação, o alvo e o motivo. O dono diz se faz sentido.
4. Desligar `Observe only` e acompanhar 10 minutos: compras no registro, catnip, empregos.
5. Deixar rodar o tempo que o dono quiser e anotar ano, gatinhos e mortes.
6. Ao chegar à hora do reset, o painel avisa; o dono decide se liga o botão `Reset`.

## 5. Como voltar atrás
Desligar `Brain (new)` volta ao script antigo na hora. Se algo estragou, importar o save do passo 1.

## 6. Critérios de aceite
- [ ] Save guardado antes.
- [ ] Ao menos 10 minutos ligado: 0 mortes, 0 erros no console.
- [ ] O dono aceita ou lista o que estranhou.

## 7. Armadilhas
- O jogo no navegador pode estar em versão mais nova que a do simulador: o painel avisa jogo alterado, e as ações sem volta ficam bloqueadas.

## 8. Se falhar
Desligar o botão, voltar ao save se preciso e registrar o momento (ano, gatinhos, texto do painel). O conserto é um ticket novo, escrito pelo `planner` com esse registro.

## 9. Entrega
Commit: `docs: first real game session with the brain`.
