import { describe, expect, it } from 'vitest';
import { Track } from './track';

describe('Track', () => {
  it('stays straight (curve stays at 0) when every segment picked is a straight', () => {
    const track = new Track(() => 0); // always picks SEGMENT_KINDS[0], a straight
    for (let i = 0; i < 50; i++) {
      track.update(50, 0.1); // cross several segment boundaries too
    }
    expect(track.curve).toBe(0);
  });

  it('smoothly approaches the curvature of the segment being driven', () => {
    // rng value chosen so Math.floor(rng() * 6) lands on the curve: 0.9 segment
    const track = new Track(() => 0.7);
    let previous = track.curve;
    for (let i = 0; i < 10; i++) {
      track.update(5, 0.05);
      expect(track.curve).toBeGreaterThanOrEqual(previous); // monotonically rising toward target
      previous = track.curve;
    }
    expect(track.curve).toBeGreaterThan(0);
    expect(track.curve).toBeLessThanOrEqual(0.9);
  });

  it('converges close to the target curvature given enough time', () => {
    const track = new Track(() => 0.7);
    for (let i = 0; i < 200; i++) {
      track.update(1, 0.05);
    }
    expect(track.curve).toBeCloseTo(0.9, 1);
  });

  it('never produces a curve outside the -1..1 range, across many random segments', () => {
    const track = new Track(); // default Math.random, exercises every segment kind over time
    for (let i = 0; i < 2000; i++) {
      track.update(30, 0.1);
      expect(track.curve).toBeGreaterThanOrEqual(-1);
      expect(track.curve).toBeLessThanOrEqual(1);
    }
  });
});
