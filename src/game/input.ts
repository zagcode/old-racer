const TRACKED_KEYS = new Set([
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
]);

/** Reads the arrow keys that drive the car: Up accelerates, Down brakes, Left/Right steer. */
export class InputManager {
  private pressed = new Set<string>();

  constructor() {
    window.addEventListener('keydown', (e) => {
      if (!TRACKED_KEYS.has(e.key)) return;
      e.preventDefault();
      this.pressed.add(e.key);
    });
    window.addEventListener('keyup', (e) => {
      if (!TRACKED_KEYS.has(e.key)) return;
      e.preventDefault();
      this.pressed.delete(e.key);
    });
    // Avoid a key getting stuck "down" if the window loses focus mid-press.
    window.addEventListener('blur', () => this.pressed.clear());
  }

  get accelerate(): boolean {
    return this.pressed.has('ArrowUp');
  }

  get brake(): boolean {
    return this.pressed.has('ArrowDown');
  }

  get left(): boolean {
    return this.pressed.has('ArrowLeft');
  }

  get right(): boolean {
    return this.pressed.has('ArrowRight');
  }

  get any(): boolean {
    return this.pressed.size > 0;
  }
}
