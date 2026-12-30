import { RotateCcw, ShieldCheck, ShieldAlert } from 'lucide-react';
import type { BestRecord } from '../types/game.ts';
import { computeRank, formatClock, formatDurationUz } from '../utils/format.ts';

interface EndScreenProps {
  outcome: 'VICTORY' | 'TIMEOUT';
  elapsedSeconds: number;
  remainingSeconds: number;
  unlockedCount: number;
  totalDoors: number;
  totalAttempts: number;
  totalHintsUsed: number;
  bestRecord: BestRecord | null;
  isNewRecord: boolean;
  onRestart: () => void;
}

export function EndScreen({
  outcome,
  elapsedSeconds,
  remainingSeconds,
  unlockedCount,
  totalDoors,
  totalAttempts,
  totalHintsUsed,
  bestRecord,
  isNewRecord,
  onRestart,
}: EndScreenProps) {
  const isVictory = outcome === 'VICTORY';
  const rank = computeRank(elapsedSeconds, totalHintsUsed);

  return (
    <main className="mx-auto flex w-full max-w-[780px] flex-1 flex-col justify-center px-4 py-10 md:px-6">
      <div
        className={`animate-fade-in border bg-[#09100b] ${
          isVictory ? 'border-[#2a6340]' : 'border-[#f87171]/50'
        }`}
      >
        <div
          className={`flex items-center justify-between border-b px-5 py-2.5 text-xs ${
            isVictory
              ? 'border-[#193824] bg-[#060f09] text-[#4ade80]'
              : 'border-[#f87171]/30 bg-[#140808] text-[#f87171]'
          }`}
        >
          <span>{isVictory ? 'Tizim xabari · Chiqish tasdiqlandi' : 'Tizim xabari · Vaqt tugadi'}</span>
          <span className="tabular-nums">{unlockedCount} / {totalDoors} eshik</span>
        </div>

        <div className="p-6 sm:p-10">
          <div className="flex items-start gap-3">
            {isVictory ? (
              <ShieldCheck className="mt-1 h-7 w-7 shrink-0 text-[#4ade80]" aria-hidden="true" />
            ) : (
              <ShieldAlert className="mt-1 h-7 w-7 shrink-0 text-[#f87171]" aria-hidden="true" />
            )}
            <div>
              <h1
                className={`text-balance text-2xl font-bold tracking-tight sm:text-3xl ${
                  isVictory ? 'text-[#86efac] phosphor-glow' : 'text-[#f87171] danger-glow'
                }`}
              >
                {isVictory ? 'Tabriklaymiz, siz qochib chiqdingiz!' : 'Server xonasi bloklandi'}
              </h1>
              <p className="mt-2 max-w-[56ch] text-sm leading-relaxed text-[#5ea878]">
                {isVictory
                  ? rank.note
                  : `10 daqiqalik vaqt tugadi. Siz ${totalDoors} ta eshikdan ${unlockedCount} tasini ochishga ulgurdingiz.`}
              </p>
              {isVictory && (
                <p className="mt-2 text-xs text-[#86efac]">
                  Unvon: <span className="font-bold text-[#4ade80]">{rank.title}</span>
                  {isNewRecord && (
                    <span className="ml-2 text-[#fbbf24]">· Yangi shaxsiy rekord</span>
                  )}
                </p>
              )}
            </div>
          </div>

          {/* Summary grid */}
          <dl className="mt-8 grid grid-cols-2 gap-4 border-y border-[#193824] py-6 tabular-nums sm:grid-cols-4">
            <div>
              <dt className="text-[11px] text-[#5ea878]">Sarflangan vaqt</dt>
              <dd className="mt-1 text-lg font-bold text-[#86efac]">
                {formatClock(elapsedSeconds)}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] text-[#5ea878]">Qolgan vaqt</dt>
              <dd className="mt-1 text-lg font-bold text-[#86efac]">
                {formatClock(remainingSeconds)}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] text-[#5ea878]">Jami urinish</dt>
              <dd className="mt-1 text-lg font-bold text-[#86efac]">
                {totalAttempts}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] text-[#5ea878]">AI yordamlar</dt>
              <dd className="mt-1 text-lg font-bold text-[#fbbf24]">
                {totalHintsUsed}
              </dd>
            </div>
          </dl>

          <div className="mt-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-xs text-[#5ea878] tabular-nums">
              {bestRecord ? (
                <>
                  Rekord natija:{' '}
                  <span className="font-semibold text-[#86efac]">
                    {formatDurationUz(bestRecord.elapsedSeconds)}
                  </span>{' '}
                  ({bestRecord.hintsUsed} ta yordam)
                </>
              ) : (
                <span>Barcha bosqichlarni qayta sinab ko'rishingiz mumkin.</span>
              )}
            </div>

            <button
              type="button"
              onClick={onRestart}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 border border-[#4ade80] bg-[#4ade80] px-6 py-2.5 text-sm font-bold text-[#050806] transition-colors hover:bg-[#86efac] whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>{isVictory ? "Qaytadan o'ynash" : 'Qaytadan urinish'}</span>
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
