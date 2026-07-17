import { clamp, lerp } from './utils';
import type { SurfaceVisual } from './surfaces';

const BANDS = 130;
const ROAD_HALF_WIDTH_HORIZON = 4;
const ROAD_HALF_WIDTH_BOTTOM_FRACTION = 0.46;
const RUMBLE_MIN_HALF_WIDTH = 14;
const LANE_MIN_HALF_WIDTH = 34;
const CURVE_AMPLITUDE_FRACTION = 0.9;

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

export interface RoadPerspective {
  roadHalfWidth: number;
  centerX: number;
}

/**
 * Maps a depth `t` (0 at the horizon, 1 at the bottom of the screen) to the road's
 * half-width and horizontal center at that depth. Shared by drawRoad (which sweeps `t`
 * across every band) and obstacle placement (which needs it at one specific `t`), so
 * an obstacle's drawn position always lines up with the road under it.
 */
export function roadPerspectiveAt(t: number, width: number, curve: number, playerOffset: number): RoadPerspective {
  const persp = t * t;
  const roadHalfWidthBottom = width * ROAD_HALF_WIDTH_BOTTOM_FRACTION;
  const roadHalfWidth = lerp(ROAD_HALF_WIDTH_HORIZON, roadHalfWidthBottom, persp);
  const curveOffset = curve * width * CURVE_AMPLITUDE_FRACTION * (1 - t) * (1 - t);
  const playerShift = -playerOffset * roadHalfWidth;
  const centerX = width / 2 + curveOffset + playerShift;
  return { roadHalfWidth, centerX };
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
  const stripePhase = distance * 0.12;

  for (let i = 0; i < BANDS; i++) {
    const t0 = i / BANDS;
    const t1 = (i + 1) / BANDS;
    const tm = (t0 + t1) / 2;

    const y0 = Math.floor(horizonY + (height - horizonY) * t0);
    const y1 = Math.ceil(horizonY + (height - horizonY) * t1);
    const bandHeight = y1 - y0;

    const { roadHalfWidth, centerX } = roadPerspectiveAt(tm, width, curve, playerOffset);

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

export function drawCollisionFlash(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  intensity: number,
): void {
  if (intensity <= 0) return;
  ctx.fillStyle = `rgba(255, 140, 20, ${0.28 * intensity})`;
  ctx.fillRect(0, 0, width, height);
}

export interface ScreenPlacement {
  x: number;
  y: number;
  scale: number;
  visible: boolean;
  /** 1 while still approaching; fades to 0 over BEHIND_FADE_UNITS after being reached,
   *  so a passed obstacle/pickup lingers at the car for a beat instead of popping out
   *  of existence the instant it's technically "behind". */
  alpha: number;
}

export interface WorldToScreenSpec {
  deltaDistance: number;
  drawDistanceUnits: number;
  width: number;
  height: number;
  horizonY: number;
  curve: number;
  playerOffset: number;
  lateralOffset: number;
}

/** How far behind the player (in world-distance units) an object keeps rendering,
 *  pinned at the bottom of the screen and fading out, after being reached. Comfortably
 *  covers the collision/collection trailing window so there's always a visible "it's
 *  right here" moment instead of the object vanishing a frame before contact. Exported
 *  so ObstacleField/PickupField.getVisible can use the same margin. */
export const BEHIND_FADE_UNITS = 40;

/**
 * Places a world object (an obstacle or pickup) on screen given how far ahead of the
 * player it is. `drawDistanceUnits` is how many world-distance units ahead the object
 * starts being visible (at the horizon); it reaches the player (bottom of screen,
 * scale 1) as `deltaDistance` shrinks to 0, then lingers there briefly, fading out, as
 * `deltaDistance` continues down to -BEHIND_FADE_UNITS. Objects further behind or
 * beyond the draw distance are marked not visible.
 */
export function worldToScreen(spec: WorldToScreenSpec): ScreenPlacement {
  const { deltaDistance, drawDistanceUnits, width, height, horizonY, curve, playerOffset, lateralOffset } = spec;

  if (deltaDistance < -BEHIND_FADE_UNITS || deltaDistance > drawDistanceUnits) {
    return { x: 0, y: 0, scale: 0, visible: false, alpha: 0 };
  }

  const t = clamp(1 - deltaDistance / drawDistanceUnits, 0, 1);
  const y = horizonY + (height - horizonY) * t;
  const { roadHalfWidth, centerX } = roadPerspectiveAt(t, width, curve, playerOffset);
  const roadHalfWidthBottom = width * ROAD_HALF_WIDTH_BOTTOM_FRACTION;
  const alpha = deltaDistance >= 0 ? 1 : clamp(1 + deltaDistance / BEHIND_FADE_UNITS, 0, 1);

  return {
    x: centerX + lateralOffset * roadHalfWidth,
    y,
    scale: roadHalfWidth / roadHalfWidthBottom,
    visible: true,
    alpha,
  };
}
