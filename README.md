# Old Racer

Simulação de corrida inspirada no clássico *Enduro* (Atari 2600), com uma
estrada pseudo-3D e visual de veículo mais moderno.

## Rodando o projeto

```bash
npm install
npm run dev
```

## Fluxo de telas

1. **Tela inicial** — escolha de idioma (pt-BR/EN/ES) e dificuldade
   (Fácil/Médio/Difícil, que muda aceleração, penalidade de sair da pista e
   intensidade das curvas).
2. **Seleção de corredor e carro** — 5 corredores (cada um com 2 vantagens e
   2 desvantagens que interferem na pilotagem) e 3 carros (cada um com 1
   vantagem e 1 desvantagem). O carro escolhido também define a cor do
   veículo em jogo.
3. **Corrida**.

Em todas as telas de seleção: `↑`/`↓` troca o campo em foco, `←`/`→` muda o
valor, `Enter` avança. `Esc` volta um passo (corrida → seleção → tela
inicial), sempre preservando as escolhas já feitas.

A tela inicial, a de seleção de corredor/carro e a de Fim de Jogo
compartilham a mesma arte de fundo (`public/old-racer-art.png`, um mural de
volantes e rodas vintage com "OLD RACER" pintado na parede), escurecida
para manter o texto legível. O favicon da página (`public/favicon.png`) é
um volante de madeira ilustrado.

## Controles (durante a corrida)

| Tecla       | Ação          |
| ----------- | ------------- |
| `↑`         | Acelerar      |
| `↓`         | Frear         |
| `←` / `→`   | Virar o carro |
| `Esc`       | Voltar à tela de seleção de corredor/carro |

Sair da pista (para a grama que margeia a estrada) reduz a velocidade
máxima, como no jogo original.

## Superfícies da pista

A cada 60 segundos ou 1000 m percorridos (o que vier primeiro), a pista
muda para um tipo de superfície diferente, escolhido aleatoriamente entre:
asfalto, cimento, terra, grama, areia, barro e gelo. Cada uma tem cor
própria e efeitos diferentes sobre aceleração, freio, direção, deslize nas
curvas e velocidade máxima — cimento é a mais previsível; areia pesa mais
na aceleração e na velocidade máxima; barro e gelo são as mais
escorregadias nas curvas (barro ainda penaliza freio e direção mais que
qualquer outra). O nome da superfície atual aparece no topo da tela e
pisca por alguns segundos logo após a troca.

## Obstáculos

Cada terreno tem seu próprio obstáculo para desviar: asfalto→buracos,
cimento→pneus, terra→pedras, grama→moitas, areia→castelo de areia,
barro→lenha, gelo→iglus. Eles surgem à frente conforme a distância
percorrida e crescem em perspectiva à medida que se aproximam. Bater em um
reduz a velocidade bruscamente e dá um flash laranja na tela; a
dificuldade escolhida controla tanto a frequência dos obstáculos (fácil =
mais espaçados) quanto a severidade da batida (fácil = perde menos
velocidade).

Obstáculos e itens coletáveis continuam visíveis (com um fade) por um
instante depois de alcançados, em vez de sumir da tela um frame antes de
"tocar" o carro — sem isso, colisões e coletas pareciam não contar, porque
o objeto já tinha desaparecido antes do jogador perceber o contato.

A colisão/coleta em si só é avaliada no frame exato em que o carro cruza a
posição do objeto, usando a posição lateral daquele instante — não numa
janela de vários frames. Isso evita "acertos fantasma": sem essa regra, dava
pra desviar de um obstáculo e, alguns frames depois (com o desenho já
sumindo), esterçar de volta pra antiga faixa dele e ainda tomar dano; o
mesmo valia (ao contrário) para itens, que podiam parecer "não sumir" por
não terem sido de fato coletados.

## Combustível, dano e itens coletáveis

O carro tem um tanque de combustível e uma barra de dano (0-100%, mostrados
no HUD). O combustível esvazia com a distância percorrida — sem
combustível, a corrida acaba. Cada colisão com um obstáculo (qualquer tipo)
soma um dano fixo de 15% à barra — se ela encher, o carro se estraca e a
corrida também acaba. Esse dano fixo e a taxa de consumo de combustível
ainda mudam com a dificuldade escolhida (fácil bate mais leve, difícil mais
forte), mas o obstáculo em si não tem raridade/porcentagem variável.

Pela pista aparecem itens coletáveis para repor as duas barras: um galão
de gasolina (recupera combustível) e uma chave de roda (repara o dano),
esses sim em 3 raridades, diferenciadas visualmente: **10%** tem o desenho
normal, **25%** ganha um brilho ao redor, e **50%** (a mais rara) é toda
dourada. No instante em que um item é coletado, o desenho dele some e um
anel expansivo com "+X%" aparece por um instante no lugar, deixando claro
o que foi ganho.

Quando a corrida acaba, aparece uma tela de Fim de Jogo com a distância
alcançada, `Enter` para tentar de novo (volta à seleção de corredor/carro)
e `Esc` para voltar ao menu inicial. A imagem muda conforme o motivo: sem
combustível mostra o carro parado normalmente no acostamento com uma placa
de posto a 100 km; carro destruído (dano) mostra o carro quebrado — pneus
murchos, para-brisa rachado, fumaça subindo do motor.

