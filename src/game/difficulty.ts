import type { PhysicsTuning } from './physics';
import { clamp } from './utils';

export type Difficulty = 'easy' | 'medium' | 'hard';

export const DIFFICULTIES: Difficulty[] = ['easy', 'medium', 'hard'];

export interface DifficultyModifiers {
  accelMultiplier: number;
  offroadDragMultiplier: number;
  offroadMaxSpeedFracMultiplier: number;
  /** Scales the track's curvature before it bends the road or drifts the car. */
  curveIntensityMultiplier: number;
}

export const DIFFICULTY_SETTINGS: Record<Difficulty, DifficultyModifiers> = {
  easy: {
    accelMultiplier: 1.15,
    offroadDragMultiplier: 0.55,
    offroadMaxSpeedFracMultiplier: 1.3,
    curveIntensityMultiplier: 0.65,
  },
  medium: {
    accelMultiplier: 1,
    offroadDragMultiplier: 1,
    offroadMaxSpeedFracMultiplier: 1,
    curveIntensityMultiplier: 1,
  },
  hard: {
    accelMultiplier: 0.9,
    offroadDragMultiplier: 1.6,
    offroadMaxSpeedFracMultiplier: 0.7,
    curveIntensityMultiplier: 1.4,
  },
};

/** Produces a difficulty-scaled copy of the base physics tuning; never mutates `base`. */
export function applyDifficulty(base: PhysicsTuning, mods: DifficultyModifiers): PhysicsTuning {
  return {
    ...base,
    ACCEL_PER_SEC: base.ACCEL_PER_SEC * mods.accelMultiplier,
    OFFROAD_DRAG_PER_SEC: base.OFFROAD_DRAG_PER_SEC * mods.offroadDragMultiplier,
    OFFROAD_MAX_SPEED_FRAC: clamp(base.OFFROAD_MAX_SPEED_FRAC * mods.offroadMaxSpeedFracMultiplier, 0, 1),
  };
}

export function cycleDifficulty(current: Difficulty, direction: -1 | 1): Difficulty {
  const index = DIFFICULTIES.indexOf(current);
  const next = (index + direction + DIFFICULTIES.length) % DIFFICULTIES.length;
  return DIFFICULTIES[next];
}
