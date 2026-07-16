import { InputManager } from './input';
import { Track } from './track';
import { drawBackground, drawRoad, drawOffRoadWarning, drawCollisionFlash, worldToScreen } from './scene';
import { drawCar } from './car';
import { drawHud } from './hud';
import { computeSpeed, computeSteer, isOffRoad, PHYSICS, type PhysicsTuning } from './physics';
import { advanceMenu, drawMenu, type MenuFocus } from './menu';
import { advanceSelect, drawSelect, type SelectFocus } from './select';
import { STRINGS, type Lang } from './i18n';
import { applyDifficulty, DIFFICULTY_SETTINGS, type Difficulty } from './difficulty';
import { applyTraits } from './traits';
import { RACERS } from './racers';
import { CARS } from './cars';
import { advanceSurfaceCycle, applySurface, getSurface, type SurfaceType } from './surfaces';
import { ObstacleField } from './obstacles';
import { drawObstacle } from './obstacleSprites';

const METERS_PER_DISTANCE_UNIT = 0.25;
const SURFACE_CHANGE_SECONDS = 60;
const SURFACE_CHANGE_METERS = 1000;
const SURFACE_CHANGE_DISTANCE_UNITS = SURFACE_CHANGE_METERS / METERS_PER_DISTANCE_UNIT;
const SURFACE_BANNER_SECONDS = 2.5;
const OBSTACLE_DRAW_DISTANCE_UNITS = 1200;
const OBSTACLE_COLLISION_WINDOW_UNITS = 18;
const OBSTACLE_COLLISION_LATERAL_THRESHOLD = 0.22;
const COLLISION_FLASH_SECONDS = 0.6;

type GameState = 'menu' | 'select' | 'playing';

export class Game {
  private readonly ctx: CanvasRenderingContext2D;
  private readonly input = new InputManager();
  private track = new Track();
  private obstacles = new ObstacleField();

  private readonly width: number;
  private readonly height: number;
  private readonly horizonY: number;

  private state: GameState = 'menu';
  private lang: Lang = 'pt-BR';
  private difficulty: Difficulty = 'medium';
  private menuFocus: MenuFocus = 'language';
  private racerIndex = 0;
  private carIndex = 0;
  private selectFocus: SelectFocus = 'racer';

  // The car+driver+difficulty tuning, before the current road surface is factored in.
  private baseTuning: PhysicsTuning = PHYSICS;
  // baseTuning with the current surface's grip applied; this is what physics actually uses.
  private tuning: PhysicsTuning = PHYSICS;
  private curveIntensity = 1;

  private surface: SurfaceType = 'asphalt';
  private surfaceElapsedTime = 0;
  private surfaceElapsedDistance = 0;
  private surfaceBannerTimer = 0;
  private collisionFlashTimer = 0;

  private speedFrac = 0; // 0..1 of tuning.MAX_SPEED_KMH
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

    if (this.state === 'menu') {
      this.updateMenu();
    } else if (this.state === 'select') {
      this.updateSelect();
    } else {
      this.update(dt);
    }
    this.render(time);

