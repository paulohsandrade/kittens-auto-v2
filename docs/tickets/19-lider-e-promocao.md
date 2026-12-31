# Ticket 19: Líder e promoção no modelo

| | |
|---|---|
| Situação | Depois do 18 |
| Fase / tamanho | A / um chat |
| Depende de | nada direto; aproveita o 16 (ouro) |
| Libera | 20 |
| Rota | sonnet + `quick` |

Linhas conferidas no commit `37267ad`. `S:` = `kittens-auto.js`; `M:` = `tools/model/model.js`; `J:` = `../nuclear-unicorn/kittensgame`.

## 1. História
Como dono, quero que a previsão do modelo inclua o líder e as promoções que o script já faz. Hoje ela não vê esse bônus nem o ouro que ele gasta.

## 2. Situação hoje
- **Script faz:** escolhe líder depois de Civil Service, compra Register e promove o líder com `vil.sim.promote(vil.leader)` quando nada na janela precisa de ouro (`lead()`, S:3205-3218). Desde a 3.10.
- **Modelo lê, mas não faz:** num save com líder, lê a característica e o nível (`lider`, `rank`, M:1462) e aplica desconto de preços (M:466-468) e produção (M:977-986). Em jogo que começa do zero nunca há líder, e o nível nunca sobe.
- **Medidas do script** (24 sementes, até 130): líder `engineer` +5,6 anos.
- **Jogo:** `promote` (J:village.js:3680) gasta experiência e ouro (`expToPromote`, `goldToPromote`).

**Aviso:** o modelo já é otimista na partida 2 (636 anos contra 775,6 no motor real). O bônus do líder o deixa mais rápido; o ouro gasto em promoções, mais lento. A diferença pode **aumentar** aqui. O passo vale pela fidelidade; quem fecha a conta é o 20.

## 3. Regras
1. O modelo imita **o que o script faz**, não o ideal.
2. Nada muda nas fotos nem na paridade do ano 0.
3. Atrás de `relGame` (regras completas). Com `relGame: false`, igual a hoje.

**Fora do escopo:** mudar a escolha do líder no script; características dos demais gatinhos.

## 4. Implementação, em ordem
1. **Ler as regras** (pelo `quick`): `lead()` inteira no script; `promote`, `expToPromote`, `goldToPromote` e onde a experiência do líder cresce, em J:village.js. Anotar as fórmulas em `docs/GAME_KNOWLEDGE.md` (3 a 5 linhas).
2. **Extrair dados reais:** com `corerun --trace` (cenário `trace.js`) ou um cenário novo `leader.js` que só lê, gravar a cada 10 anos: característica, nível, experiência, ouro gasto. 3 sementes, até 130. É o gabarito.
3. **Modelo, líder:** quando `t:civil` for comprado e não houver líder, `s.lider` = a característica que o script escolhe. O script só escolhe entre os gatinhos que existem: usar a característica preferida e registrar a simplificação.
4. **Modelo, nível:** experiência cresce por tick segundo a regra do jogo; promover quando houver experiência e ouro **e** nenhuma entrada da janela pedir ouro (mesma condição do script). Descontar o ouro.
5. **Recalcular** as taxas quando o nível mudar (o modelo guarda taxas; ver como a compra de um prédio invalida `derive`).
6. **`node tools/embed_model.js`**; versão de correção.
7. **Medir** o efeito na partida 1 e na 2, no modelo.

## 5. Testes
Criar `tools/model/leadertest.js` + `.py`:

| Caso | Esperado |
|---|---|
| `none` | sem Civil Service: nenhum líder |
| `made` | depois de Civil Service: líder com a característica do script |
| `rank` | nível no ano 100 e em 130 gatinhos: a no máximo 1 nível do gabarito |
| `gold` | ouro gasto em promoções: até 15% do gabarito |
| `wait` | janela com item em ouro: nenhuma promoção |
| `old` | `relGame: false`: resultado igual ao de antes |

```
bash tools/runner/run.sh t19_lead "python tools/harness/leadertest.py" --desc "lider no modelo"
bash tools/runner/run.sh t19_photo "python tools/harness/phototest.py" 0 --desc "fotos"
bash tools/runner/run.sh t19_parity "python tools/harness/modelparity.py" 0 --desc "paridade"
bash tools/runner/run.sh t19_pred "python tools/harness/modelpredict.py" 0 --desc "previsao"
bash tools/runner/run.sh t19_speed "python tools/harness/modelspeed.py" 0 --desc "velocidade"
bash tools/runner/wait.sh t19_lead t19_photo t19_parity t19_pred t19_speed --max 170 --lines 12
```

## 6. Critérios de aceite
- [ ] Os seis casos passam.
- [ ] `phototest`: 0 falhas, 0 fora (limite 0,1%); `modelparity` 0,0000%.
- [ ] `modelpredict` não piora (metas: mediana ≤ 3%, p90 ≤ 6%).
- [ ] Velocidade não cai mais de 5%.
- [ ] Diferença modelo x real nas partidas 1 e 2 anotada, antes e depois.

## 7. Armadilhas
- O líder `engineer` age no craft; outras características agem em preço. Não contar o bônus duas vezes quando o save já tem líder.
- Diferença maior contra o real quer dizer que outro erro estava escondido. Anotar e levar ao 20; não ajustar um número para esconder.
- Começar sem líder em cada partida: no reset os gatinhos são novos (não verificado o caso de gatinhos guardados em câmaras, que a quest não usa).

## 8. Se falhar
- Paridade quebrada: o líder está sendo criado em save sem Civil Service, ou `relGame` não protege algum ponto.
- Nível longe do gabarito: conferir a unidade da experiência (por tick x por dia).

## 9. Não verificado
- Fórmulas exatas de `expToPromote` e `goldToPromote`: lidas só pelo nome. Passo 1 resolve.

## 10. Entrega
Commit: `feat: model makes and promotes the leader`. Matriz: "Líder e promoção" no modelo = SIM.
