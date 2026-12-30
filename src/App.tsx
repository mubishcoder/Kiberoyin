/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PUBLIC_ROOMS, TOTAL_TIME_SECONDS } from './data/roomsPublic.ts';
import type {
  BestRecord,
  CheckAnswerResponse,
  GamePhase,
  HintResponse,
  PublicRoom,
  TerminalLogEntry,
} from './types/game.ts';
import {
  loadBestRecord,
  loadMutedPreference,
  nowTimeLabel,
  saveBestRecord,
  saveMutedPreference,
} from './utils/format.ts';
import {
  playErrorSound,
  playHintSound,
  playSubmitSound,
  playTimeoutSound,
  playUnlockSound,
  playVictorySound,
  playWarningTick,
} from './utils/sound.ts';
import { TopHud } from './components/TopHud.tsx';
import { TitleScreen } from './components/TitleScreen.tsx';
import { TerminalConsole } from './components/TerminalConsole.tsx';
import { SideRail } from './components/SideRail.tsx';
import { EndScreen } from './components/EndScreen.tsx';

function createLogId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export default function App() {
  const [rooms, setRooms] = useState<PublicRoom[]>(PUBLIC_ROOMS);
  const [phase, setPhase] = useState<GamePhase>('TITLE');
  const [currentDoorIndex, setCurrentDoorIndex] = useState(0);
  const [unlockedCount, setUnlockedCount] = useState(0);
  const [remainingSeconds, setRemainingSeconds] = useState(TOTAL_TIME_SECONDS);

  const [answer, setAnswer] = useState('');
  const [logs, setLogs] = useState<TerminalLogEntry[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [hintLoading, setHintLoading] = useState(false);
  const [unlockedBanner, setUnlockedBanner] = useState<string | null>(null);
  const [errorShake, setErrorShake] = useState(false);

  const [totalAttempts, setTotalAttempts] = useState(0);
  const [totalHintsUsed, setTotalHintsUsed] = useState(0);
  const [wrongAttemptsByRoom, setWrongAttemptsByRoom] = useState<Record<number, string[]>>({});
  const [hintsByRoom, setHintsByRoom] = useState<Record<number, string[]>>({});
  const [scratchpad, setScratchpad] = useState('');

  const [muted, setMuted] = useState<boolean>(() => loadMutedPreference());
  const [bestRecord, setBestRecord] = useState<BestRecord | null>(() => loadBestRecord());
  const [isNewRecord, setIsNewRecord] = useState(false);

  const deadlineRef = useRef<number | null>(null);
  const warnedTwoMinRef = useRef(false);
  const lastTickRef = useRef<number | null>(null);
  const shakeTimerRef = useRef<number | null>(null);
  const autoAdvanceTimerRef = useRef<number | null>(null);

  const currentRoom = rooms[currentDoorIndex] ?? rooms[0];

  const appendLog = useCallback(
    (entry: Omit<TerminalLogEntry, 'id' | 'timestamp'>) => {
      setLogs((prev) => [
        ...prev,
        {
          ...entry,
          id: createLogId(),
          timestamp: nowTimeLabel(),
        },
      ]);
    },
    []
  );

  // Sync rooms from API (keeps puzzle list server-aligned)
  useEffect(() => {
    let active = true;
    fetch('/api/rooms')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && Array.isArray(data?.rooms) && data.rooms.length > 0) {
          setRooms(data.rooms);
        }
      })
      .catch(() => {
        // Fallback to initial PUBLIC_ROOMS already loaded
      });
    return () => {
      active = false;
    };
  }, []);

  // Cleanup any transient timers on unmount
  useEffect(() => {
    return () => {
      if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
      if (autoAdvanceTimerRef.current) window.clearTimeout(autoAdvanceTimerRef.current);
    };
  }, []);

  // Drift-resistant 10-minute countdown timer
  useEffect(() => {
    if (phase !== 'PLAYING') return;

    const timer = window.setInterval(() => {
      if (!deadlineRef.current) return;
      const msLeft = deadlineRef.current - Date.now();
      const secsLeft = Math.max(0, Math.ceil(msLeft / 1000));
      setRemainingSeconds(secsLeft);

      if (secsLeft === 120 && !warnedTwoMinRef.current) {
        warnedTwoMinRef.current = true;
        appendLog({
          roomId: currentDoorIndex + 1,
          kind: 'warning',
          label: 'OGOH',
          text: 'Diqqat: chiqish uchun atigi 2 daqiqa qoldi.',
        });
      }

      if (secsLeft > 0 && secsLeft <= 10 && lastTickRef.current !== secsLeft) {
        lastTickRef.current = secsLeft;
        playWarningTick(muted);
      }

      if (secsLeft <= 0) {
        deadlineRef.current = null;
        if (autoAdvanceTimerRef.current) {
          window.clearTimeout(autoAdvanceTimerRef.current);
          autoAdvanceTimerRef.current = null;
        }
        playTimeoutSound(muted);
        setPhase('TIMEOUT');
      }
    }, 250);

    return () => window.clearInterval(timer);
  }, [phase, muted, currentDoorIndex, appendLog]);

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      saveMutedPreference(next);
      return next;
    });
  }, []);

  const startNewGame = useCallback(() => {
    if (shakeTimerRef.current) {
      window.clearTimeout(shakeTimerRef.current);
      shakeTimerRef.current = null;
    }
    if (autoAdvanceTimerRef.current) {
      window.clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }

    deadlineRef.current = Date.now() + TOTAL_TIME_SECONDS * 1000;
    warnedTwoMinRef.current = false;
    lastTickRef.current = null;

    setCurrentDoorIndex(0);
    setUnlockedCount(0);
    setRemainingSeconds(TOTAL_TIME_SECONDS);
    setAnswer('');
    setSubmitting(false);
    setHintLoading(false);
    setUnlockedBanner(null);
    setErrorShake(false);
    setTotalAttempts(0);
    setTotalHintsUsed(0);
    setWrongAttemptsByRoom({});
    setHintsByRoom({});
    setScratchpad('');
    setIsNewRecord(false);
    setLogs([
      {
        id: createLogId(),
        roomId: 1,
        kind: 'system',
        label: 'TIZIM',
        text: 'Xavfsizlik izolyatsiyasi faol. 10 daqiqa boshlandi. Birinchi eshik terminaliga ulanildi.',
        timestamp: nowTimeLabel(),
      },
    ]);
    setPhase('PLAYING');
    playSubmitSound(muted);
  }, [muted]);

  const proceedToNextDoor = useCallback(() => {
    if (autoAdvanceTimerRef.current) {
      window.clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }

    const nextIndex = currentDoorIndex + 1;
    if (nextIndex >= rooms.length) {
      const elapsed = Math.max(1, TOTAL_TIME_SECONDS - remainingSeconds);
      const prevBest = loadBestRecord();
      const currentRecord: BestRecord = {
        elapsedSeconds: elapsed,
        hintsUsed: totalHintsUsed,
        attempts: totalAttempts,
        achievedAt: new Date().toISOString(),
      };
      const saved = saveBestRecord(currentRecord);
      setBestRecord(saved);
      setIsNewRecord(
        !prevBest ||
          currentRecord.elapsedSeconds < prevBest.elapsedSeconds ||
          (currentRecord.elapsedSeconds === prevBest.elapsedSeconds &&
            currentRecord.hintsUsed < prevBest.hintsUsed)
      );
      deadlineRef.current = null;
      playVictorySound(muted);
      setPhase('VICTORY');
      return;
    }

    const nextRoom = rooms[nextIndex];
    setCurrentDoorIndex(nextIndex);
    setUnlockedBanner(null);
    setAnswer('');
    appendLog({
      roomId: nextRoom.id,
      kind: 'system',
      label: 'TIZIM',
      text: `${nextRoom.id}-eshik (${nextRoom.title}) yuklandi.`,
    });
  }, [currentDoorIndex, rooms, remainingSeconds, totalHintsUsed, totalAttempts, muted, appendLog]);

  const handleSubmitAnswer = useCallback(async () => {
    const trimmed = answer.trim();
    if (!trimmed || submitting || unlockedBanner || phase !== 'PLAYING') return;

    playSubmitSound(muted);
    setSubmitting(true);
    setTotalAttempts((prev) => prev + 1);

    const roomId = currentRoom.id;
    const prevWrongs = wrongAttemptsByRoom[roomId] ?? [];

    appendLog({
      roomId,
      kind: 'attempt',
      label: 'KIRISH',
      text: trimmed,
    });

    try {
      const res = await fetch('/api/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roomId,
          answer: trimmed,
          wrongCount: prevWrongs.length,
        }),
      });

      const data = (await res.json()) as CheckAnswerResponse & { error?: string };

      if (!res.ok) {
        appendLog({
          roomId,
          kind: 'error',
          label: 'XATO',
          text: data.error || "Tekshirishda xatolik yuz berdi.",
        });
        playErrorSound(muted);
        return;
      }

      if (data.correct) {
        setUnlockedCount((prev) => Math.max(prev, roomId));
        setAnswer('');
        const logText = data.unlockLog || `${roomId}-eshik ochildi!`;
        setUnlockedBanner(logText);
        appendLog({
          roomId,
          kind: 'success',
          label: "TO'G'RI",
          text: logText,
        });
        playUnlockSound(muted);

        if (roomId === rooms.length) {
          // Freeze timer immediately upon solving the final door
          deadlineRef.current = null;
        }
      } else {
        setWrongAttemptsByRoom((prev) => ({
          ...prev,
          [roomId]: [...(prev[roomId] ?? []), trimmed],
        }));
        setAnswer('');
        appendLog({
          roomId,
          kind: 'error',
          label: 'RAD',
          text: data.message || "Javob noto'g'ri. Qayta urinib ko'ring.",
        });
        playErrorSound(muted);
        setErrorShake(true);
        if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
        shakeTimerRef.current = window.setTimeout(() => setErrorShake(false), 360);
      }
    } catch {
      appendLog({
        roomId,
        kind: 'error',
        label: 'ALOQA',
        text: "Server bilan aloqa uzildi. Qayta urinib ko'ring.",
      });
      playErrorSound(muted);
    } finally {
      setSubmitting(false);
    }
  }, [
    answer,
    submitting,
    unlockedBanner,
    phase,
    muted,
    currentRoom.id,
    wrongAttemptsByRoom,
    rooms.length,
    appendLog,
  ]);

  const handleRequestHint = useCallback(async () => {
    if (hintLoading || submitting || unlockedBanner || phase !== 'PLAYING') return;

    const roomId = currentRoom.id;
    const prevHints = hintsByRoom[roomId] ?? [];
    const prevWrongs = wrongAttemptsByRoom[roomId] ?? [];

    setHintLoading(true);
    try {
      const res = await fetch('/api/hint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roomId,
          previousHints: prevHints,
          previousAttempts: prevWrongs,
        }),
      });

      const data = (await res.json()) as Partial<HintResponse> & { error?: string };

      if (!res.ok || !data.hint) {
        appendLog({
          roomId,
          kind: 'error',
          label: 'AI XATO',
          text: data.error || "AI ishora bera olmadi. Qayta urinib ko'ring.",
        });
        playErrorSound(muted);
        return;
      }

      const hintText = data.hint.trim();
      setHintsByRoom((prev) => ({
        ...prev,
        [roomId]: [...(prev[roomId] ?? []), hintText],
      }));
      setTotalHintsUsed((prev) => prev + 1);
      appendLog({
        roomId,
        kind: 'hint',
        label: 'AI ISHORA',
        text: hintText,
      });
      playHintSound(muted);
    } catch {
      appendLog({
        roomId,
        kind: 'error',
        label: 'ALOQA',
        text: "AI xizmatiga ulanib bo'lmadi. Qayta urinib ko'ring.",
      });
      playErrorSound(muted);
    } finally {
      setHintLoading(false);
    }
  }, [hintLoading, submitting, unlockedBanner, phase, currentRoom.id, hintsByRoom, wrongAttemptsByRoom, muted, appendLog]);

  const visibleLogs = useMemo(() => {
    return logs.slice(-30);
  }, [logs]);

  const elapsedSeconds = TOTAL_TIME_SECONDS - remainingSeconds;
  const hintsUsedInCurrentRoom = (hintsByRoom[currentRoom.id] ?? []).length;

  return (
    <div className="relative flex min-h-screen flex-col bg-[#050806] text-[#4ade80]">
      {/* Subtle CRT atmosphere layers */}
      <div className="crt-scanlines pointer-events-none fixed inset-0 z-10 opacity-30" aria-hidden="true" />
      <div className="crt-vignette pointer-events-none fixed inset-0 z-10" aria-hidden="true" />

      <div className="relative z-20 flex min-h-screen flex-col">
        <TopHud
          phase={phase}
          currentDoorIndex={currentDoorIndex}
          unlockedCount={unlockedCount}
          totalDoors={rooms.length}
          remainingSeconds={remainingSeconds}
          muted={muted}
          onToggleMute={handleToggleMute}
        />

        {phase === 'TITLE' && (
          <TitleScreen
            rooms={rooms}
            bestRecord={bestRecord}
            onStart={startNewGame}
          />
        )}

        {phase === 'PLAYING' && (
          <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-6 md:px-6 md:py-8">
            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <TerminalConsole
                  room={currentRoom}
                  totalDoors={rooms.length}
                  logs={visibleLogs}
                  answer={answer}
                  submitting={submitting}
                  hintLoading={hintLoading}
                  unlockedBanner={unlockedBanner}
                  errorShake={errorShake}
                  hintsUsedInRoom={hintsUsedInCurrentRoom}
                  onAnswerChange={setAnswer}
                  onSubmit={handleSubmitAnswer}
                  onRequestHint={handleRequestHint}
                  onProceedNext={proceedToNextDoor}
                />
              </div>

              <div className="lg:col-span-4">
                <SideRail
                  rooms={rooms}
                  currentDoorIndex={currentDoorIndex}
                  unlockedCount={unlockedCount}
                  totalAttempts={totalAttempts}
                  totalHintsUsed={totalHintsUsed}
                  bestRecord={bestRecord}
                  scratchpad={scratchpad}
                  onScratchpadChange={setScratchpad}
                  onReset={startNewGame}
                />
              </div>
            </div>
          </main>
        )}

        {(phase === 'VICTORY' || phase === 'TIMEOUT') && (
          <EndScreen
            outcome={phase}
            elapsedSeconds={elapsedSeconds}
            remainingSeconds={remainingSeconds}
            unlockedCount={unlockedCount}
            totalDoors={rooms.length}
            totalAttempts={totalAttempts}
            totalHintsUsed={totalHintsUsed}
            bestRecord={bestRecord}
            isNewRecord={isNewRecord}
            onRestart={startNewGame}
          />
        )}
      </div>
    </div>
  );
}
