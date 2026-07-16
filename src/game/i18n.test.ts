import { describe, expect, it } from 'vitest';
import { cycleLanguage, LANGUAGES, STRINGS } from './i18n';

describe('STRINGS', () => {
  it('has a complete translation for every supported language', () => {
    const keys = Object.keys(STRINGS['pt-BR']);
    for (const lang of LANGUAGES) {
      for (const key of keys) {
        const value = STRINGS[lang][key as keyof (typeof STRINGS)['pt-BR']];
        expect(value, `${lang}.${key} should not be empty`).toBeTruthy();
      }
    }
  });
});

describe('cycleLanguage', () => {
  it('moves forward and wraps around', () => {
    expect(cycleLanguage('pt-BR', 1)).toBe('en');
    expect(cycleLanguage('en', 1)).toBe('es');
    expect(cycleLanguage('es', 1)).toBe('pt-BR');
  });

  it('moves backward and wraps around', () => {
    expect(cycleLanguage('pt-BR', -1)).toBe('es');
    expect(cycleLanguage('es', -1)).toBe('en');
  });
});
