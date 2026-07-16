import { describe, expect, it } from 'vitest';
import { advanceMenu, type MenuState } from './menu';

function baseState(overrides: Partial<MenuState> = {}): MenuState {
  return { lang: 'pt-BR', difficulty: 'medium', focus: 'language', ...overrides };
}

function noAction() {
  return { toggleFocus: false, direction: 0 as const, confirm: false };
}

describe('advanceMenu', () => {
  it('does nothing when no action fired', () => {
    const state = baseState();
    const { next, start } = advanceMenu(state, noAction());
    expect(next).toEqual(state);
    expect(start).toBe(false);
  });

  it('toggles focus between language and difficulty', () => {
    const { next: toDifficulty } = advanceMenu(baseState({ focus: 'language' }), { ...noAction(), toggleFocus: true });
    expect(toDifficulty.focus).toBe('difficulty');

    const { next: toLanguage } = advanceMenu(baseState({ focus: 'difficulty' }), { ...noAction(), toggleFocus: true });
    expect(toLanguage.focus).toBe('language');
  });

  it('changes language when focus is on language and a direction is pressed', () => {
    const { next } = advanceMenu(baseState({ focus: 'language', lang: 'pt-BR' }), { ...noAction(), direction: 1 });
    expect(next.lang).toBe('en');
    expect(next.difficulty).toBe('medium'); // untouched
  });

  it('changes difficulty when focus is on difficulty and a direction is pressed', () => {
    const { next } = advanceMenu(baseState({ focus: 'difficulty', difficulty: 'medium' }), {
      ...noAction(),
      direction: 1,
    });
    expect(next.difficulty).toBe('hard');
    expect(next.lang).toBe('pt-BR'); // untouched
  });

  it('a direction press is ignored by the field that is not focused', () => {
    const { next } = advanceMenu(baseState({ focus: 'language', difficulty: 'medium' }), {
      ...noAction(),
      direction: 1,
    });
    expect(next.difficulty).toBe('medium');
  });

  it('applies toggleFocus before direction, so both in one frame affects the newly-focused field', () => {
    const { next } = advanceMenu(baseState({ focus: 'language', difficulty: 'medium' }), {
      toggleFocus: true,
      direction: 1,
      confirm: false,
    });
    expect(next.focus).toBe('difficulty');
    expect(next.difficulty).toBe('hard'); // the direction acted on difficulty, not language
    expect(next.lang).toBe('pt-BR');
  });

  it('reports start=true only when confirm is pressed', () => {
    expect(advanceMenu(baseState(), noAction()).start).toBe(false);
    expect(advanceMenu(baseState(), { ...noAction(), confirm: true }).start).toBe(true);
  });

  it('confirm does not change lang/difficulty/focus by itself', () => {
    const state = baseState({ lang: 'es', difficulty: 'hard', focus: 'difficulty' });
    const { next } = advanceMenu(state, { ...noAction(), confirm: true });
    expect(next).toEqual(state);
  });
});
