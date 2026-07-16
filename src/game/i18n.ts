export type Lang = 'pt-BR' | 'en' | 'es';

export const LANGUAGES: Lang[] = ['pt-BR', 'en', 'es'];

export interface Strings {
  gameTitle: string;
  tagline: string;
  languageLabel: string;
  difficultyLabel: string;
  easy: string;
  medium: string;
  hard: string;
  pressEnter: string;
  menuHint: string;
  distanceLabel: string;
  pedalsHint: string;
  steerHint: string;
  backHint: string;
  racerLabel: string;
  carLabel: string;
  fuelLabel: string;
  damageLabel: string;
  gameOverTitle: string;
  outOfFuelMessage: string;
  wreckedMessage: string;
  retryHint: string;
}

export const STRINGS: Record<Lang, Strings> = {
  'pt-BR': {
    gameTitle: 'OLD RACER',
    tagline: 'corrida como antigamente',
    languageLabel: 'Idioma',
    difficultyLabel: 'Dificuldade',
    easy: 'Fácil',
    medium: 'Médio',
    hard: 'Difícil',
    pressEnter: 'Pressione ENTER para começar',
    menuHint: '↑↓ selecionar   ←→ mudar',
    distanceLabel: 'DIST',
    pedalsHint: '↑ acelerar   ↓ frear',
    steerHint: '← →  vira o carro',
    backHint: 'ESC voltar',
    racerLabel: 'Corredor',
    carLabel: 'Carro',
    fuelLabel: 'Combustível',
    damageLabel: 'Dano',
    gameOverTitle: 'FIM DE JOGO',
    outOfFuelMessage: 'Sem combustível!',
    wreckedMessage: 'Carro destruído!',
    retryHint: 'Pressione ENTER para tentar de novo',
  },
  en: {
    gameTitle: 'OLD RACER',
    tagline: 'racing like the old days',
    languageLabel: 'Language',
    difficultyLabel: 'Difficulty',
    easy: 'Easy',
    medium: 'Medium',
    hard: 'Hard',
    pressEnter: 'Press ENTER to start',
    menuHint: '↑↓ select   ←→ change',
    distanceLabel: 'DIST',
    pedalsHint: '↑ accelerate   ↓ brake',
    steerHint: '← →  steer the car',
    backHint: 'ESC back',
    racerLabel: 'Racer',
    carLabel: 'Car',
    fuelLabel: 'Fuel',
    damageLabel: 'Damage',
    gameOverTitle: 'GAME OVER',
    outOfFuelMessage: 'Out of fuel!',
    wreckedMessage: 'Car wrecked!',
    retryHint: 'Press ENTER to try again',
  },
  es: {
    gameTitle: 'OLD RACER',
    tagline: 'carrera como en los viejos tiempos',
    languageLabel: 'Idioma',
    difficultyLabel: 'Dificultad',
    easy: 'Fácil',
    medium: 'Medio',
    hard: 'Difícil',
    pressEnter: 'Presiona ENTER para empezar',
    menuHint: '↑↓ seleccionar   ←→ cambiar',
    distanceLabel: 'DIST',
    pedalsHint: '↑ acelerar   ↓ frenar',
    steerHint: '← →  gira el auto',
    backHint: 'ESC atrás',
    racerLabel: 'Corredor',
    carLabel: 'Auto',
    fuelLabel: 'Combustible',
    damageLabel: 'Daño',
    gameOverTitle: 'FIN DEL JUEGO',
    outOfFuelMessage: '¡Sin combustible!',
    wreckedMessage: '¡Auto destruido!',
    retryHint: 'Presiona ENTER para intentar de nuevo',
  },
};

export function cycleLanguage(current: Lang, direction: -1 | 1): Lang {
  const index = LANGUAGES.indexOf(current);
  const next = (index + direction + LANGUAGES.length) % LANGUAGES.length;
  return LANGUAGES[next];
}
