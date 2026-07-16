export type PickupCategory = 'fuel' | 'repair';
export type PickupTier = 'small' | 'medium' | 'large';

export interface Pickup {
  /** World distance where the pickup sits. */
  distance: number;
  /** Lateral position within the road, -1..1. */
  lateralOffset: number;
  category: PickupCategory;
  tier: PickupTier;
  /** How much of the fuel/damage bar this restores, 0..100. */
  amount: number;
  collected: boolean;
}

interface TierSpec {
  tier: PickupTier;
  amount: number;
  /** Relative spawn weight; `large` is deliberately rare. */
  weight: number;
}

/** 10% commonly, 25% less so, 50% rarely. */
const TIERS: TierSpec[] = [
  { tier: 'small', amount: 10, weight: 55 },
  { tier: 'medium', amount: 25, weight: 35 },
  { tier: 'large', amount: 50, weight: 10 },
];
const TOTAL_TIER_WEIGHT = TIERS.reduce((sum, t) => sum + t.weight, 0);

function pickTier(rng: () => number): TierSpec {
  let roll = rng() * TOTAL_TIER_WEIGHT;
  for (const spec of TIERS) {
    if (roll < spec.weight) return spec;
    roll -= spec.weight;
  }
  return TIERS[TIERS.length - 1];
}

function pickCategory(rng: () => number): PickupCategory {
  return rng() < 0.5 ? 'fuel' : 'repair';
}

const MIN_GAP_UNITS = 700;
const MAX_GAP_UNITS = 1400;
const LATERAL_RANGE = 0.7;
const PRUNE_MARGIN_UNITS = 300;

function randomGap(rng: () => number): number {
  return MIN_GAP_UNITS + rng() * (MAX_GAP_UNITS - MIN_GAP_UNITS);
}

function randomLateralOffset(rng: () => number): number {
  return (rng() * 2 - 1) * LATERAL_RANGE;
}

/**
 * Spawns fuel cans (gasoline gallon) and repair kits (wheel wrench) ahead as the
 * player travels, independent of terrain. Mirrors ObstacleField's spawn/prune/
 * visibility/collection shape (see obstacles.ts), including the lookahead trick so
 * pickups are visible well before being reached.
 */
export class PickupField {
  private readonly pickups: Pickup[] = [];
  private readonly rng: () => number;
  private nextSpawnDistance: number;

  constructor(rng: () => number = Math.random) {
    this.rng = rng;
    this.nextSpawnDistance = randomGap(rng);
  }

  update(distance: number, lookaheadUnits: number = 0): void {
    while (distance + lookaheadUnits >= this.nextSpawnDistance) {
      const tierSpec = pickTier(this.rng);
      this.pickups.push({
        distance: this.nextSpawnDistance,
        lateralOffset: randomLateralOffset(this.rng),
        category: pickCategory(this.rng),
        tier: tierSpec.tier,
        amount: tierSpec.amount,
        collected: false,
      });
      this.nextSpawnDistance += randomGap(this.rng);
    }

    const cutoff = distance - PRUNE_MARGIN_UNITS;
    while (this.pickups.length > 0 && this.pickups[0].distance < cutoff) {
      this.pickups.shift();
    }
  }

  /** Uncollected pickups between `distance` and `distance + drawDistanceUnits` ahead, farthest first. */
  getVisible(distance: number, drawDistanceUnits: number): Pickup[] {
    return this.pickups
      .filter((p) => !p.collected && p.distance >= distance && p.distance <= distance + drawDistanceUnits)
      .sort((a, b) => b.distance - a.distance);
  }

  /**
   * Returns the pickup just collected (and marks it so, so it can't be collected
   * twice), or null. `windowUnits` mirrors ObstacleField.checkCollision's trailing
   * window.
   */
  checkCollected(distance: number, playerX: number, windowUnits: number, lateralThreshold: number): Pickup | null {
    for (const pickup of this.pickups) {
      if (pickup.collected) continue;
      if (pickup.distance > distance || pickup.distance < distance - windowUnits) continue;
      if (Math.abs(pickup.lateralOffset - playerX) > lateralThreshold) continue;
      pickup.collected = true;
      return pickup;
    }
    return null;
  }
}
