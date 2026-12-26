import { BonusState, Champion, ClassicComparison, GameMode, MatchStatus, PlayType } from '../types';
import { compareChampions } from './compare';

const statusToEmoji = (status: MatchStatus): string => {
  switch (status) {
    case 'correct':
      return '🟩';
    case 'partial':
      return '🟧';
    case 'incorrect':
    default:
      return '🟥';
  }
};

export function formatClassicGuessRow(comparison: ClassicComparison): string {
  const yearEmoji = comparison.releaseYearMatch.status === 'correct'
    ? '🟩'
    : comparison.releaseYearMatch.direction === 'higher'
      ? '⬆️'
      : '⬇️';

  return [
    statusToEmoji(comparison.genderMatch),
    statusToEmoji(comparison.positionsMatch),
    statusToEmoji(comparison.speciesMatch),
    statusToEmoji(comparison.resourceMatch),
    statusToEmoji(comparison.rangeTypeMatch),
    statusToEmoji(comparison.regionsMatch),
    yearEmoji,
  ].join('');
}

export interface BuildShareTextParams {
  mode: GameMode;
  playType: PlayType;
  guessCount: number;
  streak: number;
  dateStr: string;
  origin: string;
  target?: Champion;
  guesses?: Champion[];
  bonus?: BonusState;
  isSurrendered?: boolean;
}

export function buildShareText({
  mode,
  playType,
  guessCount,
  streak,
  dateStr,
  origin,
  target,
  guesses,
  bonus,
  isSurrendered = false,
}: BuildShareTextParams): string {
  const header = `LoLdle (${mode.toUpperCase()}) - ${
    playType === 'unlimited' ? `Streak ${streak} 🔥` : `Daily ${dateStr}`
  }`;
  const summary = isSurrendered
    ? `Surrendered after ${guessCount} ${guessCount === 1 ? 'guess' : 'guesses'}`
    : `Guesses: ${guessCount}`;

  const lines: string[] = [header, summary];

  if (mode === 'classic' && target && guesses && guesses.length > 0) {
    // Stored newest-first; share chronologically (oldest-first).
    const rows = [...guesses].reverse().map(guess => formatClassicGuessRow(compareChampions(target, guess)));
    if (rows.length > 8) {
      const hiddenCount = rows.length - 7;
      lines.push(...rows.slice(0, 4), `… (+${hiddenCount} more)`, ...rows.slice(-3));
    } else {
      lines.push(...rows);
    }
  }

  if ((mode === 'ability' || mode === 'splash') && bonus && bonus.status !== 'pending' && bonus.status !== 'skipped') {
    lines.push(`Bonus: ${bonus.status === 'correct' ? '✅' : '❌'}`);
  }

  lines.push(`Play at: ${origin}`);
  return lines.join('\n');
}
