import { getMenuArt } from './assets';

/** Shared canvas chrome for the start screen, the racer/car select screen, and the
 *  game-over screen. */

/** Scales `img` up to fully cover a `w`x`h` area (cropping the overflow), anchored to
 *  the top so the "OLD RACER" lettering baked into the top of the artwork always
 *  stays fully visible; only the (less important) bottom of the photo gets cropped. */
function drawImageCover(ctx: CanvasRenderingContext2D, img: HTMLImageElement, w: number, h: number): void {
  const scale = Math.max(w / img.width, h / img.height);
  const drawW = img.width * scale;
  const drawH = img.height * scale;
  const offsetX = (w - drawW) / 2;
  ctx.drawImage(img, offsetX, 0, drawW, drawH);
}

const FALLBACK_TOP = '#0d0818';
const FALLBACK_BOTTOM = '#1c1030';

/** The "OLD RACER" wall-of-steering-wheels photo, dimmed so foreground text/pills
 *  stay legible. Falls back to a plain dark gradient for the frame or two before the
 *  image finishes loading. */
export function drawMenuBackground(ctx: CanvasRenderingContext2D, width: number, height: number): void {
  const art = getMenuArt();

  if (art) {
    drawImageCover(ctx, art, width, height);
    // Lighter near the top so the "OLD RACER" sign painted into the photo stays bright
    // and easy to read; darker below, where it needs to compete with UI text/pills.
    const overlay = ctx.createLinearGradient(0, 0, 0, height);
    overlay.addColorStop(0, 'rgba(12, 8, 20, 0.15)');
    overlay.addColorStop(0.22, 'rgba(12, 8, 20, 0.55)');
    overlay.addColorStop(1, 'rgba(12, 8, 20, 0.55)');
    ctx.fillStyle = overlay;
    ctx.fillRect(0, 0, width, height);
  } else {
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, FALLBACK_TOP);
    sky.addColorStop(1, FALLBACK_BOTTOM);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);
  }
}

export interface SelectRowSpec {
  centerX: number;
  y: number;
  label: string;
  options: string[];
  selectedIndex: number;
  focused: boolean;
  nowMs: number;
}

function pillFillColor(selected: boolean, focused: boolean): string {
  if (!selected) return 'rgba(255, 255, 255, 0.08)';
  return focused ? '#f0d060' : '#6b6377';
}

/** A row of pill-shaped options (used for language/difficulty and racer/car), with the
 *  selected pill highlighted and, when focused, blinking side arrows. */
export function drawSelectRow(ctx: CanvasRenderingContext2D, spec: SelectRowSpec): void {
  const { centerX, y, label, options, selectedIndex, focused, nowMs } = spec;
  const optionWidth = 110;
  const optionHeight = 34;
  const gap = 10;
  const rowWidth = options.length * optionWidth + (options.length - 1) * gap;
  const startX = centerX - rowWidth / 2;

  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.font = 'bold 13px ui-monospace, Consolas, monospace';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
  ctx.shadowBlur = 5;
  ctx.fillStyle = focused ? '#ffffff' : '#c9c4d6';
  ctx.fillText(label.toUpperCase(), centerX, y - 26);

  if (focused) {
    const blink = Math.floor(nowMs / 400) % 2 === 0;
    ctx.fillStyle = blink ? '#f0d060' : 'rgba(240, 208, 96, 0.4)';
    ctx.fillText('◀', startX - 18, y + optionHeight / 2 + 5);
    ctx.fillText('▶', startX + rowWidth + 18, y + optionHeight / 2 + 5);
  }
  ctx.shadowBlur = 0;

  options.forEach((option, i) => {
    const x = startX + i * (optionWidth + gap);
    const selected = i === selectedIndex;

    ctx.fillStyle = pillFillColor(selected, focused);
    ctx.fillRect(x, y, optionWidth, optionHeight);

    if (focused && selected) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 1, y + 1, optionWidth - 2, optionHeight - 2);
    }

    ctx.fillStyle = selected ? '#1a1420' : '#c9c4d6';
    ctx.font = selected ? 'bold 14px ui-monospace, Consolas, monospace' : '13px ui-monospace, Consolas, monospace';
    ctx.fillText(option, x + optionWidth / 2, y + optionHeight / 2 + 5);
  });

  ctx.textAlign = 'left';
}
