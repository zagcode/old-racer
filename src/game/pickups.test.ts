import { describe, expect, it } from 'vitest';
import { PickupField } from './pickups';

describe('PickupField', () => {
  // Deterministic: gap = 700 + 0.5*(1400-700) = 1050; lateralOffset = (0.5*2-1)*0.7 = 0.
  // Tier roll: rng()*100 = 50 -> falls in the 'medium' bucket (55..90). Category roll:
  // 0.5 is not < 0.5, so pickCategory returns 'repair'.
  const fixedRng = () => 0.5;

  it('spawns nothing before the first gap is reached', () => {
    const field = new PickupField(fixedRng);
    field.update(500);
    expect(field.getVisible(0, 2000)).toHaveLength(0);
  });

  it('spawns a pickup once the gap distance is reached, with a tier and category', () => {
    const field = new PickupField(fixedRng);
    field.update(1050);
    const visible = field.getVisible(0, 2000);
    expect(visible).toHaveLength(1);
    expect(['fuel', 'repair']).toContain(visible[0].category);
    expect(['small', 'medium', 'large']).toContain(visible[0].tier);
    expect(visible[0].amount).toBeGreaterThan(0);
  });

  it('without a lookahead, a pickup never appears in getVisible after the player already passed its spawn point', () => {
    const field = new PickupField(fixedRng);
    field.update(500); // default lookahead 0; 1050 is still ahead, not yet due
    field.update(1200); // now past 1050, but it should have spawned *before* this to be collectible
    expect(field.getVisible(1200, 1200)).toHaveLength(0);
  });

  it('with a lookahead, pickups are spawned into view before the player reaches them', () => {
    const field = new PickupField(fixedRng);
    field.update(500, 1200); // player far from 1050, but within the 1200 lookahead
    const visible = field.getVisible(500, 1200);
    expect(visible.length).toBeGreaterThan(0);
    expect(visible.every((p) => p.distance >= 500)).toBe(true);
  });

  it('checkCollected detects a pickup crossed this frame, within the lateral threshold, and marks it collected', () => {
    const field = new PickupField(fixedRng);
    field.update(1050);
    const collected = field.checkCollected(1045, 1050, 0, 0.3); // player moved from 1045 to 1050 this frame
    expect(collected).not.toBeNull();
    expect(collected?.collected).toBe(true);
  });

  it('a collected pickup no longer appears in getVisible, even within the behind-fade margin', () => {
    const field = new PickupField(fixedRng);
    field.update(1050);
    expect(field.checkCollected(1045, 1050, 0, 0.3)).not.toBeNull();
    expect(field.getVisible(1050, 1200, 40)).toHaveLength(0);
  });

  it('cannot retroactively collect a pickup by steering into its lane after already passing it', () => {
    // Regression: an earlier trailing-window design let the player cross a pickup
    // off-center (missing it), then steer into its old lane a few frames later and
    // still collect it, even though it had visually scrolled past by then.
    const field = new PickupField(fixedRng);
    field.update(1050);
    expect(field.checkCollected(1045, 1050, 1.0, 0.3)).toBeNull(); // crosses it, misses (far off to the side)
    expect(field.checkCollected(1050, 1065, 0, 0.3)).toBeNull(); // steers back to center well after passing — must not collect
  });

  it('an uncollected, just-passed pickup remains visible within the behind-fade margin', () => {
    // Regression: without this margin, a pickup vanished the instant it was passed,
    // a frame before it could ever look "collected" — see scene.ts's BEHIND_FADE_UNITS.
    const field = new PickupField(fixedRng);
    field.update(1050);
    expect(field.getVisible(1060, 1200)).toHaveLength(0);
    expect(field.getVisible(1060, 1200, 40)).toHaveLength(1);
  });

  it('does not report a collection when the player is laterally far from the pickup at the crossing frame', () => {
    const field = new PickupField(fixedRng);
    field.update(1050);
    expect(field.checkCollected(1045, 1050, 1.0, 0.3)).toBeNull();
  });

  it('does not retrigger a collection with an already-collected pickup', () => {
    const field = new PickupField(fixedRng);
    field.update(1050);
    expect(field.checkCollected(1045, 1050, 0, 0.3)).not.toBeNull();
    expect(field.checkCollected(1050, 1055, 0, 0.3)).toBeNull();
  });

  /** Walks `distance` forward in small steps (like real gameplay) so nothing spawned
   *  along the way gets pruned before it's had a chance to be observed via getVisible. */
  function collectAllSeen(rng: () => number, totalDistance: number, step: number) {
    const field = new PickupField(rng);
    const seenByDistance = new Map<number, { category: string; tier: string }>();
    for (let d = step; d <= totalDistance; d += step) {
      field.update(d, 1200);
      for (const p of field.getVisible(d, 1200)) {
        seenByDistance.set(p.distance, { category: p.category, tier: p.tier });
      }
    }
    return Array.from(seenByDistance.values());
  }

  it('produces both fuel and repair pickups over many spawns (category is randomized)', () => {
    let seed = 0;
    const cyclingRng = () => {
      seed = (seed + 0.37) % 1;
      return seed;
    };
    const seen = collectAllSeen(cyclingRng, 50000, 300);
    const categories = new Set(seen.map((p) => p.category));
    expect(categories.has('fuel')).toBe(true);
    expect(categories.has('repair')).toBe(true);
  });

  it('produces every tier over many spawns, with large being rarer than small', () => {
    let seed = 0;
    const cyclingRng = () => {
      seed = (seed + 0.13) % 1;
      return seed;
    };
    const seen = collectAllSeen(cyclingRng, 50000, 300);
    const smallCount = seen.filter((p) => p.tier === 'small').length;
    const largeCount = seen.filter((p) => p.tier === 'large').length;
    expect(smallCount).toBeGreaterThan(0);
    expect(largeCount).toBeGreaterThan(0);
    expect(largeCount).toBeLessThan(smallCount);
  });
});
