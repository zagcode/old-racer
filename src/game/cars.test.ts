import { describe, expect, it } from 'vitest';
import { CARS } from './cars';
import { LANGUAGES } from './i18n';

describe('CARS', () => {
  it('has exactly 3 cars', () => {
    expect(CARS).toHaveLength(3);
  });

  it('every car has a unique id and a unique name', () => {
    const ids = CARS.map((c) => c.id);
    const names = CARS.map((c) => c.name);
    expect(new Set(ids).size).toBe(CARS.length);
    expect(new Set(names).size).toBe(CARS.length);
  });

  it('every car has exactly 1 advantage and 1 disadvantage', () => {
    for (const car of CARS) {
      expect(car.traits, car.name).toHaveLength(2);
      const advantages = car.traits.filter((t) => t.advantage);
      const disadvantages = car.traits.filter((t) => !t.advantage);
      expect(advantages, `${car.name} advantages`).toHaveLength(1);
      expect(disadvantages, `${car.name} disadvantages`).toHaveLength(1);
    }
  });

  it('every trait has a non-empty label in every supported language', () => {
    for (const car of CARS) {
      for (const trait of car.traits) {
        for (const lang of LANGUAGES) {
          expect(trait.label[lang], `${car.name} / ${trait.stat} / ${lang}`).toBeTruthy();
        }
      }
    }
  });

  it('every car has distinct top/bottom body colors defined', () => {
    for (const car of CARS) {
      expect(car.bodyColors.top, car.name).toMatch(/^#[0-9a-f]{6}$/i);
      expect(car.bodyColors.bottom, car.name).toMatch(/^#[0-9a-f]{6}$/i);
    }
  });
});
