export interface CarBodyColors {
  top: string;
  bottom: string;
}

const DEFAULT_BODY_COLORS: CarBodyColors = { top: '#ff5f6d', bottom: '#a4111f' };

/**
 * Draws the player's car as seen from behind (rear view), the classic
 * OutRun/Enduro camera angle. `x, y` is the anchor at the rear bumper's
 * center; `tilt` (-1..1) leans the car into a turn for steering feedback.
 * `bodyColors` lets the chosen car (see cars.ts) show its own paint job.
 */
export function drawCar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  tilt: number,
  bodyColors: CarBodyColors = DEFAULT_BODY_COLORS,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt * 0.12);
  ctx.scale(scale, scale);

  // Ground shadow.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 4, 62, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  // Rear wheels peeking out from under the body.
  ctx.fillStyle = '#1a1a1f';
  ctx.beginPath();
  ctx.roundRect(-58, -34, 16, 34, 5);
  ctx.roundRect(42, -34, 16, 34, 5);
  ctx.fill();

  // Body (trapezoid: wider at the bumper, narrower at the roof).
  const body = ctx.createLinearGradient(0, -120, 0, 4);
  body.addColorStop(0, bodyColors.top);
  body.addColorStop(1, bodyColors.bottom);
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

  // Rear windshield.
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

  // Spoiler.
  ctx.fillStyle = '#2a2a2f';
  ctx.fillRect(-34, -104, 68, 6);
  ctx.fillRect(-30, -104, 6, 12);
  ctx.fillRect(24, -104, 6, 12);

  // Center brake light bar + taillights.
  ctx.fillStyle = '#ff2f3a';
  ctx.beginPath();
  ctx.roundRect(-44, -14, 26, 10, 3);
  ctx.roundRect(18, -14, 26, 10, 3);
  ctx.fill();

  // Rear bumper.
  ctx.fillStyle = '#26262b';
  ctx.fillRect(-50, 0, 100, 8);

  // License plate.
  ctx.fillStyle = '#e8e8e0';
  ctx.fillRect(-12, -2, 24, 8);

  ctx.restore();
}
