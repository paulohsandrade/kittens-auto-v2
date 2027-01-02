# Ticket 25: Painel e versão para o jogo real

| | |
|---|---|
| Situação | Depois do MVP |
| Tamanho | 1 sessão: código, só `kittens-auto.js` (~100 linhas) |
| Depende de | 24 |
| Libera | 26 |
| Rota | sonnet + `quick` |

## 1. História
Como dono, quero ligar o cérebro pelo painel e ler em uma linha o que ele está fazendo e por quê.

## 2. Situação hoje
- `TOGGLES` L29-32 cria os botões; painel em L3955-3996. A chave do cérebro é só de teste (`settings.params.brain`).
- Interface em inglês (decisão de 2026-12-25).

## 3. Regras
- Botão novo `Brain (new)`, desligado por padrão. Liga `settings.params.brain`.
- Contrato: seletor com as runs de `campaign.js` e a run atual marcada pelo número de resets; o dono pode trocar.
- Linhas no painel: ação (`why`), alvo e gargalo, anos até a meta, TT previsto.
- `Observe only` com o cérebro ligado: mostra a decisão e não faz nada.
- Resets, perks e queima continuam nos botões próprios, desligados por padrão. Nada sem volta acontece sem o botão.

**Fora do escopo:** remover o código antigo (fica como volta segura até o dono aprovar); mudar decisões.

## 4. Implementação, em ordem
1. Botão e seletor. 2. Linhas de texto. 3. `observeOnly` no `brainCycle`. 4. `VERSION` e `@version`. 5. Anotar no HANDOVER o passo a passo do dono.

## 5. Testes
- `gate.py` e `same_game.py` (botão desligado).
- Com `observeOnly` e o cérebro ligado por 20 anos no corerun: nenhuma compra, emprego ou troca.
- Painel aberto no jogo de teste pelo harness de navegador do projeto (`ka.py`; o `quick` confere o subcomando): botão liga e desliga, textos aparecem, 0 erros no console.

## 6. Critérios de aceite
- [ ] Os três testes passam.
- [ ] Instalação nova começa com tudo desligado.
- [ ] Critério de revisão do README.

## 7. Armadilhas
- O loader baixa da `main`: o merge deste PR já chega ao navegador do dono. Por isso, desligado por padrão é obrigatório.

## 8. Se não couber
Versão mínima: botão, linha do `why` e `observeOnly`. Contrato automático pelo número de resets, sem seletor.

## 9. Entrega
Commit: `feat: brain switch and status in the panel`.
