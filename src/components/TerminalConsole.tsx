import { useEffect, useRef, useState } from 'react';
import { CornerDownLeft, Lightbulb, LockOpen, ArrowRight, Loader2 } from 'lucide-react';
import type { PublicRoom, TerminalLogEntry } from '../types/game.ts';

interface TerminalConsoleProps {
  room: PublicRoom;
  totalDoors: number;
  logs: TerminalLogEntry[];
  answer: string;
  submitting: boolean;
  hintLoading: boolean;
  unlockedBanner: string | null;
  errorShake: boolean;
  hintsUsedInRoom: number;
  onAnswerChange: (value: string) => void;
  onSubmit: () => void;
  onRequestHint: () => void;
  onProceedNext: () => void;
}

export function TerminalConsole({
  room,
  totalDoors,
  logs,
  answer,
  submitting,
  hintLoading,
  unlockedBanner,
  errorShake,
  hintsUsedInRoom,
  onAnswerChange,
  onSubmit,
  onRequestHint,
  onProceedNext,
}: TerminalConsoleProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const logEndRef = useRef<HTMLDivElement>(null);
  const [cursorFocused, setCursorFocused] = useState(true);

  useEffect(() => {
    if (!unlockedBanner) {
      inputRef.current?.focus();
      return;
    }
    const handleEnterNext = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && document.activeElement?.tagName !== 'TEXTAREA') {
        e.preventDefault();
        onProceedNext();
      }
    };
    window.addEventListener('keydown', handleEnterNext);
    return () => window.removeEventListener('keydown', handleEnterNext);
  }, [room.id, unlockedBanner, onProceedNext]);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [logs.length, hintLoading, unlockedBanner]);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (unlockedBanner) {
      onProceedNext();
      return;
    }
    onSubmit();
  };

  const getLogStyle = (kind: TerminalLogEntry['kind']) => {
    switch (kind) {
      case 'success':
        return 'text-[#4ade80]';
      case 'error':
        return 'text-[#f87171]';
      case 'hint':
        return 'text-[#fbbf24]';
      case 'warning':
        return 'text-[#fbbf24]';
      case 'attempt':
        return 'text-[#86efac]';
      default:
        return 'text-[#5ea878]';
    }
  };

  const getLogTagStyle = (kind: TerminalLogEntry['kind']) => {
    switch (kind) {
      case 'success':
        return 'text-[#4ade80] font-bold';
      case 'error':
        return 'text-[#f87171] font-bold';
      case 'hint':
        return 'text-[#fbbf24] font-bold';
      case 'warning':
        return 'text-[#fbbf24] font-semibold';
      case 'attempt':
        return 'text-[#5ea878]';
      default:
        return 'text-[#336b48]';
    }
  };

  return (
    <section
      className={`flex min-h-[540px] flex-col border border-[#193824] bg-[#09100b] ${
        errorShake ? 'animate-shake border-[#f87171]/70' : ''
      }`}
      aria-label={`${room.id}-eshik terminali`}
    >
      {/* Window chrome */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#193824] bg-[#060b07] px-4 py-2.5 text-xs sm:px-5">
        <div className="flex items-center gap-2 text-[#86efac] tabular-nums">
          <span className="font-semibold">
            {room.id}-eshik
          </span>
          <span className="text-[#336b48]" aria-hidden="true">·</span>
          <span className="text-[#5ea878]">{room.title}</span>
          <span className="hidden text-[#336b48] sm:inline" aria-hidden="true">·</span>
          <span className="hidden text-[#5ea878] sm:inline">{room.zone}</span>
        </div>
        <span className="text-[11px] text-[#5ea878] whitespace-nowrap">
          {room.category} · {room.answerLengthHint}
        </span>
      </div>

      {/* Puzzle stage */}
      <div className="animate-fade-in border-b border-[#193824] p-5 sm:p-6" key={room.id}>
        <p className="max-w-[70ch] text-sm leading-relaxed text-[#5ea878]">
          {room.story}
        </p>

        <div className="mt-5 border border-[#1f472d] bg-[#050806] p-4 sm:p-5">
          <p className="text-sm font-medium leading-relaxed text-[#86efac] sm:text-[15px]">
            {room.prompt}
          </p>

          {room.displayCode && (
            <div className="mt-4 overflow-x-auto border border-[#193824] bg-[#09120c] px-4 py-3.5 text-center">
              <code className="select-all text-base font-bold tracking-[0.14em] text-[#4ade80] phosphor-glow sm:text-xl">
                {room.displayCode}
              </code>
            </div>
          )}

          {room.note && (
            <p className="mt-3 text-xs leading-relaxed text-[#5ea878]">
              {room.note}
            </p>
          )}
        </div>
      </div>

      {/* Unlock overlay banner (in-flow, never obscuring previous context abruptly) */}
      {unlockedBanner && (
        <div className="animate-fade-in border-b border-[#2a6340] bg-[#0c1d12] px-5 py-4 sm:px-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2.5">
              <LockOpen className="mt-0.5 h-4 w-4 shrink-0 text-[#4ade80]" aria-hidden="true" />
              <div>
                <p className="text-xs font-bold text-[#4ade80] phosphor-glow">
                  {room.id === totalDoors ? 'ASOSIY ESHIK OCHILDI' : `${room.id}-ESHIK OCHILDI`}
                </p>
                <p className="mt-0.5 text-xs text-[#86efac]">{unlockedBanner}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onProceedNext}
              className="inline-flex min-h-[40px] items-center justify-center gap-1.5 border border-[#4ade80] bg-[#4ade80] px-4 py-2 text-xs font-bold text-[#050806] transition-colors hover:bg-[#86efac] whitespace-nowrap shrink-0"
            >
              <span>{room.id === totalDoors ? 'Natijani ko\'rish' : 'Keyingi eshik'}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Terminal log history */}
      <div
        className="flex-1 overflow-y-auto px-4 py-4 sm:px-6"
        style={{ maxHeight: '260px', minHeight: '140px' }}
        aria-live="polite"
      >
        <div className="space-y-2.5 text-xs leading-relaxed sm:text-[13px]">
          {logs.length === 0 ? (
            <p className="text-[#336b48]">
              Javob kutilmoqda. Pastdagi satrga javobni yozing yoki AI ishorasi uchun «Yordam» tugmasini bosing.
            </p>
          ) : (
            logs.map((entry) => (
              <div key={entry.id} className="animate-fade-in flex gap-2.5">
                <span className="hidden shrink-0 text-[11px] text-[#336b48] tabular-nums sm:inline">
                  {entry.timestamp}
                </span>
                <span className={`shrink-0 whitespace-nowrap ${getLogTagStyle(entry.kind)}`}>
                  [{entry.label}]
                </span>
                <span className={`min-w-0 break-words ${getLogStyle(entry.kind)}`}>
                  {entry.text}
                </span>
              </div>
            ))
          )}

          {hintLoading && (
            <div className="flex items-center gap-2 text-[#fbbf24]">
              <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" aria-hidden="true" />
              <span>AI yordamchisi ishora tayyorlamoqda...</span>
            </div>
          )}

          <div ref={logEndRef} />
        </div>
      </div>

      {/* Command input footer */}
      <form
        onSubmit={handleFormSubmit}
        className="border-t border-[#193824] bg-[#060b07] p-4 sm:px-6"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex flex-1 items-center border border-[#2a6340] bg-[#050806] px-3 focus-within:border-[#4ade80]">
            <label
              htmlFor="terminal-answer-input"
              className="mr-2 select-none text-sm font-semibold text-[#4ade80] whitespace-nowrap"
            >
              javob&gt;
            </label>
            <input
              id="terminal-answer-input"
              ref={inputRef}
              type="text"
              value={answer}
              disabled={submitting || Boolean(unlockedBanner)}
              onChange={(e) => onAnswerChange(e.target.value)}
              onFocus={() => setCursorFocused(true)}
              onBlur={() => setCursorFocused(false)}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck={false}
              placeholder={unlockedBanner ? 'Keyingi eshikka o\'tish uchun Enter...' : room.inputPlaceholder}
              className="min-h-[44px] w-full bg-transparent text-sm text-[#86efac] placeholder:text-[#336b48] focus:outline-none disabled:opacity-60"
            />
            {!answer && cursorFocused && !unlockedBanner && (
              <span
                className="terminal-cursor pointer-events-none ml-1 inline-block h-4 w-2 shrink-0 bg-[#4ade80]"
                aria-hidden="true"
              />
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onRequestHint}
              disabled={hintLoading || submitting || Boolean(unlockedBanner)}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 border border-[#fbbf24]/50 bg-[#141005] px-4 py-2 text-xs font-semibold text-[#fbbf24] transition-colors hover:border-[#fbbf24] hover:bg-[#1f1807] disabled:cursor-not-allowed disabled:opacity-45 sm:flex-none whitespace-nowrap"
            >
              {hintLoading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>Yordam{hintsUsedInRoom > 0 ? ` (${hintsUsedInRoom})` : ''}</span>
            </button>

            <button
              type="submit"
              disabled={submitting || (!answer.trim() && !unlockedBanner)}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 border border-[#4ade80] bg-[#4ade80] px-5 py-2 text-xs font-bold text-[#050806] transition-colors hover:bg-[#86efac] disabled:cursor-not-allowed disabled:border-[#193824] disabled:bg-[#0d1610] disabled:text-[#336b48] sm:flex-none whitespace-nowrap"
            >
              {submitting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <CornerDownLeft className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{unlockedBanner ? 'Davom etish' : 'Yuborish'}</span>
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}
