const TRACKED_KEYS = new Set([
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
]);

/** Reads the arrow keys that drive the car: Up accelerates, Down brakes, Left/Right steer. */
export class InputManager {
  private readonly pressed = new Set<string>();

  private readonly onKeyDown: (e: KeyboardEvent) => void;
  private readonly onKeyUp: (e: KeyboardEvent) => void;
  private readonly onBlur: () => void;

  constructor() {
    this.onKeyDown = (e) => {
      if (!TRACKED_KEYS.has(e.key)) return;
      e.preventDefault();
      this.pressed.add(e.key);
    };
    this.onKeyUp = (e) => {
      if (!TRACKED_KEYS.has(e.key)) return;
      e.preventDefault();
      this.pressed.delete(e.key);
    };
    // Avoid a key getting stuck "down" if the window loses focus mid-press.
    this.onBlur = () => this.pressed.clear();

    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onBlur);
  }

  /** Detaches listeners. Call when the InputManager's owner is torn down. */
  dispose(): void {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onBlur);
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
