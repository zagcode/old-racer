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
  // Deterministic: gap = (350 + 0.5*(700-350)) * gapMultiplier = 525 * gapMultiplier;
  // lateralOffset = (0.5*2 - 1) * 0.75 = 0.
  const fixedRng = () => 0.5;

  it('spawns nothing before the first gap is reached', () => {
    const field = new ObstacleField(1, fixedRng);
    field.update(100, 'asphalt');
    expect(field.getVisible(0, 2000)).toHaveLength(0);
  });

  it('spawns an obstacle matching the current surface once the gap distance is reached', () => {
    const field = new ObstacleField(1, fixedRng);
    field.update(525, 'asphalt');
    const visible = field.getVisible(0, 2000);
    expect(visible).toHaveLength(1);
    expect(visible[0].type).toBe(OBSTACLE_BY_SURFACE.asphalt);
  });

  it('a later surface change only affects obstacles spawned afterwards', () => {
    const field = new ObstacleField(1, fixedRng);
    field.update(525, 'asphalt');
    expect(field.getVisible(0, 2000)[0].type).toBe(OBSTACLE_BY_SURFACE.asphalt);
    field.update(1050, 'ice');
    expect(field.getVisible(1050, 2000)[0].type).toBe(OBSTACLE_BY_SURFACE.ice);
  });

  it('a higher gapMultiplier spawns fewer obstacles over the same distance', () => {
    // Small `distance` + generous lookahead pre-spawns everything without pruning
    // anything (pruning is relative to `distance`, not to the lookahead).
    const sparse = new ObstacleField(2, fixedRng);
    const dense = new ObstacleField(0.5, fixedRng);
    sparse.update(100, 'asphalt', 3000);
    dense.update(100, 'asphalt', 3000);
    expect(sparse.getVisible(100, 3000).length).toBeLessThan(dense.getVisible(100, 3000).length);
  });

  it('getVisible only returns obstacles within [distance, distance + drawDistanceUnits]', () => {
    const field = new ObstacleField(1, fixedRng);
    field.update(100, 'asphalt', 2100); // pre-spawns at 525, 1050, 1575, 2100; distance stays 100, so nothing is pruned
    const visible = field.getVisible(1300, 300); // window [1300, 1600] -> only the one at 1575
    expect(visible.map((o) => o.distance)).toEqual([1575]);
  });

  it('sorts multiple visible obstacles farthest first (for back-to-front painting)', () => {
    const field = new ObstacleField(1, fixedRng);
    field.update(100, 'asphalt', 1050); // pre-spawns at 525 and 1050; distance stays 100, so nothing is pruned
    const visible = field.getVisible(100, 2000);
    expect(visible.map((o) => o.distance)).toEqual([1050, 525]);
  });

  it('prunes obstacles well behind the player so the field does not grow forever', () => {
    const field = new ObstacleField(1, fixedRng);
    field.update(525, 'asphalt'); // spawns at 525
    field.update(5000, 'asphalt'); // player is now far ahead; 525 is long gone
    expect(field.getVisible(0, 10000).some((o) => o.distance === 525)).toBe(false);
  });

  it('checkCollision detects an obstacle crossed this frame, within the lateral threshold, and marks it hit', () => {
    const field = new ObstacleField(1, fixedRng);
    field.update(525, 'asphalt');
    const hit = field.checkCollision(520, 525, 0, 0.3); // player moved from 520 to 525 this frame, crossing it
    expect(hit).not.toBeNull();
    expect(hit?.hit).toBe(true);
  });

  it('does not report a collision when the player is laterally far from the obstacle at the crossing frame', () => {
    const field = new ObstacleField(1, fixedRng);
    field.update(525, 'asphalt');
    expect(field.checkCollision(520, 525, 1.0, 0.3)).toBeNull();
  });

  it('does not report a collision before the obstacle has actually been reached', () => {
    const field = new ObstacleField(1, fixedRng);
    field.update(525, 'asphalt');
    expect(field.checkCollision(500, 520, 0, 0.3)).toBeNull(); // 525 is still ahead this frame
  });

  it('cannot retroactively hit an obstacle by steering into its lane after already passing it', () => {
    // Regression: an earlier trailing-window design let the player cross an obstacle
    // off-center (a clean dodge), then steer into its old lane a few frames later and
    // still take damage, even though the obstacle had visually scrolled past by then.
    const field = new ObstacleField(1, fixedRng);
    field.update(525, 'asphalt');
    expect(field.checkCollision(520, 525, 1.0, 0.3)).toBeNull(); // crosses it, dodged (far off to the side)
    expect(field.checkCollision(525, 540, 0, 0.3)).toBeNull(); // steers back to center well after passing — must not hit
  });

  it('does not retrigger a collision with an already-hit obstacle', () => {
    const field = new ObstacleField(1, fixedRng);
    field.update(525, 'asphalt');
    expect(field.checkCollision(520, 525, 0, 0.3)).not.toBeNull();
    expect(field.checkCollision(525, 530, 0, 0.3)).toBeNull();
  });

  describe('spawn lookahead', () => {
    // Regression: without a lookahead, an obstacle's spawn distance is always <= the
    // player's distance the instant it's created, so it can never be "still ahead" and
    // never actually renders before being reached. This is the exact bug a manual
    // browser check caught: obstacles never appeared on screen at all.
    it('without a lookahead, an obstacle never appears in getVisible even long after its spawn point', () => {
      const field = new ObstacleField(1, fixedRng);
      field.update(100, 'asphalt'); // default lookahead 0; spawn point at 525 is still ahead, not yet due
      field.update(600, 'asphalt'); // now past 525, but it should have spawned *before* this to be dodge-able
      expect(field.getVisible(600, 1200)).toHaveLength(0);
    });

    it('with a lookahead, obstacles are spawned into view well before the player reaches them', () => {
      const field = new ObstacleField(1, fixedRng);
      field.update(100, 'asphalt', 1200); // player far from 525, but within the 1200 lookahead
      const visible = field.getVisible(100, 1200);
      expect(visible.length).toBeGreaterThan(0);
      expect(visible.every((o) => o.distance >= 100)).toBe(true);
    });
  });

  describe('behind-fade rendering margin', () => {
    // Regression: an obstacle used to vanish from getVisible the instant the player's
    // distance passed it, so it popped out of view a frame before ever visually
    // reaching the car. A small trailing margin keeps it visible (see scene.ts's
    // BEHIND_FADE_UNITS) so there's a "right here" moment before it's gone.
    it('without a margin, a just-passed obstacle is not visible', () => {
      const field = new ObstacleField(1, fixedRng);
      field.update(525, 'asphalt');
      expect(field.getVisible(535, 1200)).toHaveLength(0);
    });

    it('with a margin, a just-passed obstacle remains visible for a bit', () => {
      const field = new ObstacleField(1, fixedRng);
      field.update(525, 'asphalt');
      expect(field.getVisible(535, 1200, 40)).toHaveLength(1);
    });
  });
});
