import { STRINGS, type Lang } from './i18n';
import { drawMenuBackground } from './menuChrome';
import type { GameOverReason } from './raceStatus';
import type { CarBodyColors } from './car';
import { drawCar } from './car';
import { drawWreckedCar } from './wreckedCar';
import { drawGasStationSign } from './roadSign';

export interface GameOverSpec {
  lang: Lang;
  reason: GameOverReason;
  distanceM: number;
  bodyColors: CarBodyColors;
  nowMs: number;
}

export function drawGameOver(ctx: CanvasRenderingContext2D, width: number, height: number, spec: GameOverSpec): void {
  const { lang, reason, distanceM, bodyColors, nowMs } = spec;
  const strings = STRINGS[lang];

  drawMenuBackground(ctx, width, height);

  ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
  ctx.shadowBlur = 6;

  ctx.fillStyle = '#ff6b6b';
  ctx.font = 'bold 40px ui-monospace, Consolas, monospace';
  ctx.fillText(strings.gameOverTitle, width / 2, height * 0.24);

  ctx.fillStyle = '#e8e4f0';
  ctx.font = '16px ui-monospace, Consolas, monospace';
  const reasonMessage = reason === 'fuel' ? strings.outOfFuelMessage : strings.wreckedMessage;
  ctx.fillText(reasonMessage, width / 2, height * 0.24 + 32);

  ctx.shadowBlur = 0;

  if (reason === 'fuel') {
    // Out of gas, not wrecked: the car sits parked on the shoulder, and a service
    // sign nearby tells you how far the nearest station is.
    drawGasStationSign(ctx, width / 2 - 90, height * 0.62, 0.55, '100 km');
    drawCar(ctx, width / 2 + 30, height * 0.62, 0.6, 0, bodyColors);
  } else {
    drawWreckedCar(ctx, width / 2, height * 0.62, 0.75, bodyColors, nowMs);
  }

  ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
  ctx.shadowBlur = 5;

  ctx.fillStyle = '#f0d060';
  ctx.font = 'bold 22px ui-monospace, Consolas, monospace';
  ctx.fillText(`${strings.distanceLabel}  ${Math.floor(distanceM)} m`, width / 2, height * 0.8);

  const blink = Math.floor(nowMs / 500) % 2 === 0;
  ctx.fillStyle = blink ? '#7bffb0' : 'rgba(123, 255, 176, 0.4)';
  ctx.font = 'bold 16px ui-monospace, Consolas, monospace';
  ctx.fillText(strings.retryHint, width / 2, height * 0.88);

  ctx.fillStyle = '#c9c4d6';
  ctx.font = '13px ui-monospace, Consolas, monospace';
  ctx.fillText(strings.backHint, width / 2, height * 0.94);

  ctx.shadowBlur = 0;
  ctx.textAlign = 'left';
}
