import type { SurfaceType } from './surfaces';

export type ObstacleType = 'pothole' | 'tire' | 'rock' | 'bush' | 'sandcastle' | 'log' | 'igloo';

/** Each terrain interferes with piloting through its own kind of obstacle. */
export const OBSTACLE_BY_SURFACE: Record<SurfaceType, ObstacleType> = {
  asphalt: 'pothole',
  cement: 'tire',
  dirt: 'rock',
  grass: 'bush',
  sand: 'sandcastle',
  mud: 'log',
  ice: 'igloo',
};

export interface Obstacle {
  /** World distance where the obstacle sits. */
  distance: number;
  /** Lateral position within the road, -1..1; kept inside a dodge-able range. */
  lateralOffset: number;
  type: ObstacleType;
  hit: boolean;
}

const MIN_GAP_UNITS = 180;
const MAX_GAP_UNITS = 420;
const LATERAL_RANGE = 0.75;
const PRUNE_MARGIN_UNITS = 300;

function randomGap(rng: () => number, gapMultiplier: number): number {
  return (MIN_GAP_UNITS + rng() * (MAX_GAP_UNITS - MIN_GAP_UNITS)) * gapMultiplier;
}

function randomLateralOffset(rng: () => number): number {
  return (rng() * 2 - 1) * LATERAL_RANGE;
}

/**
 * Spawns obstacles ahead as the player travels, each matching whatever terrain is
 * current at spawn time. `gapMultiplier` (from the chosen difficulty) stretches or
 * shrinks the distance between obstacles: >1 is sparser/easier, <1 is denser/harder.
 */
export class ObstacleField {
  private readonly obstacles: Obstacle[] = [];
  private readonly gapMultiplier: number;
  private readonly rng: () => number;
  private nextSpawnDistance: number;

  constructor(gapMultiplier: number = 1, rng: () => number = Math.random) {
    this.gapMultiplier = gapMultiplier;
    this.rng = rng;
    this.nextSpawnDistance = randomGap(rng, gapMultiplier);
  }

  /**
   * `lookaheadUnits` (typically the renderer's draw distance) makes obstacles enter
   * the array — and so become visible/dodge-able — before the player physically
   * reaches them, not the instant they're reached. Without a lookahead, an obstacle's
   * spawn distance is always <= the player's current distance the moment it's
   * created, so it would never satisfy getVisible's "still ahead" check and would
   * never actually be seen coming.
   */
  update(distance: number, currentSurface: SurfaceType, lookaheadUnits: number = 0): void {
    while (distance + lookaheadUnits >= this.nextSpawnDistance) {
      this.obstacles.push({
        distance: this.nextSpawnDistance,
        lateralOffset: randomLateralOffset(this.rng),
        type: OBSTACLE_BY_SURFACE[currentSurface],
        hit: false,
      });
      this.nextSpawnDistance += randomGap(this.rng, this.gapMultiplier);
    }

    const cutoff = distance - PRUNE_MARGIN_UNITS;
    while (this.obstacles.length > 0 && this.obstacles[0].distance < cutoff) {
      this.obstacles.shift();
    }
  }

  /** Obstacles between `distance` and `distance + drawDistanceUnits` ahead, farthest first (for back-to-front painting). */
  getVisible(distance: number, drawDistanceUnits: number): Obstacle[] {
    return this.obstacles
      .filter((o) => o.distance >= distance && o.distance <= distance + drawDistanceUnits)
      .sort((a, b) => b.distance - a.distance);
  }

  /**
   * Returns the obstacle just reached (and marks it hit, so it can't retrigger), or
   * null. `windowUnits` is how far behind the player's current distance still counts
   * as "just reached" — roughly the car's length in world units.
   */
  checkCollision(distance: number, playerX: number, windowUnits: number, lateralThreshold: number): Obstacle | null {
    for (const obstacle of this.obstacles) {
      if (obstacle.hit) continue;
      if (obstacle.distance > distance || obstacle.distance < distance - windowUnits) continue;
      if (Math.abs(obstacle.lateralOffset - playerX) > lateralThreshold) continue;
      obstacle.hit = true;
      return obstacle;
    }
    return null;
  }
}
