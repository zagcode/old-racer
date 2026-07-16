import { clamp } from './utils';

/** Both the fuel and damage bars run 0..100. */
export const STATUS_MAX = 100;

/** Fuel drains with distance travelled; `consumptionPerDistanceUnit` already has the
 *  difficulty multiplier folded in. */
export function consumeFuel(fuel: number, distanceDelta: number, consumptionPerDistanceUnit: number): number {
  return clamp(fuel - distanceDelta * consumptionPerDistanceUnit, 0, STATUS_MAX);
}

export function refuel(fuel: number, amount: number): number {
  return clamp(fuel + amount, 0, STATUS_MAX);
}

export function applyDamage(damage: number, amount: number): number {
  return clamp(damage + amount, 0, STATUS_MAX);
}

export type GameOverReason = 'fuel' | 'damage';

/** Empty tank or a fully damaged car end the race; whichever happens first wins. */
export function checkGameOver(fuel: number, damage: number): GameOverReason | null {
  if (fuel <= 0) return 'fuel';
  if (damage >= STATUS_MAX) return 'damage';
  return null;
}
