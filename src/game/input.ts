const TRACKED_KEYS = new Set([
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'Enter',
  'Escape',
]);

/**
 * Reads the keys that drive the car (arrows) and navigate menus (arrows, Enter, Escape).
 * `accelerate`/`brake`/`left`/`right` are level-triggered (true while held), which is
 * what driving physics wants. `consumePressed` is edge-triggered (true once per physical
 * press) for menu navigation, where a held key must not repeat every frame.
 */
export class InputManager {
  private readonly pressed = new Set<string>();
  private readonly consumed = new Set<string>();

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
      this.consumed.delete(e.key);
    };
    // Avoid a key getting stuck "down" if the window loses focus mid-press.
    this.onBlur = () => {
      this.pressed.clear();
      this.consumed.clear();
    };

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

  /** True while any *driving* key (arrows) is held. Deliberately excludes Enter/Escape,
   *  which are menu-only, so starting the game doesn't itself count as "the player is
   *  driving" and prematurely dismiss the on-screen driving instructions. */
  get any(): boolean {
    return this.accelerate || this.brake || this.left || this.right;
  }

  /** True exactly once per physical key-down, until the key is released and pressed again. */
  consumePressed(key: string): boolean {
    if (this.pressed.has(key) && !this.consumed.has(key)) {
      this.consumed.add(key);
      return true;
    }
    return false;
  }
}
