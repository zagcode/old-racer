import { STRINGS, type Lang } from './i18n';
import { drawMenuBackground } from './menuChrome';
import type { GameOverReason } from './raceStatus';
import type { CarBodyColors } from './car';
import { drawWreckedCar } from './wreckedCar';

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

  drawMenuBackground(ctx, width, height, nowMs);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ff6b6b';
  ctx.font = 'bold 40px ui-monospace, Consolas, monospace';
  ctx.fillText(strings.gameOverTitle, width / 2, height * 0.16);

  ctx.fillStyle = '#c9c4d6';
  ctx.font = '16px ui-monospace, Consolas, monospace';
  const reasonMessage = reason === 'fuel' ? strings.outOfFuelMessage : strings.wreckedMessage;
  ctx.fillText(reasonMessage, width / 2, height * 0.16 + 32);

  drawWreckedCar(ctx, width / 2, height * 0.62, 0.75, bodyColors, nowMs);

  ctx.fillStyle = '#f0d060';
  ctx.font = 'bold 22px ui-monospace, Consolas, monospace';
  ctx.fillText(`${strings.distanceLabel}  ${Math.floor(distanceM)} m`, width / 2, height * 0.78);

  const blink = Math.floor(nowMs / 500) % 2 === 0;
  ctx.fillStyle = blink ? '#7bffb0' : 'rgba(123, 255, 176, 0.3)';
  ctx.font = 'bold 16px ui-monospace, Consolas, monospace';
  ctx.fillText(strings.retryHint, width / 2, height * 0.87);

  ctx.fillStyle = '#9a93a8';
  ctx.font = '13px ui-monospace, Consolas, monospace';
  ctx.fillText(strings.backHint, width / 2, height * 0.93);

  ctx.textAlign = 'left';
}
