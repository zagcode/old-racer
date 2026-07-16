import type { Trait } from './traits';

export interface CarBodyColors {
  top: string;
  bottom: string;
}

export interface CarSpec {
  id: string;
  name: string;
  /** Exactly 2: 1 advantage + 1 disadvantage. */
  traits: Trait[];
  bodyColors: CarBodyColors;
}

export const CARS: CarSpec[] = [
  {
    id: 'falcao-gt',
    name: 'Falcão GT',
    bodyColors: { top: '#ff5f6d', bottom: '#a4111f' },
    traits: [
      {
        stat: 'topSpeed',
        multiplier: 1.15,
        advantage: true,
        label: { 'pt-BR': 'motor veloz', en: 'fast engine', es: 'motor veloz' },
      },
      {
        stat: 'offroad',
        multiplier: 1.35,
        advantage: false,
        label: { 'pt-BR': 'baixo, sofre fora da pista', en: 'low, struggles off-road', es: 'bajo, sufre fuera de pista' },
      },
    ],
  },
  {
    id: 'bisao-4x4',
    name: 'Bisão 4x4',
    bodyColors: { top: '#8bc76b', bottom: '#355e28' },
    traits: [
      {
        stat: 'offroad',
        multiplier: 0.65,
        advantage: true,
        label: { 'pt-BR': 'tração 4x4', en: '4x4 traction', es: 'tracción 4x4' },
      },
      {
        stat: 'topSpeed',
        multiplier: 0.88,
        advantage: false,
        label: { 'pt-BR': 'pesado, mais lento', en: 'heavy, slower', es: 'pesado, más lento' },
      },
    ],
  },
  {
    id: 'fantasma-leve',
    name: 'Fantasma Leve',
    bodyColors: { top: '#e6e6ee', bottom: '#8a8a99' },
    traits: [
      {
        stat: 'steer',
        multiplier: 1.25,
        advantage: true,
        label: { 'pt-BR': 'muito ágil', en: 'very agile', es: 'muy ágil' },
      },
      {
        stat: 'brake',
        multiplier: 0.8,
        advantage: false,
        label: { 'pt-BR': 'freios fracos', en: 'weak brakes', es: 'frenos débiles' },
      },
    ],
  },
];
