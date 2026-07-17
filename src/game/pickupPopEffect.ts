import type { PickupCategory } from './pickups';

export interface PickupPopSpec {
  category: PickupCategory;
  amount: number;
  /** 0 at the instant of collection, 1 once fully faded out. */
  progress: number;
}

/**
 * A brief expanding ring + floating "+amount%" readout at the moment a pickup is
 * collected. The pickup sprite itself disappears the same frame it's collected (it's
 * simply excluded from getVisible from then on); this pop is what makes that instant
 * readable instead of the item just silently vanishing.
 */
export function drawPickupPop(ctx: CanvasRenderingContext2D, x: number, y: number, spec: PickupPopSpec): void {
  const { category, amount, progress } = spec;
  const rgb = category === 'fuel' ? '255, 210, 80' : '190, 220, 255';
  const alpha = 1 - progress;

  const ringRadius = 18 + progress * 46;
  ctx.strokeStyle = `rgba(${rgb}, ${alpha * 0.8})`;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, y, ringRadius, 0, Math.PI * 2);
  ctx.stroke();

  const textY = y - 26 - progress * 36;
  ctx.textAlign = 'center';
  ctx.fillStyle = `rgba(${rgb}, ${alpha})`;
  ctx.font = 'bold 18px ui-monospace, Consolas, monospace';
  ctx.fillText(`+${amount}%`, x, textY);
  ctx.textAlign = 'left';
}
