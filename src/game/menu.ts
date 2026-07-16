import type { Lang } from './i18n';
import { cycleLanguage, LANGUAGES, STRINGS } from './i18n';
import type { Difficulty } from './difficulty';
import { cycleDifficulty, DIFFICULTIES } from './difficulty';
import { drawMenuBackground, drawSelectRow } from './menuChrome';

export type MenuFocus = 'language' | 'difficulty';

export interface MenuState {
  lang: Lang;
  difficulty: Difficulty;
  focus: MenuFocus;
}

export interface MenuActions {
  /** Edge-triggered: Up or Down was just pressed, flips which field is being edited. */
  toggleFocus: boolean;
  /** Edge-triggered: Left (-1), Right (1), or neither (0) was just pressed this frame. */
  direction: -1 | 0 | 1;
  /** Edge-triggered: Enter was just pressed. */
  confirm: boolean;
}

/**
 * Pure state transition for the start screen: no canvas, no DOM, so it's cheap to unit
 * test the "actions" (change language, change difficulty, switch field, start) in
 * isolation. `toggleFocus` is applied before `direction`, so a single frame that both
 * switches field and presses a direction acts on the newly-focused field.
 */
export function advanceMenu(state: MenuState, actions: MenuActions): { next: MenuState; start: boolean } {
  let { lang, difficulty, focus } = state;

  if (actions.toggleFocus) {
    focus = focus === 'language' ? 'difficulty' : 'language';
  }

  if (actions.direction !== 0) {
    if (focus === 'language') {
      lang = cycleLanguage(lang, actions.direction);
    } else {
      difficulty = cycleDifficulty(difficulty, actions.direction);
    }
  }

  return { next: { lang, difficulty, focus }, start: actions.confirm };
}

export function drawMenu(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: MenuState,
  nowMs: number,
): void {
  const strings = STRINGS[state.lang];

  drawMenuBackground(ctx, width, height, nowMs);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 52px ui-monospace, Consolas, monospace';
  ctx.fillText(strings.gameTitle, width / 2, height * 0.28);

  ctx.fillStyle = '#c9c4d6';
  ctx.font = '16px ui-monospace, Consolas, monospace';
  ctx.fillText(strings.tagline, width / 2, height * 0.28 + 30);

  const languageOptions = LANGUAGES.map((lang) => lang.toUpperCase());
  drawSelectRow(ctx, {
    centerX: width / 2,
    y: height * 0.5,
    label: strings.languageLabel,
    options: languageOptions,
    selectedIndex: LANGUAGES.indexOf(state.lang),
    focused: state.focus === 'language',
    nowMs,
  });

  const difficultyOptions = [strings.easy, strings.medium, strings.hard];
  drawSelectRow(ctx, {
    centerX: width / 2,
    y: height * 0.63,
    label: strings.difficultyLabel,
    options: difficultyOptions,
    selectedIndex: DIFFICULTIES.indexOf(state.difficulty),
    focused: state.focus === 'difficulty',
    nowMs,
  });

  ctx.fillStyle = '#9a93a8';
  ctx.font = '13px ui-monospace, Consolas, monospace';
  ctx.fillText(strings.menuHint, width / 2, height * 0.82);

  const blink = Math.floor(nowMs / 500) % 2 === 0;
  ctx.fillStyle = blink ? '#7bffb0' : 'rgba(123, 255, 176, 0.3)';
  ctx.font = 'bold 16px ui-monospace, Consolas, monospace';
  ctx.fillText(strings.pressEnter, width / 2, height * 0.89);

  ctx.textAlign = 'left';
}
