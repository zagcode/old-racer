/** Shared canvas chrome for the start screen and the racer/car select screen. */

interface WheelConfig {
  xFrac: number;
  yFrac: number;
  radius: number;
  spokeCount: number;
  baseRotation: number;
  spinSpeed: number; // radians per ms
  rimColor: string;
  spokeColor: string;
  alpha: number;
}

// Fixed (not randomized per-frame) so the background is stable, just gently spinning.
const WHEELS: WheelConfig[] = [
  { xFrac: 0.14, yFrac: 0.28, radius: 120, spokeCount: 3, baseRotation: 0.3, spinSpeed: 0.00006, rimColor: '#ff5f6d', spokeColor: '#7a1f27', alpha: 0.16 },
  { xFrac: 0.85, yFrac: 0.22, radius: 150, spokeCount: 4, baseRotation: 1.1, spinSpeed: -0.00004, rimColor: '#4fd1ff', spokeColor: '#1f5a6e', alpha: 0.14 },
  { xFrac: 0.8, yFrac: 0.78, radius: 170, spokeCount: 2, baseRotation: 0.6, spinSpeed: 0.00005, rimColor: '#f0d060', spokeColor: '#6e5a1f', alpha: 0.15 },
  { xFrac: 0.16, yFrac: 0.8, radius: 110, spokeCount: 5, baseRotation: 2.1, spinSpeed: -0.00007, rimColor: '#7bffb0', spokeColor: '#1f6e3f', alpha: 0.16 },
  { xFrac: 0.5, yFrac: 0.5, radius: 230, spokeCount: 3, baseRotation: 0.9, spinSpeed: 0.00003, rimColor: '#c084fc', spokeColor: '#4a2a6f', alpha: 0.1 },
];

interface WheelDrawSpec {
  x: number;
  y: number;
  radius: number;
  rotation: number;
  spokeCount: number;
  rimColor: string;
  spokeColor: string;
  alpha: number;
}

function drawSteeringWheel(ctx: CanvasRenderingContext2D, spec: WheelDrawSpec): void {
  const { x, y, radius, rotation, spokeCount, rimColor, spokeColor, alpha } = spec;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.rotate(rotation);

  ctx.strokeStyle = rimColor;
  ctx.lineWidth = radius * 0.16;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = spokeColor;
  ctx.lineWidth = radius * 0.12;
  for (let i = 0; i < spokeCount; i++) {
    const angle = ((Math.PI * 2) / spokeCount) * i;
    ctx.beginPath();
    ctx.moveTo(Math.cos(angle) * radius * 0.2, Math.sin(angle) * radius * 0.2);
    ctx.lineTo(Math.cos(angle) * radius * 0.88, Math.sin(angle) * radius * 0.88);
    ctx.stroke();
  }

  ctx.fillStyle = rimColor;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.22, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/** Dark gradient sky with several slowly-spinning steering wheels, used by every
 *  pre-race screen so they read as one connected flow. */
export function drawMenuBackground(ctx: CanvasRenderingContext2D, width: number, height: number, nowMs: number): void {
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, '#0d0818');
  sky.addColorStop(1, '#1c1030');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  for (const wheel of WHEELS) {
    drawSteeringWheel(ctx, {
      x: width * wheel.xFrac,
      y: height * wheel.yFrac,
      radius: wheel.radius,
      rotation: wheel.baseRotation + nowMs * wheel.spinSpeed,
      spokeCount: wheel.spokeCount,
      rimColor: wheel.rimColor,
      spokeColor: wheel.spokeColor,
      alpha: wheel.alpha,
    });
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
  ctx.fillStyle = focused ? '#ffffff' : '#9a93a8';
  ctx.fillText(label.toUpperCase(), centerX, y - 26);

  if (focused) {
    const blink = Math.floor(nowMs / 400) % 2 === 0;
    ctx.fillStyle = blink ? '#f0d060' : 'rgba(240, 208, 96, 0.3)';
    ctx.fillText('◀', startX - 18, y + optionHeight / 2 + 5);
    ctx.fillText('▶', startX + rowWidth + 18, y + optionHeight / 2 + 5);
  }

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
