# Old Racer

Simulação de corrida inspirada no clássico *Enduro* (Atari 2600), com uma
estrada pseudo-3D e visual de veículo mais moderno.

## Rodando o projeto

```bash
npm install
npm run dev
```

## Controles

| Tecla       | Ação          |
| ----------- | ------------- |
| `↑`         | Acelerar      |
| `↓`         | Frear         |
| `←` / `→`   | Virar o carro |

Sair da pista (grama) reduz a velocidade máxima, como no jogo original.

## Estrutura

- `src/game/input.ts` — leitura das teclas.
- `src/game/track.ts` — geração procedural infinita de retas e curvas.
- `src/game/scene.ts` — desenho do céu, montanhas e da estrada pseudo-3D.
- `src/game/car.ts` — desenho vetorial do carro do jogador.
- `src/game/hud.ts` — velocímetro, distância e instruções.
- `src/game/game.ts` — loop principal, física e composição do frame.

## Próximos passos sugeridos

- Tráfego (carros adversários para desviar/ultrapassar).
- Ciclo dia/noite e neve, como no jogo original.
- Contagem de carros ultrapassados e pontuação.
