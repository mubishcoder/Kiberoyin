import { useEffect } from 'react';
import { ArrowRight, Lock } from 'lucide-react';
import type { BestRecord, PublicRoom } from '../types/game.ts';
import { formatClock } from '../utils/format.ts';

interface TitleScreenProps {
  rooms: PublicRoom[];
  bestRecord: BestRecord | null;
  onStart: () => void;
}

export function TitleScreen({ rooms, bestRecord, onStart }: TitleScreenProps) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && document.activeElement?.tagName !== 'BUTTON') {
        onStart();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onStart]);

  return (
    <main className="mx-auto flex w-full max-w-[1000px] flex-1 flex-col justify-center px-4 py-8 md:px-6 md:py-12">
      <div className="animate-fade-in border border-[#193824] bg-[#09100b]">
        {/* Terminal window header */}
        <div className="flex items-center justify-between border-b border-[#193824] bg-[#060b07] px-5 py-2.5 text-xs text-[#5ea878]">
          <span>terminal · markaziy server xonasi</span>
          <span className="tabular-nums">10:00 · 5 eshik</span>
        </div>

        <div className="grid grid-cols-1 gap-8 p-6 md:grid-cols-12 md:p-10">
          {/* Primary narrative & CTA */}
          <div className="flex flex-col justify-between gap-6 md:col-span-7">
            <div className="space-y-4">
              <p className="text-xs text-[#5ea878]">
                Favqulodda holat · Tizim izolyatsiyasi
              </p>

              <h1 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[#86efac] phosphor-glow sm:text-4xl">
                Serverdan Qochish
              </h1>

              <p className="max-w-[58ch] text-sm leading-relaxed text-[#5ea878] sm:text-[15px]">
                Tungi tekshiruv paytida server xonasining xavfsizlik tizimi kutilmaganda ishga tushdi.
                Chiqish uchun sizga roppa-rosa <strong className="font-semibold text-[#86efac]">10 daqiqa</strong> vaqt berilgan.
                Har bir eshikni ochish uchun qisqa mantiqiy jumboq, shifr yoki texnik topishmoqni yeching.
              </p>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-xs text-[#5ea878]">
                <span>5 ta bosqich</span>
                <span aria-hidden="true">·</span>
                <span>10 daqiqalik taymer</span>
                <span aria-hidden="true">·</span>
                <span>AI ishora yordami</span>
              </div>
            </div>

            <div className="flex flex-col items-start gap-4 pt-2 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={onStart}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 border border-[#4ade80] bg-[#4ade80] px-6 py-2.5 text-sm font-bold text-[#050806] transition-colors hover:bg-[#86efac] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#86efac] focus-visible:ring-offset-2 focus-visible:ring-offset-[#09100b] whitespace-nowrap shrink-0"
              >
                <span>O'yinni boshlash</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <span className="text-xs text-[#336b48]">
                Yoki Enter tugmasini bosing
              </span>
            </div>

            {bestRecord && (
              <div className="border-t border-[#193824] pt-4 text-xs text-[#5ea878] tabular-nums">
                Eng yaxshi natija:{' '}
                <span className="font-semibold text-[#86efac]">
                  {formatClock(bestRecord.elapsedSeconds)}
                </span>{' '}
                · {bestRecord.hintsUsed} ta yordam · {bestRecord.attempts} ta urinish
              </div>
            )}
          </div>

          {/* 5-door roadmap preview */}
          <div className="border-t border-[#193824] pt-6 md:col-span-5 md:border-l md:border-t-0 md:pl-8 md:pt-0">
            <h2 className="mb-4 text-xs font-semibold text-[#86efac]">
              Chiqish yo'nalishi (5 ta eshik)
            </h2>

            <ol className="space-y-3">
              {rooms.map((room) => (
                <li
                  key={room.id}
                  className="flex items-start justify-between gap-3 border-b border-[#193824]/70 pb-2.5 text-xs last:border-b-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-[#86efac] tabular-nums">
                      <span className="text-[#336b48]">{String(room.id).padStart(2, '0')}.</span>
                      <span className="truncate font-medium">{room.title}</span>
                    </div>
                    <p className="mt-0.5 pl-6 text-[11px] text-[#5ea878]">
                      {room.category}
                    </p>
                  </div>
                  <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#336b48]" aria-hidden="true" />
                </li>
              ))}
            </ol>

            <p className="mt-5 text-[11px] leading-relaxed text-[#5ea878]">
              Qiyin vaziyatda terminaldagi <span className="text-[#fbbf24]">Yordam</span> tugmasini bosing —
              AI yordamchisi javobni oshkor qilmasdan kichik ishora beradi.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
