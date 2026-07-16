import { afterEach, describe, expect, it } from 'vitest';
import { InputManager } from './input';

let input: InputManager;

afterEach(() => {
  input.dispose();
});

function press(key: string): void {
  window.dispatchEvent(new KeyboardEvent('keydown', { key }));
}

function release(key: string): void {
  window.dispatchEvent(new KeyboardEvent('keyup', { key }));
}

describe('InputManager', () => {
  it('starts with nothing pressed', () => {
    input = new InputManager();
    expect(input.accelerate).toBe(false);
    expect(input.brake).toBe(false);
    expect(input.left).toBe(false);
    expect(input.right).toBe(false);
    expect(input.any).toBe(false);
  });

  it('maps ArrowUp to accelerate', () => {
    input = new InputManager();
    press('ArrowUp');
    expect(input.accelerate).toBe(true);
    release('ArrowUp');
    expect(input.accelerate).toBe(false);
  });

  it('maps ArrowDown to brake', () => {
    input = new InputManager();
    press('ArrowDown');
    expect(input.brake).toBe(true);
    release('ArrowDown');
    expect(input.brake).toBe(false);
  });

  it('maps ArrowLeft and ArrowRight to steering', () => {
    input = new InputManager();
    press('ArrowLeft');
    expect(input.left).toBe(true);
    expect(input.right).toBe(false);
    release('ArrowLeft');

    press('ArrowRight');
    expect(input.right).toBe(true);
    expect(input.left).toBe(false);
    release('ArrowRight');
  });

  it('supports holding multiple keys at once', () => {
    input = new InputManager();
    press('ArrowUp');
    press('ArrowRight');
    expect(input.accelerate).toBe(true);
    expect(input.right).toBe(true);
    expect(input.any).toBe(true);
  });

  it('ignores keys that do not drive the car', () => {
    input = new InputManager();
    press('a');
    press('Escape');
    expect(input.any).toBe(false);
  });

  it('prevents default browser behavior for tracked keys only', () => {
    input = new InputManager();
    const tracked = new KeyboardEvent('keydown', { key: 'ArrowUp', cancelable: true });
    window.dispatchEvent(tracked);
    expect(tracked.defaultPrevented).toBe(true);

    const untracked = new KeyboardEvent('keydown', { key: 'a', cancelable: true });
    window.dispatchEvent(untracked);
    expect(untracked.defaultPrevented).toBe(false);
  });

  it('clears every pressed key when the window loses focus', () => {
    input = new InputManager();
    press('ArrowUp');
    press('ArrowLeft');
    expect(input.any).toBe(true);

    window.dispatchEvent(new Event('blur'));

    expect(input.accelerate).toBe(false);
    expect(input.left).toBe(false);
    expect(input.any).toBe(false);
  });

  it('stops reacting to keys once disposed', () => {
    input = new InputManager();
    input.dispose();
    press('ArrowUp');
    expect(input.accelerate).toBe(false);
  });
});
