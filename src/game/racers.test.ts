import { describe, expect, it } from 'vitest';
import { RACERS } from './racers';
import { LANGUAGES } from './i18n';

describe('RACERS', () => {
  it('has exactly 5 racers', () => {
    expect(RACERS).toHaveLength(5);
  });

  it('every racer has a unique id and a unique name', () => {
    const ids = RACERS.map((r) => r.id);
    const names = RACERS.map((r) => r.name);
    expect(new Set(ids).size).toBe(RACERS.length);
    expect(new Set(names).size).toBe(RACERS.length);
  });

  it('every racer has exactly 2 advantages and 2 disadvantages', () => {
    for (const racer of RACERS) {
      expect(racer.traits, racer.name).toHaveLength(4);
      const advantages = racer.traits.filter((t) => t.advantage);
      const disadvantages = racer.traits.filter((t) => !t.advantage);
      expect(advantages, `${racer.name} advantages`).toHaveLength(2);
      expect(disadvantages, `${racer.name} disadvantages`).toHaveLength(2);
    }
  });

  it('every trait has a non-empty label in every supported language', () => {
    for (const racer of RACERS) {
      for (const trait of racer.traits) {
        for (const lang of LANGUAGES) {
          expect(trait.label[lang], `${racer.name} / ${trait.stat} / ${lang}`).toBeTruthy();
        }
      }
    }
  });

  it('no racer has two traits touching the same stat (advantages and disadvantages must be distinguishable)', () => {
    for (const racer of RACERS) {
      const stats = racer.traits.map((t) => t.stat);
      expect(new Set(stats).size, racer.name).toBe(stats.length);
    }
  });
});
