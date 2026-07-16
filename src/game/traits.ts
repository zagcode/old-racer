import type { Lang } from './i18n';
import type { PhysicsTuning } from './physics';

export type StatKey = 'accel' | 'brake' | 'steer' | 'offroad' | 'topSpeed';

export interface Trait {
  stat: StatKey;
  /** Multiplies the tuning field this trait targets. For `offroad`, lower is better
   *  (less drag); for every other stat, higher is better. */
  multiplier: number;
  advantage: boolean;
  label: Record<Lang, string>;
}

/** Produces a trait-scaled copy of the base tuning; never mutates `base`. Multiple
 *  traits compose multiplicatively, so applying racer traits then car traits (or vice
 *  versa) gives the same result. */
export function applyTraits(base: PhysicsTuning, traits: Trait[]): PhysicsTuning {
  const result = { ...base };
  for (const trait of traits) {
    switch (trait.stat) {
      case 'accel':
        result.ACCEL_PER_SEC *= trait.multiplier;
        break;
      case 'brake':
        result.BRAKE_PER_SEC *= trait.multiplier;
        break;
      case 'steer':
        result.STEER_UNITS_PER_SEC *= trait.multiplier;
        break;
      case 'offroad':
        result.OFFROAD_DRAG_PER_SEC *= trait.multiplier;
        break;
      case 'topSpeed':
        result.DISTANCE_UNITS_PER_SEC_AT_MAX *= trait.multiplier;
        result.MAX_SPEED_KMH *= trait.multiplier;
        break;
    }
  }
  return result;
}
