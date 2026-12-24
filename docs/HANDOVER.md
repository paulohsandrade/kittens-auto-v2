# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-23 (3d parada na noite)

## Next step (read ONLY this section when /next runs)
Goal: **decidir com o dono a Fase 3d** (parada em 2026-12-24).
Pergunta: trazer `wip/fase-3d` para a `dev`, mantendo o `fresh` do `gate.py` como falha conhecida? (Recomendado: sim; na 3d há 103 gatinhos contra ~75 da 3c-4.)
Depois: destravar o platô de 103. Provável, não medido: Concrete Huts pede 125k de science e o teto para em ~116k; `factoryStep` espera `!concreteOn`, então nunca há Factory/Fascism. Confirmar em um save do ano 900.
Do NOT: mudar baselines; fazer merge na `main` com o gate falhando; comprar Liberty, Autocracy, Republic, Liberalism ou Communism.

## 3d: o que aconteceu
- Parte guardada em `wip/fase-3d` (8c237aa; tentativas 4c4b18b e c2f46bc). Não aprovada; a `dev` segue na 3c-4.
- 24 seeds, 900 anos (8c237aa): 0 mortes, 0 erros, **T(130) não atingido em 0/24** (platô 103-104). Electricity 367, industrialization 428, mechanization 657; Concrete Huts 0/24; sem Fascism.
- Frota para 10 mansões: medida e descartada (piorou).
- `gate.py`: `fresh` 24,75 -> 26,25 -> 28,0 (precisa >= 31) FAIL; `late` 61,0 ok.

## Now
- `kittens-auto.js` 0.16.0 (Fase 3c-4): 20 seeds até o ano 500, 75 gatinhos, 0 mortes, 0 erros. Não testada no jogo real.
- Concrete Huts não foi alcançada do zero (cadeia provada só a partir de save).
- Pior ciclo ~0,87 ms (meta de média 0,15 já estourada).
- Runner em `tools/runner/` (uso no CLAUDE.md). `dev` tem commits não enviados ao GitHub.

## Gotchas
- Política pede confirmação; no núcleo Node ela falha em silêncio (GAME_KNOWLEDGE, "Pegadinhas da API").
- `loader.user.js` ainda baixa o script antigo.
- Até 31/12 o jogo dá +10 de felicidade (Eldermass): não compare com medições de outras datas.

## Open questions
- A pergunta do "Next step".
