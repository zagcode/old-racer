import { describe, expect, it } from 'vitest';
import { applyDifficulty, cycleDifficulty, DIFFICULTIES, DIFFICULTY_SETTINGS } from './difficulty';
import { PHYSICS } from './physics';

describe('applyDifficulty', () => {
  it('does not mutate the base tuning object', () => {
    const before = { ...PHYSICS };
    applyDifficulty(PHYSICS, DIFFICULTY_SETTINGS.hard);
    expect(PHYSICS).toEqual(before);
  });

  it('medium is a no-op: identical values to the base tuning', () => {
    const result = applyDifficulty(PHYSICS, DIFFICULTY_SETTINGS.medium);
    expect(result).toEqual(PHYSICS);
  });

  it('easy accelerates faster and drags less than hard when off-road', () => {
    const easy = applyDifficulty(PHYSICS, DIFFICULTY_SETTINGS.easy);
    const hard = applyDifficulty(PHYSICS, DIFFICULTY_SETTINGS.hard);
    expect(easy.ACCEL_PER_SEC).toBeGreaterThan(hard.ACCEL_PER_SEC);
    expect(easy.OFFROAD_DRAG_PER_SEC).toBeLessThan(hard.OFFROAD_DRAG_PER_SEC);
  });

  it('easy tolerates more speed off-road than hard', () => {
    const easy = applyDifficulty(PHYSICS, DIFFICULTY_SETTINGS.easy);
    const hard = applyDifficulty(PHYSICS, DIFFICULTY_SETTINGS.hard);
    expect(easy.OFFROAD_MAX_SPEED_FRAC).toBeGreaterThan(hard.OFFROAD_MAX_SPEED_FRAC);
  });

  it('keeps OFFROAD_MAX_SPEED_FRAC within 0..1 regardless of the multiplier', () => {
    const result = applyDifficulty(PHYSICS, { ...DIFFICULTY_SETTINGS.easy, offroadMaxSpeedFracMultiplier: 100 });
    expect(result.OFFROAD_MAX_SPEED_FRAC).toBeLessThanOrEqual(1);
  });

  it('easy keeps more speed after hitting an obstacle than hard', () => {
    const easy = applyDifficulty(PHYSICS, DIFFICULTY_SETTINGS.easy);
    const hard = applyDifficulty(PHYSICS, DIFFICULTY_SETTINGS.hard);
    expect(easy.COLLISION_SPEED_RETAIN).toBeGreaterThan(hard.COLLISION_SPEED_RETAIN);
  });

  it('keeps COLLISION_SPEED_RETAIN within 0..1 regardless of the multiplier', () => {
    const result = applyDifficulty(PHYSICS, { ...DIFFICULTY_SETTINGS.easy, collisionSpeedRetainMultiplier: 100 });
    expect(result.COLLISION_SPEED_RETAIN).toBeLessThanOrEqual(1);
  });

  it('easy has a larger obstacle gap multiplier than hard (sparser obstacles)', () => {
    expect(DIFFICULTY_SETTINGS.easy.obstacleGapMultiplier).toBeGreaterThan(DIFFICULTY_SETTINGS.hard.obstacleGapMultiplier);
  });

  it('easy damages the car less per hit than hard', () => {
    expect(DIFFICULTY_SETTINGS.easy.collisionDamageMultiplier).toBeLessThan(DIFFICULTY_SETTINGS.hard.collisionDamageMultiplier);
  });

  it('easy burns fuel slower than hard', () => {
    expect(DIFFICULTY_SETTINGS.easy.fuelConsumptionMultiplier).toBeLessThan(DIFFICULTY_SETTINGS.hard.fuelConsumptionMultiplier);
  });
});

describe('cycleDifficulty', () => {
  it('moves forward and wraps around from hard back to easy', () => {
    expect(cycleDifficulty('easy', 1)).toBe('medium');
    expect(cycleDifficulty('medium', 1)).toBe('hard');
    expect(cycleDifficulty('hard', 1)).toBe('easy');
  });

  it('moves backward and wraps around from easy back to hard', () => {
    expect(cycleDifficulty('easy', -1)).toBe('hard');
    expect(cycleDifficulty('hard', -1)).toBe('medium');
  });

  it('covers every difficulty exactly once over a full cycle', () => {
    let current = DIFFICULTIES[0];
    const seen = new Set([current]);
    for (let i = 0; i < DIFFICULTIES.length - 1; i++) {
      current = cycleDifficulty(current, 1);
      seen.add(current);
    }
    expect(seen.size).toBe(DIFFICULTIES.length);
  });
});
