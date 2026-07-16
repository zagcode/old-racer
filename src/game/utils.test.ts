import { describe, expect, it } from 'vitest';
import { clamp, lerp } from './utils';

describe('clamp', () => {
  it('passes through values already inside the range', () => {
    expect(clamp(0.5, 0, 1)).toBe(0.5);
  });

  it('caps values above the max', () => {
    expect(clamp(5, 0, 1)).toBe(1);
  });

  it('floors values below the min', () => {
    expect(clamp(-5, 0, 1)).toBe(0);
  });
});

describe('lerp', () => {
  it('returns a at t=0 and b at t=1', () => {
    expect(lerp(10, 20, 0)).toBe(10);
    expect(lerp(10, 20, 1)).toBe(20);
  });

  it('interpolates linearly in between', () => {
    expect(lerp(0, 10, 0.5)).toBe(5);
  });
});
