import { useState } from 'react';
import { Lock, LockOpen, RotateCcw, KeyRound } from 'lucide-react';
import type { BestRecord, PublicRoom } from '../types/game.ts';
import { formatClock } from '../utils/format.ts';

interface SideRailProps {
  rooms: PublicRoom[];
  currentDoorIndex: number;
  unlockedCount: number;
  totalAttempts: number;
  totalHintsUsed: number;
  bestRecord: BestRecord | null;
  scratchpad: string;
  onScratchpadChange: (val: string) => void;
  onReset: () => void;
}

const ASCII_SAMPLES = [
  ['A', 65], ['B', 66], ['C', 67], ['D', 68], ['E', 69],
  ['F', 70], ['G', 71], ['H', 72], ['I', 73], ['J', 74],
  ['K', 75], ['L', 76], ['M', 77], ['N', 78], ['O', 79],
  ['P', 80], ['Q', 81], ['R', 82], ['S', 83], ['T', 84],
  ['U', 85], ['V', 86], ['W', 87], ['X', 88], ['Y', 89], ['Z', 90],
] as const;

export function SideRail({
  rooms,
  currentDoorIndex,
  unlockedCount,
  totalAttempts,
  totalHintsUsed,
  bestRecord,
  scratchpad,
  onScratchpadChange,
  onReset,
}: SideRailProps) {
  const [helperTab, setHelperTab] = useState<'ascii' | 'notes'>('ascii');

  return (
    <aside className="flex flex-col gap-5">
      {/* 5-door vertical schematic */}
      <div className="border border-[#193824] bg-[#09100b] p-4 sm:p-5">
        <h2 className="mb-3.5 text-xs font-semibold text-[#86efac]">
          Eshiklar xaritasi
        </h2>

        <ol className="relative space-y-2.5">
          {rooms.map((room, idx) => {
            const isUnlocked = idx < unlockedCount;
            const isActive = idx === currentDoorIndex && !isUnlocked;

            return (
              <li
                key={room.id}
                className={`flex items-center justify-between gap-3 border px-3 py-2 text-xs transition-colors ${
                  isUnlocked
                    ? 'border-[#2a6340] bg-[#0b180f] text-[#4ade80]'
                    : isActive
                      ? 'border-[#fbbf24]/60 bg-[#141005] text-[#fbbf24]'
                      : 'border-[#193824]/70 bg-[#060b07] text-[#336b48]'
                }`}
              >
                <div className="flex min-w-0 items-center gap-2">
                  {isUnlocked ? (
                    <LockOpen className="h-3.5 w-3.5 shrink-0 text-[#4ade80]" aria-hidden="true" />
                  ) : isActive ? (
                    <KeyRound className="h-3.5 w-3.5 shrink-0 text-[#fbbf24]" aria-hidden="true" />
                  ) : (
                    <Lock className="h-3.5 w-3.5 shrink-0 text-[#336b48]" aria-hidden="true" />
                  )}
                  <span className="truncate tabular-nums">
                    {room.id}. {room.title}
                  </span>
                </div>
                <span className="shrink-0 text-[10px] font-semibold whitespace-nowrap">
                  {isUnlocked ? 'OCHIQ' : isActive ? 'FAOL' : 'QULFLI'}
                </span>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Session metrics (unboxed clean rows) */}
      <div className="border border-[#193824] bg-[#09100b] p-4 sm:p-5">
        <h2 className="mb-3 text-xs font-semibold text-[#86efac]">
          Sessiya ko'rsatkichlari
        </h2>

        <dl className="divide-y divide-[#193824]/70 text-xs tabular-nums">
          <div className="flex items-center justify-between py-2">
            <dt className="text-[#5ea878]">Ochilgan eshiklar</dt>
            <dd className="font-semibold text-[#86efac]">{unlockedCount} / {rooms.length}</dd>
          </div>
          <div className="flex items-center justify-between py-2">
            <dt className="text-[#5ea878]">Jami urinishlar</dt>
            <dd className="font-semibold text-[#86efac]">{totalAttempts}</dd>
          </div>
          <div className="flex items-center justify-between py-2">
            <dt className="text-[#5ea878]">AI yordamlar</dt>
            <dd className="font-semibold text-[#fbbf24]">{totalHintsUsed}</dd>
          </div>
          {bestRecord && (
            <div className="flex items-center justify-between pt-2">
              <dt className="text-[#5ea878]">Rekord vaqt</dt>
              <dd className="font-semibold text-[#4ade80]">{formatClock(bestRecord.elapsedSeconds)}</dd>
            </div>
          )}
        </dl>
      </div>

      {/* Real helper tool: ASCII / Alphabet Reference & Scratchpad */}
      <div className="border border-[#193824] bg-[#09100b] p-4 sm:p-5">
        <div className="mb-3 flex items-center gap-1 border border-[#193824] bg-[#050806] p-1">
          <button
            type="button"
            onClick={() => setHelperTab('ascii')}
            className={`flex-1 py-1.5 text-[11px] font-medium transition-colors whitespace-nowrap ${
              helperTab === 'ascii'
                ? 'bg-[#12291a] text-[#86efac]'
                : 'text-[#5ea878] hover:text-[#86efac]'
            }`}
          >
            Alifbo / ASCII
          </button>
          <button
            type="button"
            onClick={() => setHelperTab('notes')}
            className={`flex-1 py-1.5 text-[11px] font-medium transition-colors whitespace-nowrap ${
              helperTab === 'notes'
                ? 'bg-[#12291a] text-[#86efac]'
                : 'text-[#5ea878] hover:text-[#86efac]'
            }`}
          >
            Qoralama
          </button>
        </div>

        {helperTab === 'ascii' ? (
          <div className="space-y-3">
            <p className="text-[11px] text-[#5ea878]">
              Ikkilik vaznlar: <span className="text-[#86efac] tabular-nums">64 · 32 · 16 · 8 · 4 · 2 · 1</span>
            </p>
            <div className="grid grid-cols-5 gap-1 text-center text-[11px] tabular-nums">
              {ASCII_SAMPLES.map(([letter, code]) => (
                <div
                  key={letter}
                  className="border border-[#193824]/70 bg-[#050806] py-1"
                >
                  <span className="font-semibold text-[#86efac]">{letter}</span>
                  <span className="ml-1 text-[10px] text-[#5ea878]">{code}</span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            <label htmlFor="escape-scratchpad" className="sr-only">
              Shaxsiy qoralama
            </label>
            <textarea
              id="escape-scratchpad"
              value={scratchpad}
              onChange={(e) => onScratchpadChange(e.target.value)}
              rows={6}
              placeholder="Hisob-kitob yoki shifr yechish uchun qoralama..."
              className="w-full resize-none border border-[#193824] bg-[#050806] p-2.5 text-xs leading-relaxed text-[#86efac] placeholder:text-[#336b48] focus:border-[#4ade80] focus:outline-none"
            />
          </div>
        )}
      </div>

      {/* Restart control */}
      <button
        type="button"
        onClick={onReset}
        className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 border border-[#193824] bg-[#09100b] px-4 py-2 text-xs font-medium text-[#5ea878] transition-colors hover:border-[#2a6340] hover:text-[#86efac] whitespace-nowrap"
      >
        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Qaytadan boshlash</span>
      </button>
    </aside>
  );
}
