import { describe, expect, it } from 'vitest';
import { applyDamage, checkGameOver, consumeFuel, refuel, STATUS_MAX } from './raceStatus';

describe('consumeFuel', () => {
  it('drains proportionally to distance travelled', () => {
    const result = consumeFuel(80, 100, 0.1);
    expect(result).toBeCloseTo(70);
  });

  it('never drops below zero', () => {
    expect(consumeFuel(5, 1000, 0.1)).toBe(0);
  });

  it('never exceeds STATUS_MAX (no-op when distanceDelta is zero)', () => {
    expect(consumeFuel(STATUS_MAX, 0, 0.1)).toBe(STATUS_MAX);
  });
});

describe('refuel', () => {
  it('adds the given amount', () => {
    expect(refuel(40, 25)).toBe(65);
  });

  it('caps at STATUS_MAX', () => {
    expect(refuel(90, 50)).toBe(STATUS_MAX);
  });
});

describe('applyDamage', () => {
  it('adds damage', () => {
    expect(applyDamage(10, 25)).toBe(35);
  });

  it('caps at STATUS_MAX', () => {
    expect(applyDamage(90, 50)).toBe(STATUS_MAX);
  });

  it('a negative amount repairs damage (used by repair-kit pickups), never below zero', () => {
    expect(applyDamage(30, -10)).toBe(20);
    expect(applyDamage(5, -50)).toBe(0);
  });
});

describe('checkGameOver', () => {
  it('is null while there is fuel left and the car is not fully damaged', () => {
    expect(checkGameOver(50, 50)).toBeNull();
  });

  it('reports "fuel" when the tank is empty, even if damage is also maxed', () => {
    expect(checkGameOver(0, 0)).toBe('fuel');
    expect(checkGameOver(0, STATUS_MAX)).toBe('fuel');
  });

  it('reports "damage" when damage is maxed and fuel remains', () => {
    expect(checkGameOver(50, STATUS_MAX)).toBe('damage');
  });
});
