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

  it('"any" only reflects driving keys, not Enter/Escape', () => {
    // Regression: Enter starts the game from the menu; if `any` counted it, the
    // on-screen driving instructions would be dismissed before the player ever
    // touched the arrow keys.
    input = new InputManager();
    press('Enter');
    press('Escape');
    expect(input.any).toBe(false);

    press('ArrowUp');
    expect(input.any).toBe(true);
  });

  it('ignores keys with no meaning to the game', () => {
    input = new InputManager();
    press('a');
    press('Tab');
    expect(input.any).toBe(false);
  });

  it('tracks Enter and Escape for menu/back-to-menu navigation', () => {
    input = new InputManager();
    press('Enter');
    expect(input.consumePressed('Enter')).toBe(true);
    release('Enter');

    press('Escape');
    expect(input.consumePressed('Escape')).toBe(true);
    release('Escape');
  });

  describe('consumePressed', () => {
    it('fires once per physical press and stays false while the key is held', () => {
      input = new InputManager();
      press('Enter');
      expect(input.consumePressed('Enter')).toBe(true);
      expect(input.consumePressed('Enter')).toBe(false);
      expect(input.consumePressed('Enter')).toBe(false);
    });

    it('fires again after the key is released and pressed a second time', () => {
      input = new InputManager();
      press('Enter');
      expect(input.consumePressed('Enter')).toBe(true);
      release('Enter');
      press('Enter');
      expect(input.consumePressed('Enter')).toBe(true);
    });

    it('is false for a key that was never pressed', () => {
      input = new InputManager();
      expect(input.consumePressed('Enter')).toBe(false);
    });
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
