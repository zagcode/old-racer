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
  },
};

export function cycleLanguage(current: Lang, direction: -1 | 1): Lang {
  const index = LANGUAGES.indexOf(current);
  const next = (index + direction + LANGUAGES.length) % LANGUAGES.length;
  return LANGUAGES[next];
}
