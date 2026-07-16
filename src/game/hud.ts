export function drawHud(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  speedKmh: number,
  distanceM: number,
  showIntro: boolean,
): void {
  ctx.textBaseline = 'top';
  ctx.font = 'bold 14px ui-monospace, Consolas, monospace';
  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.fillRect(12, 12, 150, 34);
  ctx.fillStyle = '#f0d060';
  ctx.fillText(`DIST  ${Math.floor(distanceM)} m`, 22, 22);

  const panelW = 150;
  const panelX = width - panelW - 12;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.fillRect(panelX, 12, panelW, 46);
  ctx.fillStyle = '#7bffb0';
  ctx.font = 'bold 22px ui-monospace, Consolas, monospace';
  ctx.textBaseline = 'top';
  ctx.fillText(`${Math.floor(speedKmh)}`, panelX + 10, 16);
  ctx.font = 'bold 12px ui-monospace, Consolas, monospace';
  ctx.fillText('km/h', panelX + 90, 24);

  if (!showIntro) return;

  ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
  ctx.fillRect(width / 2 - 190, height / 2 - 50, 380, 100);
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.strokeRect(width / 2 - 190, height / 2 - 50, 380, 100);

  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.font = 'bold 16px ui-monospace, Consolas, monospace';
  ctx.fillText('OLD RACER', width / 2, height / 2 - 34);
  ctx.font = '13px ui-monospace, Consolas, monospace';
  ctx.fillText('↑ acelerar   ↓ frear', width / 2, height / 2 - 8);
  ctx.fillText('← →  vira o carro', width / 2, height / 2 + 12);
  ctx.textAlign = 'left';
}