    requestAnimationFrame(this.loop);
  };

  private updateMenu(): void {
    const input = this.input;

    const toggleFocus = input.consumePressed('ArrowUp') || input.consumePressed('ArrowDown');
    let direction: -1 | 0 | 1 = 0;
    if (input.consumePressed('ArrowRight')) direction = 1;
    else if (input.consumePressed('ArrowLeft')) direction = -1;
    const confirm = input.consumePressed('Enter');

    const { next, start } = advanceMenu(
      { lang: this.lang, difficulty: this.difficulty, focus: this.menuFocus },
      { toggleFocus, direction, confirm },
    );
    this.lang = next.lang;
    this.difficulty = next.difficulty;
    this.menuFocus = next.focus;

    if (start) this.state = 'select';
  }

  private updateSelect(): void {
    const input = this.input;

    if (input.consumePressed('Escape')) {
      this.state = 'menu';
      return;
    }

    const toggleFocus = input.consumePressed('ArrowUp') || input.consumePressed('ArrowDown');
    let direction: -1 | 0 | 1 = 0;
    if (input.consumePressed('ArrowRight')) direction = 1;
    else if (input.consumePressed('ArrowLeft')) direction = -1;
    const confirm = input.consumePressed('Enter');

    const { next, start } = advanceSelect(
      { racerIndex: this.racerIndex, carIndex: this.carIndex, focus: this.selectFocus },
      { toggleFocus, direction, confirm },
      RACERS.length,
      CARS.length,
    );
    this.racerIndex = next.racerIndex;
    this.carIndex = next.carIndex;
    this.selectFocus = next.focus;

    if (start) this.startGame();
  }

  private startGame(): void {
    const modifiers = DIFFICULTY_SETTINGS[this.difficulty];
    let tuning = applyDifficulty(PHYSICS, modifiers);
    tuning = applyTraits(tuning, RACERS[this.racerIndex].traits);
    tuning = applyTraits(tuning, CARS[this.carIndex].traits);
    this.baseTuning = tuning;
    this.curveIntensity = modifiers.curveIntensityMultiplier;

    this.surface = 'asphalt';
    this.surfaceElapsedTime = 0;
    this.surfaceElapsedDistance = 0;
    this.surfaceBannerTimer = SURFACE_BANNER_SECONDS;
    this.tuning = applySurface(this.baseTuning, getSurface(this.surface).modifiers);

    this.track = new Track();
    this.obstacles = new ObstacleField(modifiers.obstacleGapMultiplier);
    this.collisionFlashTimer = 0;
    this.speedFrac = 0;
    this.playerX = 0;
    this.distance = 0;
    this.showIntro = true;
    this.state = 'playing';
  }

  private updateSurface(dt: number, distanceDelta: number): void {
    this.surfaceBannerTimer = Math.max(0, this.surfaceBannerTimer - dt);

    const { next, changed } = advanceSurfaceCycle(
      { surface: this.surface, elapsedSeconds: this.surfaceElapsedTime, elapsedDistanceUnits: this.surfaceElapsedDistance },
      dt,
      distanceDelta,
      SURFACE_CHANGE_SECONDS,
      SURFACE_CHANGE_DISTANCE_UNITS,
    );
    this.surface = next.surface;
    this.surfaceElapsedTime = next.elapsedSeconds;
    this.surfaceElapsedDistance = next.elapsedDistanceUnits;

    if (changed) {
      this.tuning = applySurface(this.baseTuning, getSurface(this.surface).modifiers);
      this.surfaceBannerTimer = SURFACE_BANNER_SECONDS;
    }
  }

  private update(dt: number): void {
    if (this.input.consumePressed('Escape')) {
      this.state = 'select';
      return;
    }
    if (this.input.any) this.showIntro = false;

    const controls = this.input;
    const offRoad = isOffRoad(this.playerX, this.tuning);

    this.speedFrac = computeSpeed(this.speedFrac, controls, offRoad, dt, this.tuning);

    const distanceDelta = this.speedFrac * this.tuning.DISTANCE_UNITS_PER_SEC_AT_MAX * dt;
    this.distance += distanceDelta;
    this.track.update(distanceDelta, dt);
    this.updateSurface(dt, distanceDelta);

    const effectiveCurve = this.track.curve * this.curveIntensity;
    this.playerX = computeSteer(this.playerX, controls, effectiveCurve, this.speedFrac, dt, this.tuning);

    this.obstacles.update(this.distance, this.surface, OBSTACLE_DRAW_DISTANCE_UNITS);
    const hit = this.obstacles.checkCollision(
      this.distance,
      this.playerX,
      OBSTACLE_COLLISION_WINDOW_UNITS,
      OBSTACLE_COLLISION_LATERAL_THRESHOLD,
    );
    if (hit) {
      this.speedFrac *= this.tuning.COLLISION_SPEED_RETAIN;
      this.collisionFlashTimer = COLLISION_FLASH_SECONDS;
    }
    this.collisionFlashTimer = Math.max(0, this.collisionFlashTimer - dt);
  }

  private render(nowMs: number): void {
    const { ctx, width, height } = this;

    if (this.state === 'menu') {
      drawMenu(ctx, width, height, { lang: this.lang, difficulty: this.difficulty, focus: this.menuFocus }, nowMs);
      return;
    }

    if (this.state === 'select') {
      drawSelect(
        ctx,
        width,
        height,
        this.lang,
        RACERS,
        CARS,
        { racerIndex: this.racerIndex, carIndex: this.carIndex, focus: this.selectFocus },
        nowMs,
      );
      return;
    }

    const strings = STRINGS[this.lang];
    const effectiveCurve = this.track.curve * this.curveIntensity;
    const bodyColors = CARS[this.carIndex].bodyColors;
    const surfaceSpec = getSurface(this.surface);

    drawBackground(ctx, width, height, this.horizonY, effectiveCurve);
    drawRoad(ctx, {
      width,
      height,
      horizonY: this.horizonY,
      distance: this.distance,
      curve: effectiveCurve,
      playerOffset: this.playerX,
      surfaceVisual: surfaceSpec.visual,
    });

    for (const obstacle of this.obstacles.getVisible(this.distance, OBSTACLE_DRAW_DISTANCE_UNITS)) {
      const placement = worldToScreen({
        deltaDistance: obstacle.distance - this.distance,
        drawDistanceUnits: OBSTACLE_DRAW_DISTANCE_UNITS,
        width,
        height,
        horizonY: this.horizonY,
        curve: effectiveCurve,
        playerOffset: this.playerX,
        lateralOffset: obstacle.lateralOffset,
      });
      if (placement.visible) {
        drawObstacle(ctx, obstacle.type, placement.x, placement.y, placement.scale);
      }
    }

    const offRoadIntensity = Math.min(1, Math.max(0, Math.abs(this.playerX) - this.tuning.OFFROAD_LIMIT) * 2.5);
    drawOffRoadWarning(ctx, width, height, offRoadIntensity);
    drawCollisionFlash(ctx, width, height, this.collisionFlashTimer / COLLISION_FLASH_SECONDS);

    let steerTilt = 0;
    if (this.input.left) steerTilt = -1;
    else if (this.input.right) steerTilt = 1;
    drawCar(ctx, width / 2, height - 46, 0.68, steerTilt, bodyColors);

    drawHud(ctx, width, height, {
      strings,
      speedKmh: this.speedFrac * this.tuning.MAX_SPEED_KMH,
      distanceM: this.distance * METERS_PER_DISTANCE_UNIT,
      showIntro: this.showIntro,
      surfaceName: surfaceSpec.name[this.lang],
      surfaceHighlighted: this.surfaceBannerTimer > 0,
    });
  }
}
