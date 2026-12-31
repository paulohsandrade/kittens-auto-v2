# Ticket 27: Vencedor no userscript

| | |
|---|---|
| Situação | Curto. **Completar na REVISÃO 3** |
| Fase / tamanho | B / um chat |
| Depende de | 25 (ou 26) |
| Libera | 28 a 32 |
| Rota | sonnet + `quick` |

## 1. História
Como dono, quero que o script use sozinho o vencedor e o plano certo para cada partida.

## 2. Situação hoje
O script traz um plano só (`PLAN`, `kittens-auto.js:22`), feito para a partida 1. Na 2ª partida ele repete essa lista, que acaba as casas em 137 gatinhos.

## 3. O que construir
1. **Tabela de planos** no script: um por partida, com os bônus para os quais foi feito (paragon, perks, TT).
2. **Escolha no início:** o plano com bônus mais próximos dos atuais. Partida além da tabela: o último, com meta de `goalNow()`.
3. **Modo vencedor** como padrão; os outros saem do script (ficam no Git).
4. Plano escolhido e motivo no painel, em uma linha.
5. Conferir o tamanho do arquivo e o carregamento pelo `loader.user.js`.

## 4. Critérios de aceite
- [ ] A Jornada, sem `--plans`, repete os números da arena (diferença ≤ 3%).
- [ ] Partida 1 idêntica à de antes, se o plano dela não mudou (`same_game`).
- [ ] `gate` PASS; `NAMES` regenerado por `node tools/gen_names.js`.
- [ ] Teste no navegador (`plannerbrowser.py`): sem erro e sem travar a página.

## 5. Armadilhas
- O dono já usa o script no save dele: quem está no meio da partida 1 **não** troca de plano ao atualizar.
- Publicar na `main` atualiza o jogo dele. Auto-reset segue desligado por padrão.
