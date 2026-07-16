import { clamp } from './utils';

export interface CarControls {
  accelerate: boolean;
  brake: boolean;
  left: boolean;
  right: boolean;
}

/** Tunable constants for the car's minimum required feel. Changing these is fine; the
 *  behavior they encode (accelerate speeds up, brake slows down, off-road punishes
 *  speed, steering is clamped) is what physics.test.ts guards. */
export const PHYSICS = {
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
} as const;

/**
 * Advances the speed fraction (0..1 of top speed) for one frame.
 * Accelerate/brake/coast are mutually exclusive per frame, matching a single pedal.
 * Off-road drag only kicks in above OFFROAD_MAX_SPEED_FRAC, so it reads as a cap,
 * not a wall.
 */
export function computeSpeed(speedFrac: number, controls: CarControls, offRoad: boolean, dt: number): number {
  let next = speedFrac;
  if (controls.accelerate) {
    next += PHYSICS.ACCEL_PER_SEC * dt;
  } else if (controls.brake) {
    next -= PHYSICS.BRAKE_PER_SEC * dt;
  } else {
    next -= PHYSICS.COAST_DECEL_PER_SEC * dt;
  }
  if (offRoad && next > PHYSICS.OFFROAD_MAX_SPEED_FRAC) {
    next -= PHYSICS.OFFROAD_DRAG_PER_SEC * dt;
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
): number {
  let next = playerX;
  const steerAmount = PHYSICS.STEER_UNITS_PER_SEC * dt * (0.4 + 0.6 * speedFrac);
  if (controls.left) next -= steerAmount;
  if (controls.right) next += steerAmount;
  next += trackCurve * PHYSICS.CURVE_DRIFT_STRENGTH * speedFrac * dt;
  return clamp(next, -PHYSICS.WALL_LIMIT, PHYSICS.WALL_LIMIT);
}

export function isOffRoad(playerX: number): boolean {
  return Math.abs(playerX) > PHYSICS.OFFROAD_LIMIT;
}
