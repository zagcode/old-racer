/** Preloaded once at module load; every screen that wants it just reads the current
 *  value — `null` until the browser finishes loading it, then the ready `<img>`. */
function loadImage(src: string): { get(): HTMLImageElement | null } {
  const img = new Image();
  let loaded = false;
  img.onload = () => {
    loaded = true;
  };
  img.src = src;
  return { get: () => (loaded ? img : null) };
}

const menuArt = loadImage('/old-racer-art.png');

/** The "OLD RACER" wall-of-steering-wheels artwork used behind the menu, the
 *  racer/car select screen, and the game-over screen. Returns null until it's
 *  loaded, so callers should have a fallback for the first frame or two. */
export function getMenuArt(): HTMLImageElement | null {
  return menuArt.get();
}
