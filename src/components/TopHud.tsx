import { Lock, LockOpen, Volume2, VolumeX, Clock } from 'lucide-react';
import { formatClock } from '../utils/format.ts';
import type { GamePhase } from '../types/game.ts';

interface TopHudProps {
  phase: GamePhase;
  currentDoorIndex: number; // 0..4
  unlockedCount: number; // 0..5
  totalDoors: number;
  remainingSeconds: number;
  muted: boolean;
  onToggleMute: () => void;
}

export function TopHud({
  phase,
  currentDoorIndex,
  unlockedCount,
  totalDoors,
  remainingSeconds,
  muted,
  onToggleMute,
}: TopHudProps) {
  const isCritical = phase === 'PLAYING' && remainingSeconds <= 45;
  const isWarning = phase === 'PLAYING' && remainingSeconds <= 120 && !isCritical;
  const progressPercent = Math.round((unlockedCount / totalDoors) * 100);

  const timerColor = isCritical
    ? 'text-[#f87171] danger-glow'
    : isWarning
      ? 'text-[#fbbf24] amber-glow'
      : 'text-[#4ade80] phosphor-glow';

  const activeDoorDisplay = Math.min(currentDoorIndex + 1, totalDoors);

  return (
    <header className="sticky top-0 z-20 border-b border-[#193824] bg-[#050806]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-4 py-3 md:gap-8 md:px-6">
        {/* Zone 1: Brand Wordmark */}
        <div className="flex items-center shrink-0">
          <span className="text-sm font-bold tracking-tight text-[#86efac] whitespace-nowrap sm:text-base">
            Serverdan Qochish
          </span>
        </div>

        {/* Zone 2: 5-door progress bar */}
        <div
          className="flex min-w-0 flex-1 max-w-md flex-col gap-1.5"
          aria-label={`Eshiklar jarayoni: ${unlockedCount} / ${totalDoors} ochilgan`}
        >
          <div className="flex items-center justify-between gap-2 text-[11px] text-[#5ea878] tabular-nums">
            <span className="truncate whitespace-nowrap">
              {phase === 'TITLE'
                ? '5 ta himoya eshigi'
                : phase === 'VICTORY'
                  ? 'Barcha eshiklar ochiq'
                  : `${activeDoorDisplay}-eshik · ${totalDoors} tadan`}
            </span>
            <span className="whitespace-nowrap shrink-0 text-[#86efac]">
              {unlockedCount}/{totalDoors} ({progressPercent}%)
            </span>
          </div>

          <div className="relative flex items-center gap-1.5">
            {Array.from({ length: totalDoors }).map((_, idx) => {
              const isUnlocked = idx < unlockedCount;
              const isActive = phase === 'PLAYING' && idx === currentDoorIndex && !isUnlocked;

              return (
                <div
                  key={idx}
                  className="flex flex-1 flex-col items-center gap-1"
                  title={`${idx + 1}-eshik: ${isUnlocked ? 'Ochiq' : isActive ? 'Faol' : 'Qulflangan'}`}
                >
                  <div className="h-1.5 w-full overflow-hidden bg-[#102417] border border-[#193824]">
                    <div
                      className={`h-full w-full transition-opacity duration-200 ${
                        isUnlocked
                          ? 'bg-[#4ade80] opacity-100'
                          : isActive
                            ? 'bg-[#fbbf24] opacity-75'
                            : 'opacity-0'
                      }`}
                    />
                  </div>
                  <div className="hidden items-center gap-1 text-[10px] leading-none tabular-nums sm:flex">
                    {isUnlocked ? (
                      <LockOpen className="h-2.5 w-2.5 text-[#4ade80]" aria-hidden="true" />
                    ) : (
                      <Lock
                        className={`h-2.5 w-2.5 ${isActive ? 'text-[#fbbf24]' : 'text-[#336b48]'}`}
                        aria-hidden="true"
                      />
                    )}
                    <span
                      className={
                        isUnlocked
                          ? 'text-[#4ade80]'
                          : isActive
                            ? 'text-[#fbbf24] font-semibold'
                            : 'text-[#336b48]'
                      }
                    >
                      {idx + 1}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Zone 3: 10-minute timer & sound toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <div
            className={`flex items-center gap-1.5 border border-[#193824] bg-[#09100b] px-2.5 py-1.5 sm:px-3 ${
              isCritical ? 'border-[#f87171]/60' : isWarning ? 'border-[#fbbf24]/50' : ''
            }`}
            aria-live={isCritical ? 'assertive' : 'off'}
          >
            <Clock className={`h-3.5 w-3.5 shrink-0 ${timerColor}`} aria-hidden="true" />
            <span className={`text-sm font-bold tabular-nums whitespace-nowrap sm:text-base ${timerColor}`}>
              {formatClock(remainingSeconds)}
            </span>
          </div>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Ovozni yoqish' : 'Ovozni o\'chirish'}
            title={muted ? 'Ovozni yoqish' : 'Ovozni o\'chirish'}
            className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#193824] bg-[#09100b] text-[#5ea878] transition-colors hover:border-[#2a6340] hover:text-[#86efac] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#4ade80]"
          >
            {muted ? (
              <VolumeX className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Volume2 className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
