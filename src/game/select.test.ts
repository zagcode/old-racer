import { describe, expect, it } from 'vitest';
import { advanceSelect, type SelectActions, type SelectState } from './select';

const RACER_COUNT = 5;
const CAR_COUNT = 3;

function baseState(overrides: Partial<SelectState> = {}): SelectState {
  return { racerIndex: 0, carIndex: 0, focus: 'racer', ...overrides };
}

function noAction(): SelectActions {
  return { toggleFocus: false, direction: 0, confirm: false };
}

function advance(state: SelectState, actions: SelectActions) {
  return advanceSelect(state, actions, RACER_COUNT, CAR_COUNT);
}

describe('advanceSelect', () => {
  it('does nothing when no action fired', () => {
    const state = baseState();
    const { next, start } = advance(state, noAction());
    expect(next).toEqual(state);
    expect(start).toBe(false);
  });

  it('toggles focus between racer and car', () => {
    const { next: toCar } = advance(baseState({ focus: 'racer' }), { ...noAction(), toggleFocus: true });
    expect(toCar.focus).toBe('car');

    const { next: toRacer } = advance(baseState({ focus: 'car' }), { ...noAction(), toggleFocus: true });
    expect(toRacer.focus).toBe('racer');
  });

  it('cycles the racer index when focused on racer, wrapping at both ends', () => {
    const { next: forward } = advance(baseState({ focus: 'racer', racerIndex: 0 }), { ...noAction(), direction: 1 });
    expect(forward.racerIndex).toBe(1);

    const { next: wrapForward } = advance(baseState({ focus: 'racer', racerIndex: RACER_COUNT - 1 }), {
      ...noAction(),
      direction: 1,
    });
    expect(wrapForward.racerIndex).toBe(0);

    const { next: wrapBackward } = advance(baseState({ focus: 'racer', racerIndex: 0 }), {
      ...noAction(),
      direction: -1,
    });
    expect(wrapBackward.racerIndex).toBe(RACER_COUNT - 1);
  });

  it('cycles the car index when focused on car, wrapping at both ends', () => {
    const { next: forward } = advance(baseState({ focus: 'car', carIndex: 0 }), { ...noAction(), direction: 1 });
    expect(forward.carIndex).toBe(1);

    const { next: wrapForward } = advance(baseState({ focus: 'car', carIndex: CAR_COUNT - 1 }), {
      ...noAction(),
      direction: 1,
    });
    expect(wrapForward.carIndex).toBe(0);
  });

  it('a direction press only affects the focused field', () => {
    const { next: racerFocused } = advance(baseState({ focus: 'racer', carIndex: 1 }), { ...noAction(), direction: 1 });
    expect(racerFocused.carIndex).toBe(1); // untouched

    const { next: carFocused } = advance(baseState({ focus: 'car', racerIndex: 2 }), { ...noAction(), direction: 1 });
    expect(carFocused.racerIndex).toBe(2); // untouched
  });

  it('applies toggleFocus before direction, so both in one frame act on the newly-focused field', () => {
    const { next } = advance(baseState({ focus: 'racer', racerIndex: 0, carIndex: 0 }), {
      toggleFocus: true,
      direction: 1,
      confirm: false,
    });
    expect(next.focus).toBe('car');
    expect(next.carIndex).toBe(1); // direction acted on car, not racer
    expect(next.racerIndex).toBe(0);
  });

  it('reports start=true only when confirm is pressed', () => {
    expect(advance(baseState(), noAction()).start).toBe(false);
    expect(advance(baseState(), { ...noAction(), confirm: true }).start).toBe(true);
  });

  it('confirm does not change racer/car/focus by itself', () => {
    const state = baseState({ racerIndex: 3, carIndex: 2, focus: 'car' });
    const { next } = advance(state, { ...noAction(), confirm: true });
    expect(next).toEqual(state);
  });
});
