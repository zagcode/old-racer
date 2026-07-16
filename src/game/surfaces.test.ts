import { describe, expect, it } from 'vitest';
import {
  advanceSurfaceCycle,
  applySurface,
  getSurface,
  pickNextSurface,
  SURFACES,
  type SurfaceCycleState,
} from './surfaces';
import { LANGUAGES } from './i18n';
import { PHYSICS } from './physics';

describe('SURFACES data', () => {
  it('has exactly 7 surfaces: asphalt, cement, dirt, grass, sand, mud, ice', () => {
    expect(SURFACES).toHaveLength(7);
    const ids = SURFACES.map((s) => s.id).sort();
    expect(ids).toEqual(['asphalt', 'cement', 'dirt', 'grass', 'ice', 'mud', 'sand'].sort());
  });

  it('every surface has a name in every supported language', () => {
    for (const surface of SURFACES) {
      for (const lang of LANGUAGES) {
        expect(surface.name[lang], `${surface.id} / ${lang}`).toBeTruthy();
      }
    }
  });

  it('asphalt is the neutral baseline (all multipliers are 1)', () => {
    const asphalt = getSurface('asphalt');
    expect(Object.values(asphalt.modifiers).every((m) => m === 1)).toBe(true);
  });
});

describe('applySurface', () => {
  it('does not mutate the base tuning object', () => {
    const before = { ...PHYSICS };
    applySurface(PHYSICS, getSurface('ice').modifiers);
    expect(PHYSICS).toEqual(before);
  });

  it('asphalt modifiers leave the tuning unchanged', () => {
    expect(applySurface(PHYSICS, getSurface('asphalt').modifiers)).toEqual(PHYSICS);
  });

  it('ice reduces braking and steering, and increases curve drift, vs asphalt', () => {
    const ice = applySurface(PHYSICS, getSurface('ice').modifiers);
    const asphalt = applySurface(PHYSICS, getSurface('asphalt').modifiers);
    expect(ice.BRAKE_PER_SEC).toBeLessThan(asphalt.BRAKE_PER_SEC);
    expect(ice.STEER_UNITS_PER_SEC).toBeLessThan(asphalt.STEER_UNITS_PER_SEC);
    expect(ice.CURVE_DRIFT_STRENGTH).toBeGreaterThan(asphalt.CURVE_DRIFT_STRENGTH);
  });

  it('topSpeed multiplier scales DISTANCE_UNITS_PER_SEC_AT_MAX and MAX_SPEED_KMH together', () => {
    const mud = applySurface(PHYSICS, getSurface('mud').modifiers);
    const mods = getSurface('mud').modifiers;
    expect(mud.DISTANCE_UNITS_PER_SEC_AT_MAX).toBeCloseTo(PHYSICS.DISTANCE_UNITS_PER_SEC_AT_MAX * mods.topSpeedMultiplier);
    expect(mud.MAX_SPEED_KMH).toBeCloseTo(PHYSICS.MAX_SPEED_KMH * mods.topSpeedMultiplier);
  });

  it('mud is more slippery than dirt: less brake/steer grip and more curve drift', () => {
    const mud = applySurface(PHYSICS, getSurface('mud').modifiers);
    const dirt = applySurface(PHYSICS, getSurface('dirt').modifiers);
    expect(mud.BRAKE_PER_SEC).toBeLessThan(dirt.BRAKE_PER_SEC);
    expect(mud.STEER_UNITS_PER_SEC).toBeLessThan(dirt.STEER_UNITS_PER_SEC);
    expect(mud.CURVE_DRIFT_STRENGTH).toBeGreaterThan(dirt.CURVE_DRIFT_STRENGTH);
  });

  it('sand saps acceleration and top speed more than dirt (heavy, loose surface)', () => {
    const sand = applySurface(PHYSICS, getSurface('sand').modifiers);
    const dirt = applySurface(PHYSICS, getSurface('dirt').modifiers);
    expect(sand.ACCEL_PER_SEC).toBeLessThan(dirt.ACCEL_PER_SEC);
    expect(sand.DISTANCE_UNITS_PER_SEC_AT_MAX).toBeLessThan(dirt.DISTANCE_UNITS_PER_SEC_AT_MAX);
  });
});

describe('pickNextSurface', () => {
  it('never returns the current surface', () => {
    for (const surface of SURFACES) {
      for (let i = 0; i < 20; i++) {
        expect(pickNextSurface(surface.id, () => i / 20)).not.toBe(surface.id);
      }
    }
  });

  it('is deterministic given a fixed rng', () => {
    expect(pickNextSurface('asphalt', () => 0)).toBe(pickNextSurface('asphalt', () => 0));
  });
});

describe('advanceSurfaceCycle', () => {
  const state = (overrides: Partial<SurfaceCycleState> = {}): SurfaceCycleState => ({
    surface: 'asphalt',
    elapsedSeconds: 0,
    elapsedDistanceUnits: 0,
    ...overrides,
  });

  it('does not change the surface before either threshold is reached', () => {
    const { next, changed } = advanceSurfaceCycle(state(), 10, 100, 60, 4000);
    expect(changed).toBe(false);
    expect(next.surface).toBe('asphalt');
    expect(next.elapsedSeconds).toBe(10);
    expect(next.elapsedDistanceUnits).toBe(100);
  });

  it('changes the surface once the time threshold is reached', () => {
    const { next, changed } = advanceSurfaceCycle(state({ elapsedSeconds: 59 }), 2, 10, 60, 4000, () => 0.5);
    expect(changed).toBe(true);
    expect(next.surface).not.toBe('asphalt');
  });

  it('changes the surface once the distance threshold is reached, even if time has not elapsed', () => {
    const { next, changed } = advanceSurfaceCycle(state({ elapsedDistanceUnits: 3990 }), 1, 20, 60, 4000, () => 0.5);
    expect(changed).toBe(true);
    expect(next.surface).not.toBe('asphalt');
  });

  it('resets both accumulators to 0 when it changes', () => {
    const { next } = advanceSurfaceCycle(state({ elapsedSeconds: 59, elapsedDistanceUnits: 3000 }), 5, 500, 60, 4000);
    expect(next.elapsedSeconds).toBe(0);
    expect(next.elapsedDistanceUnits).toBe(0);
  });

  it('whichever threshold triggers first wins, regardless of order checked', () => {
    // distance already over threshold, time still short — should still change.
    const { changed } = advanceSurfaceCycle(state({ elapsedSeconds: 1, elapsedDistanceUnits: 4001 }), 0.1, 0, 60, 4000);
    expect(changed).toBe(true);
  });
});
