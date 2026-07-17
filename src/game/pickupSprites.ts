import type { PickupCategory, PickupTier } from './pickups';

const SPRITE_SCALE = 0.85;
/** Bigger tiers read as more valuable at a glance. */
const TIER_SIZE: Record<PickupTier, number> = { small: 0.75, medium: 1, large: 1.3 };

interface BodyColors {
  top: string;
  bottom: string;
}

/** Normal palette for small/medium tiers — matches each category's usual look. */
const NORMAL_FUEL_COLORS: BodyColors = { top: '#ffd23f', bottom: '#e0932a' };
const NORMAL_METAL_COLORS: BodyColors = { top: '#e3e6ea', bottom: '#9096a1' };
/** The rare, 50%-tier pickups are gold regardless of category. */
const GOLD_COLORS: BodyColors = { top: '#fff3b8', bottom: '#c9971f' };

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
function drawFuelCan(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number, colors: BodyColors): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * SPRITE_SCALE, scale * SPRITE_SCALE);

  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.beginPath();
  ctx.ellipse(0, 4, 20, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  const body = ctx.createLinearGradient(0, -34, 0, 4);
  body.addColorStop(0, colors.top);
  body.addColorStop(1, colors.bottom);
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
function drawWrench(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number, colors: BodyColors): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.5);
  ctx.scale(scale * SPRITE_SCALE, scale * SPRITE_SCALE);

  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.beginPath();
  ctx.ellipse(0, 40, 18, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  const metal = ctx.createLinearGradient(-18, 0, 18, 0);
  metal.addColorStop(0, colors.top);
  metal.addColorStop(1, colors.bottom);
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

/**
 * Draws the pickup for `category`/`tier` at the given screen position and scale.
 * Rarity reads at a glance: small (10%) is the plain, everyday item; medium (25%)
 * gets a soft glow around it; large (50%) is solid gold, with a stronger golden glow.
 */
export function drawPickup(
  ctx: CanvasRenderingContext2D,
  category: PickupCategory,
  tier: PickupTier,
  x: number,
  y: number,
  scale: number,
): void {
  const finalScale = scale * TIER_SIZE[tier];

  if (tier === 'medium') {
    const glowColor = category === 'fuel' ? 'rgba(255, 220, 120, 0.4)' : 'rgba(200, 220, 255, 0.4)';
    drawGlow(ctx, x, y, 42 * scale, glowColor);
  } else if (tier === 'large') {
    drawGlow(ctx, x, y, 58 * scale, 'rgba(255, 215, 90, 0.6)');
  }

  let colors = category === 'fuel' ? NORMAL_FUEL_COLORS : NORMAL_METAL_COLORS;
  if (tier === 'large') colors = GOLD_COLORS;

  if (category === 'fuel') {
    drawFuelCan(ctx, x, y, finalScale, colors);
  } else {
    drawWrench(ctx, x, y, finalScale, colors);
  }
}
