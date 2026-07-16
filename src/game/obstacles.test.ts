import { describe, expect, it } from 'vitest';
import { ObstacleField, OBSTACLE_BY_SURFACE } from './obstacles';
import { SURFACES } from './surfaces';

describe('OBSTACLE_BY_SURFACE', () => {
  it('has exactly one obstacle type per surface, and no two surfaces share the same obstacle', () => {
    const surfaceIds = SURFACES.map((s) => s.id);
    const obstacleTypes = surfaceIds.map((id) => OBSTACLE_BY_SURFACE[id]);
    expect(new Set(obstacleTypes).size).toBe(surfaceIds.length);
  });
});

describe('ObstacleField', () => {
  // Deterministic: gap = (180 + 0.5*(420-180)) * gapMultiplier = 300 * gapMultiplier;
  // lateralOffset = (0.5*2 - 1) * 0.75 = 0.
  const fixedRng = () => 0.5;

  it('spawns nothing before the first gap is reached', () => {
    const field = new ObstacleField(1, fixedRng);
    field.update(100, 'asphalt');
    expect(field.getVisible(0, 2000)).toHaveLength(0);
  });

  it('spawns an obstacle matching the current surface once the gap distance is reached', () => {
    const field = new ObstacleField(1, fixedRng);
    field.update(300, 'asphalt');
    const visible = field.getVisible(0, 2000);
    expect(visible).toHaveLength(1);
    expect(visible[0].type).toBe(OBSTACLE_BY_SURFACE.asphalt);
  });

  it('a later surface change only affects obstacles spawned afterwards', () => {
    const field = new ObstacleField(1, fixedRng);
    field.update(300, 'asphalt');
    field.update(600, 'ice');
    const visible = field.getVisible(0, 2000);
    expect(visible.map((o) => o.type).sort()).toEqual([OBSTACLE_BY_SURFACE.asphalt, OBSTACLE_BY_SURFACE.ice].sort());
  });

  it('a higher gapMultiplier spawns fewer obstacles over the same distance', () => {
    const sparse = new ObstacleField(2, fixedRng);
    const dense = new ObstacleField(0.5, fixedRng);
    sparse.update(1800, 'asphalt');
    dense.update(1800, 'asphalt');
    expect(sparse.getVisible(0, 2000).length).toBeLessThan(dense.getVisible(0, 2000).length);
  });

  it('getVisible only returns obstacles within [distance, distance + drawDistanceUnits]', () => {
    const field = new ObstacleField(1, fixedRng);
    field.update(1200, 'asphalt'); // spawns at 300, 600, 900, 1200
    const visible = field.getVisible(700, 250); // window [700, 950] -> only the one at 900
    expect(visible.map((o) => o.distance)).toEqual([900]);
  });

  it('sorts multiple visible obstacles farthest first (for back-to-front painting)', () => {
    const field = new ObstacleField(1, fixedRng);
    field.update(600, 'asphalt'); // spawns at 300 and 600
    const visible = field.getVisible(0, 2000);
    expect(visible.map((o) => o.distance)).toEqual([600, 300]);
  });

  it('prunes obstacles well behind the player so the field does not grow forever', () => {
    const field = new ObstacleField(1, fixedRng);
    field.update(300, 'asphalt'); // spawns at 300
    field.update(5000, 'asphalt'); // player is now far ahead; 300 is long gone
    expect(field.getVisible(0, 10000).some((o) => o.distance === 300)).toBe(false);
  });

  it('checkCollision detects an obstacle within the window and lateral threshold, and marks it hit', () => {
    const field = new ObstacleField(1, fixedRng);
    field.update(300, 'asphalt');
    const hit = field.checkCollision(300, 0, 20, 0.3);
    expect(hit).not.toBeNull();
    expect(hit?.hit).toBe(true);
  });

  it('does not report a collision when the player is laterally far from the obstacle', () => {
    const field = new ObstacleField(1, fixedRng);
    field.update(300, 'asphalt');
    expect(field.checkCollision(300, 1.0, 20, 0.3)).toBeNull();
  });

  it('does not report a collision outside the trailing window', () => {
    const field = new ObstacleField(1, fixedRng);
    field.update(300, 'asphalt');
    expect(field.checkCollision(400, 0, 20, 0.3)).toBeNull(); // 400-300=100 > window(20)
  });

  it('does not retrigger a collision with an already-hit obstacle', () => {
    const field = new ObstacleField(1, fixedRng);
    field.update(300, 'asphalt');
    expect(field.checkCollision(300, 0, 20, 0.3)).not.toBeNull();
    expect(field.checkCollision(305, 0, 20, 0.3)).toBeNull();
  });

  describe('spawn lookahead', () => {
    // Regression: without a lookahead, an obstacle's spawn distance is always <= the
    // player's distance the instant it's created, so it can never be "still ahead" and
    // never actually renders before being reached. This is the exact bug a manual
    // browser check caught: obstacles never appeared on screen at all.
    it('without a lookahead, an obstacle never appears in getVisible even long after its spawn point', () => {
      const field = new ObstacleField(1, fixedRng);
      field.update(100, 'asphalt'); // default lookahead 0; spawn point at 300 is still ahead, not yet due
      field.update(350, 'asphalt'); // now past 300, but it should have spawned *before* this to be dodge-able
      expect(field.getVisible(350, 1200)).toHaveLength(0);
    });

    it('with a lookahead, obstacles are spawned into view well before the player reaches them', () => {
      const field = new ObstacleField(1, fixedRng);
      field.update(100, 'asphalt', 1200); // player far from 300, but within the 1200 lookahead
      const visible = field.getVisible(100, 1200);
      expect(visible.length).toBeGreaterThan(0);
      expect(visible.every((o) => o.distance >= 100)).toBe(true);
    });
  });
});
