import React, { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { AbilityKey, BonusState, Champion, GameMode, PlayType, Skin } from '../types';
import { getChampionIconUrl } from '../utils/constants';
import { getTimeUntilNextUtcDay } from '../utils/daily';
import {
  Trophy,
  ArrowRight,
  Share2,
  X,
  Flame,
  Clock,
  Swords,
  Quote as QuoteIcon,
  Sparkles,
  Smile,
  Image as ImageIcon,
  ArrowUpDown,
  ShoppingBag,
  Flag,
} from 'lucide-react';

interface VictoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  champion: Champion;
  skin?: Skin;
  mode: GameMode;
  guessCount: number;
  playType: PlayType;
  streak: number;
  abilityKey?: AbilityKey;
  bonus?: BonusState;
  isSurrendered?: boolean;
  emojiModeEnabled?: boolean;
  onNextRound: () => void;
  onShare: () => void;
  onSelectMode: (mode: GameMode) => void;
}

export const VictoryModal: React.FC<VictoryModalProps> = ({
  isOpen,
  onClose,
  champion,
  skin,
  mode,
  guessCount,
  playType,
  streak,
  abilityKey,
  bonus,
  isSurrendered = false,
  emojiModeEnabled = true,
  onNextRound,
  onShare,
  onSelectMode,
}) => {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const [imageError, setImageError] = useState(false);
  const [usingFallback, setUsingFallback] = useState(false);
  const [nextDailyCountdown, setNextDailyCountdown] = useState(() => getTimeUntilNextUtcDay());
  const isUnlimited = playType === 'unlimited';
  const selectedBonusSkin = bonus?.selectionSkinId === undefined
    ? undefined
    : champion.skins.find(candidate => candidate.id === bonus.selectionSkinId);

  useEffect(() => {
    if (!isOpen) return;
    openerRef.current = document.activeElement as HTMLElement;
    window.setTimeout(() => closeButtonRef.current?.focus(), 0);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      openerRef.current?.focus();
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    setImageError(false);
    setUsingFallback(false);
  }, [champion.id, skin?.id]);

  useEffect(() => {
    if (isOpen && !isSurrendered) {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#c8aa6e', '#f0e6d2', '#0ac8b9', '#f59e0b'],
      });
    }
  }, [isOpen, isSurrendered]);

  useEffect(() => {
    if (!isOpen || isUnlimited) return;
    setNextDailyCountdown(getTimeUntilNextUtcDay());
    const interval = window.setInterval(() => {
      setNextDailyCountdown(getTimeUntilNextUtcDay());
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isOpen, isUnlimited]);

  if (!isOpen) return null;

  const allModes: { id: GameMode; label: string; icon: React.ReactNode }[] = [
    { id: 'classic', label: 'Classic', icon: <Swords className="w-3.5 h-3.5" /> },
    { id: 'quote', label: 'Quote', icon: <QuoteIcon className="w-3.5 h-3.5" /> },
    { id: 'ability', label: 'Ability', icon: <Sparkles className="w-3.5 h-3.5" /> },
    { id: 'emoji', label: 'Emoji', icon: <Smile className="w-3.5 h-3.5" /> },
    { id: 'splash', label: 'Splash', icon: <ImageIcon className="w-3.5 h-3.5" /> },
    { id: 'higherlower', label: 'High/Low', icon: <ArrowUpDown className="w-3.5 h-3.5" /> },
    { id: 'item', label: 'Items', icon: <ShoppingBag className="w-3.5 h-3.5" /> },
  ];
  const otherModes = allModes.filter(m => m.id !== mode && (m.id !== 'emoji' || emojiModeEnabled));
  const primaryImage = skin?.splashFullUrl || `https://ddragon.leagueoflegends.com/cdn/img/champion/splash/${champion.id}_0.jpg`;
  const fallbackImage = getChampionIconUrl(champion.id);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm transition-opacity duration-300 animate-fade-in" data-testid="victory-modal">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="victory-modal-title"
        className={`w-full max-w-md bg-[#1e2328] border-2 ${isSurrendered ? 'border-rose-600/70 shadow-[0_0_40px_rgba(225,29,72,0.3)]' : 'border-[#c8aa6e] shadow-[0_0_40px_rgba(200,170,110,0.35)]'} rounded-2xl overflow-hidden relative animate-flip-in`}
      >
        <button
          ref={closeButtonRef}
          type="button"
          aria-label="Close result"
          onClick={onClose}
          className="absolute top-3 right-3 p-1.5 text-[#a09b8c] hover:text-[#f0e6d2] rounded-full hover:bg-white/10 z-10 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="relative h-44 sm:h-48 overflow-hidden bg-[#091428]">
          {!imageError ? (
            <img
              src={usingFallback ? fallbackImage : primaryImage}
              alt={champion.name}
              onError={() => {
                if (!usingFallback) setUsingFallback(true);
                else setImageError(true);
              }}
              className="w-full h-full object-cover object-center scale-105"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-[#a09b8c] text-sm">Image unavailable</div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#1e2328] via-[#1e2328]/50 to-transparent" />

          {isSurrendered ? (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-[#091428]/90 backdrop-blur px-4 py-1 rounded-full border border-rose-500/60 text-rose-400 text-xs font-bold uppercase tracking-wider shadow-lg">
              <Flag className="w-3.5 h-3.5 text-rose-400" />
              <span>Surrendered</span>
            </div>
          ) : (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-[#091428]/85 backdrop-blur px-4 py-1 rounded-full border border-[#c8aa6e] text-[#c8aa6e] text-xs font-bold uppercase tracking-wider shadow-lg">
              <Trophy className="w-3.5 h-3.5 text-amber-400" />
              <span>Victory!</span>
            </div>
          )}

          <div className="absolute bottom-3 left-0 right-0 text-center px-4">
            {isSurrendered && <span className="text-[11px] uppercase tracking-wider text-rose-300 font-bold block mb-0.5">The answer was</span>}
            <h3 id="victory-modal-title" className="text-2xl sm:text-3xl font-bold font-serif text-[#f0e6d2] tracking-wide drop-shadow">
              {champion.name}
            </h3>
            {mode === 'ability' && abilityKey && (
              <div className="mt-1 inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#091428]/85 border border-[#c8aa6e]/40 text-xs text-[#f0e6d2] backdrop-blur shadow-sm">
                <Sparkles className="w-3 h-3 text-amber-400" />
                <span>{champion.abilities.find(a => a.key === abilityKey)?.name || 'Ability'} ({abilityKey === 'P' ? 'Passive' : `Key: ${abilityKey}`})</span>
                {bonus && bonus.status !== 'pending' && (
                  <span className={`font-bold ml-1 ${bonus.status === 'correct' ? 'text-emerald-400' : bonus.status === 'skipped' ? 'text-[#c8aa6e]' : 'text-rose-400'}`}>
                    {bonus.status === 'correct' ? '✓ Bonus' : bonus.status === 'skipped' ? 'Skipped' : '✗ Missed'}
                  </span>
                )}
              </div>
            )}
            {mode === 'splash' && bonus && bonus.status !== 'pending' && (
              <div className="mt-1 inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#091428]/85 border border-[#c8aa6e]/40 text-xs text-[#f0e6d2] backdrop-blur shadow-sm">
                <ImageIcon className="w-3 h-3 text-amber-400" />
                <span>
                  {bonus.status === 'correct'
                    ? `Bonus skin: ${selectedBonusSkin?.name || 'Correct'}`
                    : bonus.status === 'missed'
                      ? `Bonus missed${selectedBonusSkin ? `: ${selectedBonusSkin.name}` : ''}`
                      : 'Bonus skipped'}
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="p-5 sm:p-6 text-center">
          <div className="flex items-center justify-center gap-6 my-1">
            <div className="flex flex-col items-center">
              <span className="text-2xl font-bold text-[#f0e6d2]">{guessCount}</span>
              <span className="text-xs text-[#a09b8c] uppercase tracking-wider">{guessCount === 1 ? 'Guess' : 'Guesses'}</span>
            </div>

            <div className="h-8 w-[1px] bg-[#785a28]/40" />

            <div className="flex flex-col items-center">
              <div className="flex items-center gap-1">
                <span className="text-2xl font-bold text-amber-400">{streak}</span>
                <Flame className="w-5 h-5 text-amber-400 fill-amber-400" />
              </div>
              <span className="text-xs text-[#a09b8c] uppercase tracking-wider">Streak</span>
            </div>
          </div>

          <div className="flex flex-col gap-2.5 mt-5">
            {isUnlimited ? (
              <button type="button" onClick={onNextRound} className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-[#c8aa6e] to-[#785a28] hover:from-[#e0c488] hover:to-[#967032] text-black font-bold py-3 px-6 rounded-xl shadow-lg transition-all">
                <span>Play Next Champion</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <>
                <div className="flex items-center justify-center gap-1.5 text-xs text-[#a09b8c] bg-[#091428]/70 border border-[#785a28]/30 rounded-lg py-1.5 px-3" data-testid="daily-countdown">
                  <Clock className="w-3.5 h-3.5 text-[#c8aa6e]" aria-hidden="true" />
                  <span>Next Daily in <strong className="text-[#f0e6d2] font-mono tabular-nums">{nextDailyCountdown}</strong></span>
                </div>
                <button type="button" onClick={onShare} className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-500 hover:to-teal-600 text-white font-bold py-3 px-6 rounded-xl shadow-lg transition-all">
                  <Share2 className="w-4 h-4" />
                  <span>Share Results</span>
                </button>
              </>
            )}

            <div className="mt-2 pt-3 border-t border-[#785a28]/30">
              <span className="text-[11px] uppercase tracking-wider font-semibold text-[#a09b8c] block mb-2">Or Switch To Another Mode:</span>
              <div className="grid grid-cols-2 gap-1.5">
                {otherModes.map(m => (
                  <button
                    type="button"
                    key={m.id}
                    onClick={() => {
                      onClose();
                      onSelectMode(m.id);
                    }}
                    className="flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg bg-[#091428] hover:bg-[#c8aa6e]/20 text-xs font-semibold text-[#c8aa6e] border border-[#785a28]/40 hover:border-[#c8aa6e] transition-all"
                  >
                    {m.icon}
                    <span>{m.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {isUnlimited && (
              <button type="button" onClick={onShare} className="w-full flex items-center justify-center gap-1.5 text-[#a09b8c] hover:text-[#f0e6d2] text-xs transition py-1 mt-1">
                <Share2 className="w-3.5 h-3.5" />
                <span>Share Streak ({streak})</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