## Testes

```bash
npm run test        # roda uma vez
npm run test:watch  # modo watch
```

Os testes cobrem o comportamento mínimo das ações do jogo: acelerar, frear,
virar, penalidade de sair da pista, escala dos parâmetros por dificuldade,
por traits de corredor/carro e por superfície da pista, integridade dos
dados de corredores/carros/superfícies/obstáculos (contagem exata de
vantagens/desvantagens, labels traduzidos, mapeamento 1:1 terreno→
obstáculo), geração de curvas da pista, o gatilho de troca de superfície
(tempo OU distância, o que vier primeiro), o spawn/colisão/poda de
obstáculos e itens coletáveis (incluindo bugs reais pegos jogando: sem
lookahead, obstáculos/itens nunca ficavam visíveis a tempo de serem
desviados/coletados; e sem a checagem de cruzamento exato no frame, dava
pra "acertar fantasmas" esterçando de volta pra uma faixa já passada),
consumo de combustível, dano/reparo e a condição de fim de jogo, o posicionamento em
perspectiva na tela, navegação das telas de menu e seleção (trocar campo,
mudar valor, confirmar) e leitura de teclado — inclusive teclas de toque
único (Enter/Escape) via detecção de borda. Isso é para que mudanças
futuras não quebrem esse contrato sem que os testes acusem.

## Estrutura

- `src/game/input.ts` — leitura das teclas; `accelerate`/`brake`/`left`/`right` são contínuas (mantidas enquanto a tecla estiver pressionada) e `consumePressed` é de borda única (dispara uma vez por toque), usado pela navegação das telas.
- `src/game/physics.ts` — física pura do carro (velocidade e direção), parametrizada por um `PhysicsTuning`; sem depender de canvas ou DOM, é o que os testes exercitam diretamente.
- `src/game/difficulty.ts` — presets de dificuldade que escalam o `PhysicsTuning` base.
- `src/game/traits.ts` — aplica as vantagens/desvantagens de corredor e carro sobre o `PhysicsTuning`.
- `src/game/racers.ts` / `src/game/cars.ts` — dados dos 5 corredores e 3 carros (nomes, traits, cores).
- `src/game/surfaces.ts` — os 7 tipos de superfície de pista (modificadores de física, cores) e o gatilho puro de troca (`advanceSurfaceCycle`).
- `src/game/obstacles.ts` — mapeamento terreno→obstáculo e o `ObstacleField` (spawn com lookahead, colisão, poda).
- `src/game/obstacleSprites.ts` — desenho vetorial de cada obstáculo (buraco, pneu, pedra, moita, castelo de areia, lenha, iglu).
- `src/game/raceStatus.ts` — combustível e dano puros (consumir, reabastecer, reparar) e a condição de fim de jogo (`checkGameOver`).
- `src/game/pickups.ts` — o `PickupField` (galão de combustível / chave de roda, 3 raridades, mesmo spawn/colisão/poda do `ObstacleField`).
- `src/game/pickupSprites.ts` — desenho vetorial dos itens coletáveis, com cor/brilho por raridade (normal/brilho/dourado).
- `src/game/pickupPopEffect.ts` — anel + texto flutuante ("+X%") mostrado no instante em que um item é coletado.
- `src/game/gameOver.ts` — tela de Fim de Jogo; escolhe entre o carro quebrado (dano) ou o carro parado + placa de posto (sem combustível).
- `src/game/wreckedCar.ts` — o carro quebrado (pneus murchos, para-brisa rachado, fumaça) usado no fim de jogo por dano.
- `src/game/roadSign.ts` — a placa de posto de gasolina usada no fim de jogo por falta de combustível.
- `src/game/i18n.ts` — strings localizadas (pt-BR/en/es).
- `src/game/menuChrome.ts` — elementos visuais compartilhados entre as telas (fundo com a arte, linha de seleção em pílulas).
- `src/game/assets.ts` — carrega a arte de fundo uma única vez (fica `null` até terminar de carregar).
- `src/game/menu.ts` — tela inicial (idioma/dificuldade) e sua transição pura de estado (`advanceMenu`).
- `src/game/select.ts` — tela de seleção de corredor/carro e sua transição pura de estado (`advanceSelect`).
- `src/game/track.ts` — geração procedural infinita de retas e curvas.
- `src/game/scene.ts` — desenho do céu, montanhas e da estrada pseudo-3D.
- `src/game/car.ts` — desenho vetorial do carro do jogador (cores parametrizáveis por carro escolhido).
- `src/game/hud.ts` — velocímetro, distância e instruções, localizados.
- `src/game/game.ts` — loop principal, orquestra as telas + input + physics + track + renderização.

## Próximos passos sugeridos

- Tráfego (carros adversários para desviar/ultrapassar).
- Ciclo dia/noite e neve, como no jogo original.
- Contagem de carros ultrapassados e pontuação.
