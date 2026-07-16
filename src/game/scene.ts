import { lerp } from './utils';
import type { SurfaceVisual } from './surfaces';

const BANDS = 130;
const ROAD_HALF_WIDTH_HORIZON = 4;
const RUMBLE_MIN_HALF_WIDTH = 14;
const LANE_MIN_HALF_WIDTH = 34;

export function drawBackground(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  horizonY: number,
  curve: number,
): void {
  const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
  sky.addColorStop(0, '#140a2e');
  sky.addColorStop(0.55, '#4a2a6f');
  sky.addColorStop(1, '#ff9d6c');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, horizonY);

  // Sun, half-hidden behind the mountains/horizon.
  const sunX = width / 2 + curve * 40;
  const sunY = horizonY * 0.62;
  const sunR = height * 0.14;
  const sunGlow = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, sunR * 1.8);
  sunGlow.addColorStop(0, 'rgba(255, 220, 140, 0.9)');
  sunGlow.addColorStop(1, 'rgba(255, 220, 140, 0)');
  ctx.fillStyle = sunGlow;
  ctx.fillRect(0, 0, width, horizonY);
  ctx.fillStyle = '#ffe3a8';
  ctx.beginPath();
  ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
  ctx.fill();

  // Distant mountain silhouette, drifting a little with the curve for cheap parallax.
  const parallax = curve * 18;
  ctx.fillStyle = '#2a1840';
  ctx.beginPath();
  ctx.moveTo(0, horizonY);
  const peaks = 6;
  for (let i = 0; i <= peaks; i++) {
    const x = (width / peaks) * i + parallax;
    const peakHeight = 26 + 34 * Math.abs(Math.sin(i * 1.7));
    ctx.lineTo(x, horizonY - peakHeight);
  }
  ctx.lineTo(width, horizonY);
  ctx.closePath();
  ctx.fill();
}

export interface RoadDrawSpec {
  width: number;
  height: number;
  horizonY: number;
  distance: number;
  curve: number;
  playerOffset: number;
  surfaceVisual: SurfaceVisual;
}

export function drawRoad(ctx: CanvasRenderingContext2D, spec: RoadDrawSpec): void {
  const { width, height, horizonY, distance, curve, playerOffset, surfaceVisual } = spec;
  const curveAmplitude = width * 0.9;
  const roadHalfWidthBottom = width * 0.46;
  const stripePhase = distance * 0.12;

  for (let i = 0; i < BANDS; i++) {
    const t0 = i / BANDS;
    const t1 = (i + 1) / BANDS;
    const tm = (t0 + t1) / 2;
    const persp = tm * tm;

    const y0 = Math.floor(horizonY + (height - horizonY) * t0);
    const y1 = Math.ceil(horizonY + (height - horizonY) * t1);
    const bandHeight = y1 - y0;

    const roadHalfWidth = lerp(ROAD_HALF_WIDTH_HORIZON, roadHalfWidthBottom, persp);
    const curveOffset = curve * curveAmplitude * (1 - tm) * (1 - tm);
    const playerShift = -playerOffset * roadHalfWidth;
    const centerX = width / 2 + curveOffset + playerShift;

    const stripeOn = Math.floor(stripePhase + i * 1.6) % 2 === 0;

    ctx.fillStyle = stripeOn ? '#2f8a3c' : '#256e30';
    ctx.fillRect(0, y0, width, bandHeight);

    ctx.fillStyle = stripeOn ? surfaceVisual.roadColorA : surfaceVisual.roadColorB;
    ctx.fillRect(centerX - roadHalfWidth, y0, roadHalfWidth * 2, bandHeight);

    if (roadHalfWidth > RUMBLE_MIN_HALF_WIDTH) {
      const rumbleWidth = Math.max(3, roadHalfWidth * 0.1);
      ctx.fillStyle = stripeOn ? surfaceVisual.rumbleColorA : surfaceVisual.rumbleColorB;
      ctx.fillRect(centerX - roadHalfWidth, y0, rumbleWidth, bandHeight);
      ctx.fillRect(centerX + roadHalfWidth - rumbleWidth, y0, rumbleWidth, bandHeight);
    }

    if (roadHalfWidth > LANE_MIN_HALF_WIDTH && stripeOn) {
      const laneWidth = Math.max(2, roadHalfWidth * 0.035);
      ctx.fillStyle = '#f0d060';
      ctx.fillRect(centerX - laneWidth / 2, y0, laneWidth, bandHeight);
    }
  }
}

export function drawOffRoadWarning(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  intensity: number,
): void {
  if (intensity <= 0) return;
  ctx.fillStyle = `rgba(200, 20, 20, ${0.18 * intensity})`;
  ctx.fillRect(0, 0, width, height);
}
