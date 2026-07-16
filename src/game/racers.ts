import type { Trait } from './traits';

export interface Racer {
  id: string;
  name: string;
  /** Exactly 4: 2 advantages + 2 disadvantages, each interfering with piloting. */
  traits: Trait[];
}

const QUICK_START: Trait = {
  stat: 'accel',
  multiplier: 1.25,
  advantage: true,
  label: { 'pt-BR': 'largada rápida', en: 'quick starter', es: 'salida rápida' },
};
const SLOW_START: Trait = {
  stat: 'accel',
  multiplier: 0.8,
  advantage: false,
  label: { 'pt-BR': 'largada lenta', en: 'slow starter', es: 'salida lenta' },
};
const SHARP_BRAKING: Trait = {
  stat: 'brake',
  multiplier: 1.25,
  advantage: true,
  label: { 'pt-BR': 'freada precisa', en: 'sharp braking', es: 'frenada precisa' },
};
const WEAK_BRAKING: Trait = {
  stat: 'brake',
  multiplier: 0.8,
  advantage: false,
  label: { 'pt-BR': 'freios fracos', en: 'weak braking', es: 'frenos débiles' },
};
const QUICK_REFLEXES: Trait = {
  stat: 'steer',
  multiplier: 1.2,
  advantage: true,
  label: { 'pt-BR': 'reflexos rápidos', en: 'quick reflexes', es: 'reflejos rápidos' },
};
const SLOW_REFLEXES: Trait = {
  stat: 'steer',
  multiplier: 0.82,
  advantage: false,
  label: { 'pt-BR': 'reflexos lentos', en: 'slow reflexes', es: 'reflejos lentos' },
};
const OFFROAD_EXPERT: Trait = {
  stat: 'offroad',
  multiplier: 0.6,
  advantage: true,
  label: { 'pt-BR': 'ótimo fora da pista', en: 'great off-road', es: 'excelente fuera de pista' },
};
const OFFROAD_CLUMSY: Trait = {
  stat: 'offroad',
  multiplier: 1.4,
  advantage: false,
  label: { 'pt-BR': 'péssimo fora da pista', en: 'terrible off-road', es: 'pésimo fuera de pista' },
};
const STRONG_ENGINE: Trait = {
  stat: 'topSpeed',
  multiplier: 1.1,
  advantage: true,
  label: { 'pt-BR': 'motor preparado', en: 'tuned engine', es: 'motor preparado' },
};
const WEAK_ENGINE: Trait = {
  stat: 'topSpeed',
  multiplier: 0.9,
  advantage: false,
  label: { 'pt-BR': 'motor comedido', en: 'underpowered engine', es: 'motor moderado' },
};

export const RACERS: Racer[] = [
  {
    id: 'turbo-tanaka',
    name: 'Turbo Tanaka',
    traits: [QUICK_START, STRONG_ENGINE, WEAK_BRAKING, OFFROAD_CLUMSY],
  },
  {
    id: 'ice-larsson',
    name: 'Ice Larsson',
    traits: [SHARP_BRAKING, QUICK_REFLEXES, SLOW_START, WEAK_ENGINE],
  },
  {
    id: 'dusty-cole',
    name: 'Dusty Cole',
    traits: [OFFROAD_EXPERT, QUICK_REFLEXES, WEAK_ENGINE, WEAK_BRAKING],
  },
  {
    id: 'nico-ferrara',
    name: 'Nico Ferrara',
    traits: [STRONG_ENGINE, SHARP_BRAKING, SLOW_REFLEXES, OFFROAD_CLUMSY],
  },
  {
    id: 'mei-chen',
    name: 'Mei Chen',
    traits: [QUICK_START, OFFROAD_EXPERT, SLOW_REFLEXES, WEAK_BRAKING],
  },
];
