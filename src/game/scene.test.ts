import { describe, expect, it } from 'vitest';
import { BEHIND_FADE_UNITS, roadPerspectiveAt, worldToScreen } from './scene';

describe('roadPerspectiveAt', () => {
  it('the road is narrower near the horizon (t=0) than at the bottom of the screen (t=1)', () => {
    const near = roadPerspectiveAt(0, 800, 0, 0);
    const far = roadPerspectiveAt(1, 800, 0, 0);
    expect(near.roadHalfWidth).toBeLessThan(far.roadHalfWidth);
  });

  it('is centered with no curve and no player offset', () => {
    const { centerX } = roadPerspectiveAt(1, 800, 0, 0);
    expect(centerX).toBeCloseTo(400);
  });

  it('a curve shifts the center in the distance, but resolves to straight right at the bottom', () => {
    const atBottom = roadPerspectiveAt(1, 800, 1, 0);
    const atMid = roadPerspectiveAt(0.5, 800, 1, 0);
    expect(atBottom.centerX).toBeCloseTo(400);
    expect(atMid.centerX).toBeGreaterThan(400);
  });

  it('a positive player offset shifts the road center the opposite way (car moving right)', () => {
    const { centerX } = roadPerspectiveAt(1, 800, 0, 0.5);
    expect(centerX).toBeLessThan(400);
  });
});

describe('worldToScreen', () => {
  const base = {
    width: 800,
    height: 600,
    horizonY: 250,
    curve: 0,
    playerOffset: 0,
    lateralOffset: 0,
    drawDistanceUnits: 1000,
  };

  it('is not visible once further behind the player than BEHIND_FADE_UNITS', () => {
    expect(worldToScreen({ ...base, deltaDistance: -(BEHIND_FADE_UNITS + 1) }).visible).toBe(false);
  });

  it('is not visible beyond the draw distance', () => {
    expect(worldToScreen({ ...base, deltaDistance: 1001 }).visible).toBe(false);
  });

  it('sits at the bottom of the screen at full scale right at the player, fully opaque', () => {
    const result = worldToScreen({ ...base, deltaDistance: 0 });
    expect(result.visible).toBe(true);
    expect(result.y).toBeCloseTo(600);
    expect(result.scale).toBeCloseTo(1);
    expect(result.alpha).toBeCloseTo(1);
  });

  it('lingers pinned at the bottom of the screen for a bit just after being passed, fading out', () => {
    // Regression: without this trailing margin, an obstacle/pickup vanished the
    // instant it was reached, a frame before it could ever look "hit"/"collected".
    const justPassed = worldToScreen({ ...base, deltaDistance: -1 });
    expect(justPassed.visible).toBe(true);
    expect(justPassed.y).toBeCloseTo(600); // still pinned at the bottom, not below it
    expect(justPassed.alpha).toBeLessThan(1);
    expect(justPassed.alpha).toBeGreaterThan(0);

    const aboutToVanish = worldToScreen({ ...base, deltaDistance: -(BEHIND_FADE_UNITS - 1) });
    expect(aboutToVanish.alpha).toBeLessThan(justPassed.alpha);
  });

  it('sits near the horizon, at a small scale, at the far edge of the draw distance', () => {
    const result = worldToScreen({ ...base, deltaDistance: 1000 });
    expect(result.visible).toBe(true);
    expect(result.y).toBeCloseTo(250);
    expect(result.scale).toBeLessThan(0.1);
  });

  it('a positive lateralOffset places the object to the right of the road center', () => {
    const center = worldToScreen({ ...base, deltaDistance: 0, lateralOffset: 0 });
    const right = worldToScreen({ ...base, deltaDistance: 0, lateralOffset: 0.5 });
    expect(right.x).toBeGreaterThan(center.x);
  });
});
