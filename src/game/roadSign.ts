/** A highway service sign — a green board with a fuel-pump icon and a distance. */
export function drawGasStationSign(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number, label: string): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Ground shadow.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.beginPath();
  ctx.ellipse(0, 4, 14, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Post.
  ctx.fillStyle = '#6b6b6b';
  ctx.fillRect(-4, -66, 8, 70);

  // Board.
  const boardW = 92;
  const boardH = 62;
  const boardX = -boardW / 2;
  const boardY = -boardH - 66;
  ctx.fillStyle = '#1f6e3f';
  ctx.beginPath();
  ctx.roundRect(boardX, boardY, boardW, boardH, 6);
  ctx.fill();
  ctx.strokeStyle = '#f0f0f0';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Fuel pump icon.
  const pumpX = boardX + 16;
  const pumpY = boardY + 12;
  ctx.fillStyle = '#f0f0f0';
  ctx.beginPath();
  ctx.roundRect(pumpX, pumpY, 16, 24, 2);
  ctx.fill();
  ctx.fillRect(pumpX + 3, pumpY + 4, 10, 7);
  ctx.strokeStyle = '#f0f0f0';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(pumpX + 16, pumpY + 6);
  ctx.quadraticCurveTo(pumpX + 26, pumpY + 6, pumpX + 26, pumpY + 16);
  ctx.lineTo(pumpX + 26, pumpY + 22);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(pumpX + 26, pumpY + 24, 2.5, 0, Math.PI * 2);
  ctx.fill();

  // Distance readout.
  ctx.fillStyle = '#f0f0f0';
  ctx.font = 'bold 13px ui-monospace, Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.fillText(label, 4, boardY + boardH - 10);
  ctx.textAlign = 'left';

  ctx.restore();
}
