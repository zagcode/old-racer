import type { CarBodyColors } from './car';

function drawSmokePuff(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number, alpha: number): void {
  ctx.fillStyle = `rgba(180, 180, 190, ${alpha})`;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * The player's car, wrecked: flat tires, a dulled/cracked body, and a few smoke
 * puffs drifting up from the engine. Used on the game-over screen only.
 */
export function drawWreckedCar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  bodyColors: CarBodyColors,
  nowMs: number,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.05);
  ctx.scale(scale, scale);

  // Ground shadow.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 6, 66, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  // Flat tires: squashed and splayed instead of round.
  ctx.fillStyle = '#1a1a1f';
  ctx.beginPath();
  ctx.ellipse(-50, 3, 19, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(48, 3, 19, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Body: same silhouette as the healthy car, dulled down.
  const body = ctx.createLinearGradient(0, -120, 0, 4);
  body.addColorStop(0, bodyColors.top);
  body.addColorStop(1, bodyColors.bottom);
  ctx.globalAlpha = 0.7;
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(-50, 4);
  ctx.lineTo(50, 4);
  ctx.lineTo(40, -70);
  ctx.quadraticCurveTo(36, -96, 20, -100);
  ctx.lineTo(-20, -100);
  ctx.quadraticCurveTo(-36, -96, -40, -70);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;

  // Cracked rear windshield.
  const glass = ctx.createLinearGradient(0, -98, 0, -68);
  glass.addColorStop(0, '#173047');
  glass.addColorStop(1, '#3a6a8f');
  ctx.fillStyle = glass;
  ctx.beginPath();
  ctx.moveTo(-16, -98);
  ctx.lineTo(16, -98);
  ctx.lineTo(24, -70);
  ctx.lineTo(-24, -70);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-10, -96);
  ctx.lineTo(4, -84);
  ctx.lineTo(-6, -74);
  ctx.lineTo(10, -70);
  ctx.stroke();

  // Dented rear bumper.
  ctx.fillStyle = '#26262b';
  ctx.fillRect(-50, 0, 100, 8);

  ctx.restore();

  // Smoke, drawn unrotated/unscaled so the puffs always drift straight up.
  const puffCount = 4;
  for (let i = 0; i < puffCount; i++) {
    const cycle = (nowMs / 900 + i / puffCount) % 1;
    const puffY = y - 100 * scale - cycle * 90;
    const puffX = x + Math.sin(cycle * Math.PI * 2 + i) * 10;
    const radius = (10 + cycle * 18) * scale;
    const alpha = 0.5 * (1 - cycle);
    drawSmokePuff(ctx, puffX, puffY, radius, alpha);
  }
}
