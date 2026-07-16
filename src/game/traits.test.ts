import { describe, expect, it } from 'vitest';
import { applyTraits, type Trait } from './traits';
import { PHYSICS } from './physics';

function makeTrait(overrides: Partial<Trait> = {}): Trait {
  return {
    stat: 'accel',
    multiplier: 1,
    advantage: true,
    label: { 'pt-BR': 'x', en: 'x', es: 'x' },
    ...overrides,
  };
}

describe('applyTraits', () => {
  it('does not mutate the base tuning object', () => {
    const before = { ...PHYSICS };
    applyTraits(PHYSICS, [makeTrait({ stat: 'accel', multiplier: 1.5 })]);
    expect(PHYSICS).toEqual(before);
  });

  it('an empty trait list leaves the tuning unchanged', () => {
    expect(applyTraits(PHYSICS, [])).toEqual(PHYSICS);
  });

  it('accel trait scales ACCEL_PER_SEC only', () => {
    const result = applyTraits(PHYSICS, [makeTrait({ stat: 'accel', multiplier: 1.25 })]);
    expect(result.ACCEL_PER_SEC).toBeCloseTo(PHYSICS.ACCEL_PER_SEC * 1.25);
    expect(result.BRAKE_PER_SEC).toBe(PHYSICS.BRAKE_PER_SEC);
  });

  it('brake trait scales BRAKE_PER_SEC only', () => {
    const result = applyTraits(PHYSICS, [makeTrait({ stat: 'brake', multiplier: 0.8 })]);
    expect(result.BRAKE_PER_SEC).toBeCloseTo(PHYSICS.BRAKE_PER_SEC * 0.8);
    expect(result.ACCEL_PER_SEC).toBe(PHYSICS.ACCEL_PER_SEC);
  });

  it('steer trait scales STEER_UNITS_PER_SEC only', () => {
    const result = applyTraits(PHYSICS, [makeTrait({ stat: 'steer', multiplier: 1.2 })]);
    expect(result.STEER_UNITS_PER_SEC).toBeCloseTo(PHYSICS.STEER_UNITS_PER_SEC * 1.2);
  });

  it('offroad trait scales OFFROAD_DRAG_PER_SEC only', () => {
    const result = applyTraits(PHYSICS, [makeTrait({ stat: 'offroad', multiplier: 0.6 })]);
    expect(result.OFFROAD_DRAG_PER_SEC).toBeCloseTo(PHYSICS.OFFROAD_DRAG_PER_SEC * 0.6);
  });

  it('topSpeed trait scales both DISTANCE_UNITS_PER_SEC_AT_MAX and MAX_SPEED_KMH, keeping them proportional', () => {
    const result = applyTraits(PHYSICS, [makeTrait({ stat: 'topSpeed', multiplier: 1.1 })]);
    expect(result.DISTANCE_UNITS_PER_SEC_AT_MAX).toBeCloseTo(PHYSICS.DISTANCE_UNITS_PER_SEC_AT_MAX * 1.1);
    expect(result.MAX_SPEED_KMH).toBeCloseTo(PHYSICS.MAX_SPEED_KMH * 1.1);
  });

  it('multiple traits compose multiplicatively', () => {
    const result = applyTraits(PHYSICS, [
      makeTrait({ stat: 'accel', multiplier: 1.25 }),
      makeTrait({ stat: 'accel', multiplier: 0.8 }),
    ]);
    expect(result.ACCEL_PER_SEC).toBeCloseTo(PHYSICS.ACCEL_PER_SEC * 1.25 * 0.8);
  });

  it('order of traits does not matter (multiplication commutes)', () => {
    const traitA = makeTrait({ stat: 'brake', multiplier: 1.25 });
    const traitB = makeTrait({ stat: 'steer', multiplier: 0.82 });
    const forward = applyTraits(PHYSICS, [traitA, traitB]);
    const backward = applyTraits(PHYSICS, [traitB, traitA]);
    expect(forward).toEqual(backward);
  });
});
