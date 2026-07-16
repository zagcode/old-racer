import { InputManager } from './input';
import { Track } from './track';
import { drawBackground, drawRoad, drawOffRoadWarning } from './scene';
import { drawCar } from './car';
import { drawHud } from './hud';
import { clamp } from './utils';

const MAX_SPEED_KMH = 240;
const ACCEL_PER_SEC = 0.9; // fraction of max speed, per second
const BRAKE_PER_SEC = 1.7;
const COAST_DECEL_PER_SEC = 0.45;
const OFFROAD_DRAG_PER_SEC = 1.3;
const OFFROAD_MAX_SPEED_FRAC = 0.45;
const OFFROAD_LIMIT = 1.0; // |playerX| beyond this is grass
const WALL_LIMIT = 1.6; // hard clamp so the car can't leave the screen
const STEER_UNITS_PER_SEC = 1.7;
const CURVE_DRIFT_STRENGTH = 0.8;
const DISTANCE_UNITS_PER_SEC_AT_MAX = 420;
const METERS_PER_DISTANCE_UNIT = 0.25;

export class Game {
  private readonly ctx: CanvasRenderingContext2D;
  private readonly input = new InputManager();
  private readonly track = new Track();

  private readonly width: number;
  private readonly height: number;
  private readonly horizonY: number;

  private speedFrac = 0; // 0..1 of MAX_SPEED_KMH
  private playerX = 0; // lateral offset, -1..1 is on the road
  private distance = 0;
  private lastTime = 0;
  private showIntro = true;

  constructor(canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context unavailable');
    this.ctx = ctx;
    this.width = canvas.width;
    this.height = canvas.height;
    this.horizonY = this.height * 0.42;

    requestAnimationFrame(this.loop);
  }

  private readonly loop = (time: number): void => {
    const dt = this.lastTime === 0 ? 0 : Math.min((time - this.lastTime) / 1000, 0.05);
    this.lastTime = time;

    this.update(dt);
    this.render();

    requestAnimationFrame(this.loop);
  };

  private update(dt: number): void {
    if (this.input.any) this.showIntro = false;

    const offRoad = Math.abs(this.playerX) > OFFROAD_LIMIT;

    if (this.input.accelerate) {
      this.speedFrac += ACCEL_PER_SEC * dt;
    } else if (this.input.brake) {
      this.speedFrac -= BRAKE_PER_SEC * dt;
    } else {
      this.speedFrac -= COAST_DECEL_PER_SEC * dt;
    }
    if (offRoad && this.speedFrac > OFFROAD_MAX_SPEED_FRAC) {
      this.speedFrac -= OFFROAD_DRAG_PER_SEC * dt;
    }
    this.speedFrac = clamp(this.speedFrac, 0, 1);

    const distanceDelta = this.speedFrac * DISTANCE_UNITS_PER_SEC_AT_MAX * dt;
    this.distance += distanceDelta;
    this.track.update(distanceDelta, dt);

    const steerAmount = STEER_UNITS_PER_SEC * dt * (0.4 + 0.6 * this.speedFrac);
    if (this.input.left) this.playerX -= steerAmount;
    if (this.input.right) this.playerX += steerAmount;
    this.playerX += this.track.curve * CURVE_DRIFT_STRENGTH * this.speedFrac * dt;
    this.playerX = clamp(this.playerX, -WALL_LIMIT, WALL_LIMIT);
  }

  private render(): void {
    const { ctx, width, height, horizonY } = this;

    drawBackground(ctx, width, height, horizonY, this.track.curve);
    drawRoad(ctx, width, height, horizonY, this.distance, this.track.curve, this.playerX);

    const offRoadIntensity = Math.min(1, Math.max(0, Math.abs(this.playerX) - OFFROAD_LIMIT) * 2.5);
    drawOffRoadWarning(ctx, width, height, offRoadIntensity);

    let steerTilt = 0;
    if (this.input.left) steerTilt = -1;
    else if (this.input.right) steerTilt = 1;
    drawCar(ctx, width / 2, height - 46, 0.68, steerTilt);

    drawHud(ctx, width, height, this.speedFrac * MAX_SPEED_KMH, this.distance * METERS_PER_DISTANCE_UNIT, this.showIntro);
  }
}
