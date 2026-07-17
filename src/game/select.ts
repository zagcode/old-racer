import type { Lang } from './i18n';
import { STRINGS } from './i18n';
import type { Racer } from './racers';
import type { CarSpec } from './cars';
import type { Trait } from './traits';
import { drawCar } from './car';
import { drawMenuBackground } from './menuChrome';

export type SelectFocus = 'racer' | 'car';

export interface SelectState {
  racerIndex: number;
  carIndex: number;
  focus: SelectFocus;
}

export interface SelectActions {
  /** Edge-triggered: Up or Down was just pressed, flips which field is being edited. */
  toggleFocus: boolean;
  /** Edge-triggered: Left (-1), Right (1), or neither (0) was just pressed this frame. */
  direction: -1 | 0 | 1;
  /** Edge-triggered: Enter was just pressed. */
  confirm: boolean;
}

function wrapIndex(index: number, direction: -1 | 1, count: number): number {
  return (index + direction + count) % count;
}

/**
 * Pure state transition for the racer/car select screen, mirroring menu.ts's
 * advanceMenu: no canvas, no DOM, so the "actions" (cycle racer, cycle car, switch
 * field, confirm) are cheap to unit test in isolation.
 */
export function advanceSelect(
  state: SelectState,
  actions: SelectActions,
  racerCount: number,
  carCount: number,
): { next: SelectState; start: boolean } {
  let { racerIndex, carIndex, focus } = state;

  if (actions.toggleFocus) {
    focus = focus === 'racer' ? 'car' : 'racer';
  }

  if (actions.direction !== 0) {
    if (focus === 'racer') {
      racerIndex = wrapIndex(racerIndex, actions.direction, racerCount);
    } else {
      carIndex = wrapIndex(carIndex, actions.direction, carCount);
    }
  }

  return { next: { racerIndex, carIndex, focus }, start: actions.confirm };
}

function drawDots(ctx: CanvasRenderingContext2D, centerX: number, y: number, count: number, selected: number): void {
  const spacing = 16;
  const startX = centerX - ((count - 1) * spacing) / 2;
  for (let i = 0; i < count; i++) {
    const x = startX + i * spacing;
    ctx.beginPath();
    ctx.arc(x, y, i === selected ? 4 : 3, 0, Math.PI * 2);
    ctx.fillStyle = i === selected ? '#f0d060' : 'rgba(255, 255, 255, 0.25)';
    ctx.fill();
  }
}

function traitLine(ctx: CanvasRenderingContext2D, centerX: number, y: number, traits: Trait[], lang: Lang, advantage: boolean, glyph: string, color: string): void {
  const relevant = traits.filter((t) => t.advantage === advantage);
  const text = relevant.map((t) => `${glyph} ${t.label[lang]}`).join('    ');
  ctx.fillStyle = color;
  ctx.fillText(text, centerX, y);
}

interface SelectableSectionSpec<T> {
  centerX: number;
  y: number;
  label: string;
  items: T[];
  index: number;
  focused: boolean;
  getName: (item: T) => string;
  getTraits: (item: T) => Trait[];
  lang: Lang;
}

function drawSelectableSection<T>(ctx: CanvasRenderingContext2D, spec: SelectableSectionSpec<T>): void {
  const { centerX, y, label, items, index, focused, getName, getTraits, lang } = spec;
  const item = items[index];

  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
  ctx.shadowBlur = 5;

  ctx.font = 'bold 13px ui-monospace, Consolas, monospace';
  ctx.fillStyle = focused ? '#ffffff' : '#c9c4d6';
  ctx.fillText(label.toUpperCase(), centerX, y);

  ctx.font = 'bold 24px ui-monospace, Consolas, monospace';
  ctx.fillStyle = focused ? '#f0d060' : '#c9c4d6';
  const name = getName(item);
  const nameY = y + 34;
  if (focused) {
    ctx.fillText(`◀  ${name}  ▶`, centerX, nameY);
  } else {
    ctx.fillText(name, centerX, nameY);
  }

  drawDots(ctx, centerX, nameY + 18, items.length, index);

  ctx.font = '12px ui-monospace, Consolas, monospace';
  traitLine(ctx, centerX, nameY + 42, getTraits(item), lang, true, '▲', '#7bffb0');
  traitLine(ctx, centerX, nameY + 60, getTraits(item), lang, false, '▼', '#ff6b6b');

  ctx.shadowBlur = 0;
  ctx.textAlign = 'left';
}

export function drawSelect(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  lang: Lang,
  racers: Racer[],
  cars: CarSpec[],
  state: SelectState,
  nowMs: number,
): void {
  const strings = STRINGS[lang];

  drawMenuBackground(ctx, width, height);

  drawSelectableSection(ctx, {
    centerX: width / 2,
    y: height * 0.14,
    label: strings.racerLabel,
    items: racers,
    index: state.racerIndex,
    focused: state.focus === 'racer',
    getName: (r: Racer) => r.name,
    getTraits: (r: Racer) => r.traits,
    lang,
  });

  const carAnchorX = width / 2;
  const carAnchorY = height * 0.62;
  const selectedCar = cars[state.carIndex];
  drawCar(ctx, carAnchorX, carAnchorY, 0.32, 0, selectedCar.bodyColors);

  drawSelectableSection(ctx, {
    centerX: width / 2,
    y: height * 0.66,
    label: strings.carLabel,
    items: cars,
    index: state.carIndex,
    focused: state.focus === 'car',
    getName: (c: CarSpec) => c.name,
    getTraits: (c: CarSpec) => c.traits,
    lang,
  });

  ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
  ctx.shadowBlur = 5;
  ctx.fillStyle = '#c9c4d6';
  ctx.font = '13px ui-monospace, Consolas, monospace';
  ctx.fillText(strings.menuHint, width / 2, height * 0.9);

  const blink = Math.floor(nowMs / 500) % 2 === 0;
  ctx.fillStyle = blink ? '#7bffb0' : 'rgba(123, 255, 176, 0.4)';
  ctx.font = 'bold 16px ui-monospace, Consolas, monospace';
  ctx.fillText(strings.pressEnter, width / 2, height * 0.96);

  ctx.shadowBlur = 0;
  ctx.textAlign = 'left';
}
