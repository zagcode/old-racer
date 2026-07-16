import type { ObstacleType } from './obstacles';

/** Tunes overall obstacle size relative to the player's car (see car.ts). */
const SPRITE_SCALE = 0.9;

function drawPothole(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * SPRITE_SCALE, scale * SPRITE_SCALE);

  ctx.fillStyle = 'rgba(15, 15, 15, 0.8)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 26, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 18, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawTireStack(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * SPRITE_SCALE, scale * SPRITE_SCALE);

  const tire = (dx: number, dy: number, r: number) => {
    ctx.fillStyle = '#1a1a1f';
    ctx.beginPath();
    ctx.ellipse(dx, dy, r, r * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3a3a42';
    ctx.beginPath();
    ctx.ellipse(dx, dy, r * 0.48, r * 0.26, 0, 0, Math.PI * 2);
    ctx.fill();
  };
  tire(-14, 6, 16);
  tire(14, 6, 16);
  tire(0, -6, 16);

  ctx.restore();
}

function drawRock(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * SPRITE_SCALE, scale * SPRITE_SCALE);

  const rock = ctx.createLinearGradient(0, -26, 0, 10);
  rock.addColorStop(0, '#94918a');
  rock.addColorStop(1, '#57544c');
  ctx.fillStyle = rock;
  ctx.beginPath();
  ctx.moveTo(-24, 8);
  ctx.lineTo(-19, -14);
  ctx.lineTo(-2, -25);
  ctx.lineTo(16, -16);
  ctx.lineTo(25, 4);
  ctx.lineTo(10, 11);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

function drawBush(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * SPRITE_SCALE, scale * SPRITE_SCALE);

  ctx.fillStyle = '#1f5723';
  ctx.beginPath();
  ctx.ellipse(0, 6, 27, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#2f8a3c';
  ctx.beginPath();
  ctx.arc(-14, -2, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(14, -2, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -13, 17, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawSandcastle(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * SPRITE_SCALE, scale * SPRITE_SCALE);

  ctx.fillStyle = '#d1b165';
  ctx.fillRect(-22, -14, 44, 22);
  ctx.fillRect(-26, -30, 10, 18);
  ctx.fillRect(16, -30, 10, 18);

  ctx.fillStyle = '#e0c375';
  ctx.beginPath();
  ctx.moveTo(-26, -30);
  ctx.lineTo(-21, -40);
  ctx.lineTo(-16, -30);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(16, -30);
  ctx.lineTo(21, -40);
  ctx.lineTo(26, -30);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#7a5c3a';
  ctx.beginPath();
  ctx.arc(0, 8, 7, Math.PI, 0);
  ctx.fill();

  ctx.restore();
}

function drawLog(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.08);
  ctx.scale(scale * SPRITE_SCALE, scale * SPRITE_SCALE);

  ctx.fillStyle = '#6b4a2f';
  ctx.beginPath();
  ctx.roundRect(-28, -8, 56, 16, 8);
  ctx.fill();

  ctx.fillStyle = '#e8d2a0';
  ctx.beginPath();
  ctx.ellipse(-28, 0, 6, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(28, 0, 6, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#4a3320';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-14, -6);
  ctx.lineTo(-9, 6);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(6, -7);
  ctx.lineTo(11, 5);
  ctx.stroke();

  ctx.restore();
}

function drawIgloo(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * SPRITE_SCALE, scale * SPRITE_SCALE);

  const dome = ctx.createLinearGradient(0, -28, 0, 8);
  dome.addColorStop(0, '#ffffff');
  dome.addColorStop(1, '#cfe6f0');
  ctx.fillStyle = dome;
  ctx.beginPath();
  ctx.arc(0, 8, 27, Math.PI, 0);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(120, 160, 180, 0.5)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-24, -4);
  ctx.quadraticCurveTo(0, -12, 24, -4);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-27, 4);
  ctx.quadraticCurveTo(0, -2, 27, 4);
  ctx.stroke();

  ctx.fillStyle = '#4a5a63';
  ctx.beginPath();
  ctx.arc(0, 9, 8, Math.PI, 0);
  ctx.fill();

  ctx.restore();
}

/** Draws the obstacle for `type` at the given screen position and scale. */
export function drawObstacle(ctx: CanvasRenderingContext2D, type: ObstacleType, x: number, y: number, scale: number): void {
  switch (type) {
    case 'pothole':
      drawPothole(ctx, x, y, scale);
      break;
    case 'tire':
      drawTireStack(ctx, x, y, scale);
      break;
    case 'rock':
      drawRock(ctx, x, y, scale);
      break;
    case 'bush':
      drawBush(ctx, x, y, scale);
      break;
    case 'sandcastle':
      drawSandcastle(ctx, x, y, scale);
      break;
    case 'log':
      drawLog(ctx, x, y, scale);
      break;
    case 'igloo':
      drawIgloo(ctx, x, y, scale);
      break;
  }
}
