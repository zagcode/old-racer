import type { Strings } from './i18n';

export interface HudSpec {
  strings: Strings;
  speedKmh: number;
  distanceM: number;
  showIntro: boolean;
  surfaceName: string;
  /** True for a couple seconds right after the track surface changes, to draw attention to it. */
  surfaceHighlighted: boolean;
  /** 0..100, drains with distance; the race ends when it hits 0. */
  fuel: number;
  /** 0..100, fills up with collisions; the race ends when it hits 100. */
  damage: number;
}

/** Green when healthy, amber in the middle, red near the bad end. `goodness` is 0..1,
 *  where 1 is "as good as it gets" (full tank / undamaged). */
function levelColor(goodness: number): string {
  if (goodness > 0.5) return '#7bffb0';
  if (goodness > 0.25) return '#ffe36a';
  return '#ff6b6b';
}

function drawBar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  frac: number,
  color: string,
): void {
  ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = color;
  ctx.fillRect(x, y, Math.max(0, w * Math.min(1, Math.max(0, frac))), h);
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.4)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
}

export function drawHud(ctx: CanvasRenderingContext2D, width: number, height: number, spec: HudSpec): void {
  const { strings, speedKmh, distanceM, showIntro, surfaceName, surfaceHighlighted, fuel, damage } = spec;

  ctx.textBaseline = 'top';

  // Distance + fuel, top-left.
  ctx.font = 'bold 14px ui-monospace, Consolas, monospace';
  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.fillRect(12, 12, 150, 58);
  ctx.fillStyle = '#f0d060';
  ctx.fillText(`${strings.distanceLabel}  ${Math.floor(distanceM)} m`, 22, 22);
  ctx.font = '10px ui-monospace, Consolas, monospace';
  ctx.fillStyle = '#c9c4d6';
  ctx.fillText(strings.fuelLabel, 22, 42);
  drawBar(ctx, 22, 54, 130, 8, fuel / 100, levelColor(fuel / 100));

  // Speed + damage, top-right.
  const panelW = 150;
  const panelX = width - panelW - 12;
  ctx.font = 'bold 14px ui-monospace, Consolas, monospace';
  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.fillRect(panelX, 12, panelW, 58);
  ctx.fillStyle = '#7bffb0';
  ctx.font = 'bold 22px ui-monospace, Consolas, monospace';
  ctx.fillText(`${Math.floor(speedKmh)}`, panelX + 10, 16);
  ctx.font = 'bold 12px ui-monospace, Consolas, monospace';
  ctx.fillText('km/h', panelX + 90, 24);
  ctx.font = '10px ui-monospace, Consolas, monospace';
  ctx.fillStyle = '#c9c4d6';
  ctx.fillText(strings.damageLabel, panelX + 10, 42);
  drawBar(ctx, panelX + 10, 54, 130, 8, damage / 100, levelColor(1 - damage / 100));

  // Current road surface, top-center; pulses brighter for a couple seconds after it changes.
  const surfacePanelW = 130;
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.fillRect(width / 2 - surfacePanelW / 2, 12, surfacePanelW, 28);
  ctx.fillStyle = surfaceHighlighted ? '#ffe36a' : '#c9c4d6';
  ctx.font = surfaceHighlighted ? 'bold 14px ui-monospace, Consolas, monospace' : '13px ui-monospace, Consolas, monospace';
  ctx.fillText(surfaceName, width / 2, 20);
  ctx.textAlign = 'left';

  // Bottom-left corner, clear of the car (which is always centered at the bottom).
  ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
  ctx.font = '11px ui-monospace, Consolas, monospace';
  ctx.fillText(strings.backHint, 12, height - 18);

  if (!showIntro) return;

  ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
  ctx.fillRect(width / 2 - 190, height / 2 - 50, 380, 100);
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.strokeRect(width / 2 - 190, height / 2 - 50, 380, 100);

  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.font = 'bold 16px ui-monospace, Consolas, monospace';
  ctx.fillText(strings.gameTitle, width / 2, height / 2 - 34);
  ctx.font = '13px ui-monospace, Consolas, monospace';
  ctx.fillText(strings.pedalsHint, width / 2, height / 2 - 8);
  ctx.fillText(strings.steerHint, width / 2, height / 2 + 12);
  ctx.textAlign = 'left';
}
