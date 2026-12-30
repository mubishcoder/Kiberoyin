let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return null;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  frequency: number,
  durationMs: number,
  type: OscillatorType = 'square',
  volume = 0.04,
  delayMs = 0
): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const startAt = ctx.currentTime + delayMs / 1000;
  const endAt = startAt + durationMs / 1000;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, startAt);

  gain.gain.setValueAtTime(0.0001, startAt);
  gain.gain.exponentialRampToValueAtTime(volume, startAt + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, endAt);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(startAt);
  osc.stop(endAt + 0.02);
}

export function playSubmitSound(muted: boolean): void {
  if (muted) return;
  playTone(620, 40, 'triangle', 0.035);
}

export function playUnlockSound(muted: boolean): void {
  if (muted) return;
  playTone(440, 85, 'triangle', 0.05, 0);
  playTone(554, 85, 'triangle', 0.05, 80);
  playTone(659, 130, 'triangle', 0.055, 160);
}

export function playErrorSound(muted: boolean): void {
  if (muted) return;
  playTone(190, 95, 'sawtooth', 0.035, 0);
  playTone(150, 120, 'sawtooth', 0.035, 105);
}

export function playHintSound(muted: boolean): void {
  if (muted) return;
  playTone(520, 70, 'sine', 0.045, 0);
  playTone(780, 110, 'sine', 0.04, 70);
}

export function playVictorySound(muted: boolean): void {
  if (muted) return;
  const notes = [440, 554, 659, 880];
  notes.forEach((n, idx) => {
    playTone(n, idx === notes.length - 1 ? 260 : 110, 'triangle', 0.055, idx * 95);
  });
}

export function playTimeoutSound(muted: boolean): void {
  if (muted) return;
  playTone(260, 180, 'sawtooth', 0.04, 0);
  playTone(210, 200, 'sawtooth', 0.04, 190);
  playTone(165, 320, 'sawtooth', 0.04, 400);
}

export function playWarningTick(muted: boolean): void {
  if (muted) return;
  playTone(880, 35, 'sine', 0.028);
}
