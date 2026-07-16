import { describe, expect, it } from 'vitest';
import { computeSpeed, computeSteer, isOffRoad, PHYSICS, type CarControls } from './physics';

function makeControls(partial: Partial<CarControls> = {}): CarControls {
  return { accelerate: false, brake: false, left: false, right: false, ...partial };
}

describe('computeSpeed', () => {
  it('accelerating increases speed by ACCEL_PER_SEC * dt', () => {
    const result = computeSpeed(0.2, makeControls({ accelerate: true }), false, 0.1);
    expect(result).toBeCloseTo(0.2 + PHYSICS.ACCEL_PER_SEC * 0.1);
  });

  it('braking decreases speed by BRAKE_PER_SEC * dt', () => {
    const result = computeSpeed(0.5, makeControls({ brake: true }), false, 0.1);
    expect(result).toBeCloseTo(0.5 - PHYSICS.BRAKE_PER_SEC * 0.1);
  });

  it('coasts down when neither pedal is pressed', () => {
    const result = computeSpeed(0.5, makeControls(), false, 0.1);
    expect(result).toBeCloseTo(0.5 - PHYSICS.COAST_DECEL_PER_SEC * 0.1);
  });

  it('never exceeds full speed, even with a large delta', () => {
    const result = computeSpeed(0.99, makeControls({ accelerate: true }), false, 1);
    expect(result).toBe(1);
  });

  it('never drops below zero, even while braking hard', () => {
    const result = computeSpeed(0.05, makeControls({ brake: true }), false, 1);
    expect(result).toBe(0);
  });

  it('gives accelerate priority over brake when both are held', () => {
    const result = computeSpeed(0.2, makeControls({ accelerate: true, brake: true }), false, 0.1);
    expect(result).toBeCloseTo(0.2 + PHYSICS.ACCEL_PER_SEC * 0.1);
  });

  it('drags speed down harder when off-road above the off-road cap', () => {
    const dt = 0.1;
    const offRoadResult = computeSpeed(0.9, makeControls(), true, dt);
    const onRoadResult = computeSpeed(0.9, makeControls(), false, dt);
    expect(offRoadResult).toBeLessThan(onRoadResult);
    expect(offRoadResult).toBeCloseTo(0.9 - PHYSICS.COAST_DECEL_PER_SEC * dt - PHYSICS.OFFROAD_DRAG_PER_SEC * dt);
  });

  it('stops applying off-road drag once at or under the off-road speed cap', () => {
    const dt = 0.1;
    const result = computeSpeed(PHYSICS.OFFROAD_MAX_SPEED_FRAC, makeControls(), true, dt);
    expect(result).toBeCloseTo(PHYSICS.OFFROAD_MAX_SPEED_FRAC - PHYSICS.COAST_DECEL_PER_SEC * dt);
  });
});

describe('computeSteer', () => {
  it('steering left decreases playerX', () => {
    const result = computeSteer(0, makeControls({ left: true }), 0, 1, 0.1);
    expect(result).toBeLessThan(0);
  });

  it('steering right increases playerX', () => {
    const result = computeSteer(0, makeControls({ right: true }), 0, 1, 0.1);
    expect(result).toBeGreaterThan(0);
  });

  it('is weaker at low speed than at full speed, but never zero', () => {
    const atStop = computeSteer(0, makeControls({ right: true }), 0, 0, 0.1);
    const atFullSpeed = computeSteer(0, makeControls({ right: true }), 0, 1, 0.1);
    expect(atStop).toBeGreaterThan(0);
    expect(atStop).toBeLessThan(atFullSpeed);
  });

  it('drifts the car sideways from track curve even with no steering input', () => {
    const result = computeSteer(0, makeControls(), 1, 1, 0.1);
    expect(result).toBeGreaterThan(0);
    expect(result).toBeCloseTo(PHYSICS.CURVE_DRIFT_STRENGTH * 1 * 0.1);
  });

  it('clamps to the wall limit regardless of extreme input', () => {
    const right = computeSteer(0, makeControls({ right: true }), 0, 1, 10);
    const left = computeSteer(0, makeControls({ left: true }), 0, 1, 10);
    expect(right).toBe(PHYSICS.WALL_LIMIT);
    expect(left).toBe(-PHYSICS.WALL_LIMIT);
  });
});

describe('isOffRoad', () => {
  it('is false on the road, including exactly at the limit', () => {
    expect(isOffRoad(0)).toBe(false);
    expect(isOffRoad(PHYSICS.OFFROAD_LIMIT)).toBe(false);
    expect(isOffRoad(-PHYSICS.OFFROAD_LIMIT)).toBe(false);
  });

  it('is true just beyond the limit on either side', () => {
    expect(isOffRoad(PHYSICS.OFFROAD_LIMIT + 0.01)).toBe(true);
    expect(isOffRoad(-(PHYSICS.OFFROAD_LIMIT + 0.01))).toBe(true);
  });

  it('respects a custom tuning (e.g. a difficulty preset) instead of the default', () => {
    const lenient = { ...PHYSICS, OFFROAD_LIMIT: 2 };
    expect(isOffRoad(1.5, lenient)).toBe(false);
    expect(isOffRoad(1.5)).toBe(true);
  });
});

describe('custom tuning (difficulty presets)', () => {
  it('computeSpeed uses the provided tuning instead of the PHYSICS default', () => {
    const gentle = { ...PHYSICS, ACCEL_PER_SEC: 5 };
    const result = computeSpeed(0.2, makeControls({ accelerate: true }), false, 0.1, gentle);
    expect(result).toBeCloseTo(0.2 + 5 * 0.1);
    expect(result).not.toBeCloseTo(0.2 + PHYSICS.ACCEL_PER_SEC * 0.1);
  });

  it('computeSteer uses the provided tuning instead of the PHYSICS default', () => {
    const tightWall = { ...PHYSICS, WALL_LIMIT: 0.5 };
    const result = computeSteer(0, makeControls({ right: true }), 0, 1, 10, tightWall);
    expect(result).toBe(0.5);
  });
});
