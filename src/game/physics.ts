import { clamp } from './utils';

export interface CarControls {
  accelerate: boolean;
  brake: boolean;
  left: boolean;
  right: boolean;
}

export interface PhysicsTuning {
  ACCEL_PER_SEC: number;
  BRAKE_PER_SEC: number;
  COAST_DECEL_PER_SEC: number;
  OFFROAD_DRAG_PER_SEC: number;
  OFFROAD_MAX_SPEED_FRAC: number;
  OFFROAD_LIMIT: number;
  WALL_LIMIT: number;
  STEER_UNITS_PER_SEC: number;
  CURVE_DRIFT_STRENGTH: number;
  DISTANCE_UNITS_PER_SEC_AT_MAX: number;
  /** Display-only top speed shown on the HUD; scaled alongside DISTANCE_UNITS_PER_SEC_AT_MAX
   *  by the car's "top speed" trait so the number on screen matches how fast it actually goes. */
  MAX_SPEED_KMH: number;
  /** Fraction of speedFrac kept after hitting an obstacle (0..1). Lower = harsher bump. */
  COLLISION_SPEED_RETAIN: number;
}

/** Tunable constants for the car's minimum required feel on Medium difficulty, an average
 *  racer, and an average car. Changing these is fine; the behavior they encode (accelerate
 *  speeds up, brake slows down, off-road punishes speed, steering is clamped) is what
 *  physics.test.ts guards. Difficulty presets (difficulty.ts) and racer/car traits
 *  (traits.ts) scale a copy of this; PHYSICS itself is never mutated. */
export const PHYSICS: PhysicsTuning = {
  ACCEL_PER_SEC: 0.9,
  BRAKE_PER_SEC: 1.7,
  COAST_DECEL_PER_SEC: 0.45,
  OFFROAD_DRAG_PER_SEC: 1.3,
  OFFROAD_MAX_SPEED_FRAC: 0.45,
  OFFROAD_LIMIT: 1.0,
  WALL_LIMIT: 1.6,
  STEER_UNITS_PER_SEC: 1.7,
  CURVE_DRIFT_STRENGTH: 0.8,
  DISTANCE_UNITS_PER_SEC_AT_MAX: 420,
  MAX_SPEED_KMH: 240,
  COLLISION_SPEED_RETAIN: 0.55,
};

/**
 * Advances the speed fraction (0..1 of top speed) for one frame.
 * Accelerate/brake/coast are mutually exclusive per frame, matching a single pedal.
 * Off-road drag only kicks in above OFFROAD_MAX_SPEED_FRAC, so it reads as a cap,
 * not a wall.
 */
export function computeSpeed(
  speedFrac: number,
  controls: CarControls,
  offRoad: boolean,
  dt: number,
  tuning: PhysicsTuning = PHYSICS,
): number {
  let next = speedFrac;
  if (controls.accelerate) {
    next += tuning.ACCEL_PER_SEC * dt;
  } else if (controls.brake) {
    next -= tuning.BRAKE_PER_SEC * dt;
  } else {
    next -= tuning.COAST_DECEL_PER_SEC * dt;
  }
  if (offRoad && next > tuning.OFFROAD_MAX_SPEED_FRAC) {
    next -= tuning.OFFROAD_DRAG_PER_SEC * dt;
  }
  return clamp(next, 0, 1);
}

/**
 * Advances the car's lateral position for one frame. Steering strength scales with
 * speed (a stopped car barely turns), the track's curve drifts the car sideways, and
 * the result is clamped to WALL_LIMIT so the car can never leave the screen.
 */
export function computeSteer(
  playerX: number,
  controls: CarControls,
  trackCurve: number,
  speedFrac: number,
  dt: number,
  tuning: PhysicsTuning = PHYSICS,
): number {
  let next = playerX;
  const steerAmount = tuning.STEER_UNITS_PER_SEC * dt * (0.4 + 0.6 * speedFrac);
  if (controls.left) next -= steerAmount;
  if (controls.right) next += steerAmount;
  next += trackCurve * tuning.CURVE_DRIFT_STRENGTH * speedFrac * dt;
  return clamp(next, -tuning.WALL_LIMIT, tuning.WALL_LIMIT);
}

export function isOffRoad(playerX: number, tuning: PhysicsTuning = PHYSICS): boolean {
  return Math.abs(playerX) > tuning.OFFROAD_LIMIT;
}
