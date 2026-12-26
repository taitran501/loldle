import { describe, expect, it } from 'vitest';
import { Champion } from '../../src/types';
import { buildShareText, formatClassicGuessRow } from '../../src/utils/share';
import { compareChampions } from '../../src/utils/compare';

const makeChamp = (overrides: Partial<Champion> & Pick<Champion, 'id' | 'name'>): Champion => ({
  numericId: 1,
  title: '',
  gender: 'Female',
  positions: ['Middle'],
  species: ['Vastayan'],
  resource: 'Mana',
  rangeType: ['Ranged'],
  regions: ['Ionia'],
  releaseYear: 2011,
  iconUrl: `/assets/champions/${overrides.id}.png`,
  abilities: [],
  quotes: [],
  emojis: [],
  emojiClueStatus: 'unavailable',
  skins: [],
  ...overrides,
});

describe('share text formatter', () => {
  const target = makeChamp({ id: 'Ahri', name: 'Ahri' });
  const partialGuess = makeChamp({
    id: 'Yasuo',
    name: 'Yasuo',
    gender: 'Male',
    positions: ['Middle', 'Top'],
    species: ['Human'],
    resource: 'Flow',
    rangeType: ['Melee'],
    regions: ['Ionia'],
    releaseYear: 2013,
  });
  const olderGuess = makeChamp({
    id: 'Annie',
    name: 'Annie',
    gender: 'Female',
    positions: ['Middle'],
    species: ['Human'],
    resource: 'Mana',
    rangeType: ['Ranged'],
    regions: ['Noxus'],
    releaseYear: 2009,
  });

  it('formats Classic comparison rows with green, orange, red, and year arrows', () => {
    expect(formatClassicGuessRow(compareChampions(target, target))).toBe('🟩🟩🟩🟩🟩🟩🟩');
    expect(formatClassicGuessRow(compareChampions(target, partialGuess))).toBe('🟥🟧🟥🟥🟥🟩⬇️');
    expect(formatClassicGuessRow(compareChampions(target, olderGuess))).toBe('🟩🟩🟥🟩🟩🟥⬆️');
  });

  it('orders Classic share grid chronologically (oldest first)', () => {
    // guesses prop is stored newest-first
    const text = buildShareText({
      mode: 'classic',
      playType: 'daily',
      guessCount: 2,
      streak: 1,
      dateStr: '2026-12-26',
      origin: 'https://loldle.example',
      target,
      guesses: [target, partialGuess],
    });

    expect(text).toBe([
      'LoLdle (CLASSIC) - Daily 2026-12-26',
      'Guesses: 2',
      '🟥🟧🟥🟥🟥🟩⬇️',
      '🟩🟩🟩🟩🟩🟩🟩',
      'Play at: https://loldle.example',
    ].join('\n'));
  });

  it('truncates Classic share grid cleanly when guesses exceed 8', () => {
    const guesses = [target, ...Array.from({ length: 9 }, () => partialGuess)];
    const text = buildShareText({
      mode: 'classic',
      playType: 'unlimited',
      guessCount: guesses.length,
      streak: 3,
      dateStr: '2026-12-26',
      origin: 'https://loldle.example',
      target,
      guesses,
    });

    expect(text).toContain('LoLdle (CLASSIC) - Streak 3 🔥');
    expect(text).toContain('… (+3 more)');
    expect(text.trim().endsWith('Play at: https://loldle.example')).toBe(true);
  });

  it('includes bonus outcome for Ability/Splash and omits grid for non-Classic modes', () => {
    const text = buildShareText({
      mode: 'ability',
      playType: 'daily',
      guessCount: 3,
      streak: 2,
      dateStr: '2026-12-26',
      origin: 'https://loldle.example',
      bonus: { status: 'correct', selectionKey: 'Q' },
    });

    expect(text).toBe([
      'LoLdle (ABILITY) - Daily 2026-12-26',
      'Guesses: 3',
      'Bonus: ✅',
      'Play at: https://loldle.example',
    ].join('\n'));
  });
});
