import type { PickupCategory, PickupTier } from './pickups';

const SPRITE_SCALE = 0.85;
/** Bigger tiers read as more valuable at a glance. */
const TIER_SIZE: Record<PickupTier, number> = { small: 0.75, medium: 1, large: 1.3 };

function drawGlow(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number, color: string): void {
  const glow = ctx.createRadialGradient(x, y, 0, x, y, radius);
  glow.addColorStop(0, color);
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

/** A bright jerry can — deliberately reads as "good" next to the earthy obstacles. */
function drawFuelCan(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * SPRITE_SCALE, scale * SPRITE_SCALE);

  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.beginPath();
  ctx.ellipse(0, 4, 20, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  const body = ctx.createLinearGradient(0, -34, 0, 4);
  body.addColorStop(0, '#ffd23f');
  body.addColorStop(1, '#e0932a');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.roundRect(-16, -34, 32, 38, 5);
  ctx.fill();

  ctx.strokeStyle = '#8a5a1a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-8, -34);
  ctx.quadraticCurveTo(0, -44, 8, -34);
  ctx.stroke();

  ctx.fillStyle = '#8a5a1a';
  ctx.fillRect(6, -40, 7, 10);

  ctx.fillStyle = '#c0272c';
  ctx.beginPath();
  ctx.moveTo(0, -22);
  ctx.quadraticCurveTo(7, -10, 0, -4);
  ctx.quadraticCurveTo(-7, -10, 0, -22);
  ctx.fill();

  ctx.restore();
}

/** A wheel wrench — the repair-kit pickup that patches up collision damage. */
function drawWrench(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.5);
  ctx.scale(scale * SPRITE_SCALE, scale * SPRITE_SCALE);

  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.beginPath();
  ctx.ellipse(0, 40, 18, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  const metal = ctx.createLinearGradient(-18, 0, 18, 0);
  metal.addColorStop(0, '#e3e6ea');
  metal.addColorStop(1, '#9096a1');
  ctx.fillStyle = metal;

  // Handle.
  ctx.beginPath();
  ctx.roundRect(-6, -24, 12, 52, 4);
  ctx.fill();

  // Open-end jaw at the top.
  ctx.beginPath();
  ctx.moveTo(-13, -24);
  ctx.lineTo(13, -24);
  ctx.lineTo(13, -38);
  ctx.quadraticCurveTo(13, -44, 6, -44);
  ctx.lineTo(6, -36);
  ctx.lineTo(-6, -36);
  ctx.lineTo(-6, -44);
  ctx.quadraticCurveTo(-13, -44, -13, -38);
  ctx.closePath();
  ctx.fill();

  // Box-end ring at the bottom.
  ctx.beginPath();
  ctx.arc(0, 30, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a4e55';
  ctx.beginPath();
  ctx.arc(0, 30, 6, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/** Draws the pickup for `category`/`tier` at the given screen position and scale. */
export function drawPickup(
  ctx: CanvasRenderingContext2D,
  category: PickupCategory,
  tier: PickupTier,
  x: number,
  y: number,
  scale: number,
): void {
  const finalScale = scale * TIER_SIZE[tier];

  if (tier === 'large') {
    const glowColor = category === 'fuel' ? 'rgba(255, 210, 80, 0.5)' : 'rgba(190, 220, 255, 0.5)';
    drawGlow(ctx, x, y, 55 * scale, glowColor);
  }

  if (category === 'fuel') {
    drawFuelCan(ctx, x, y, finalScale);
  } else {
    drawWrench(ctx, x, y, finalScale);
  }
}
