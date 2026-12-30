export type GamePhase = 'TITLE' | 'PLAYING' | 'VICTORY' | 'TIMEOUT';

export type PuzzleCategory = 'Ikkilik shifr' | 'Sezar shifri' | 'Tarmoq topishmog\'i' | 'Mantiqiy ketma-ketlik' | 'Texnik topishmoq';

export interface PublicRoom {
  id: number;
  title: string;
  zone: string;
  category: PuzzleCategory;
  story: string;
  prompt: string;
  displayCode?: string;
  note?: string;
  inputPlaceholder: string;
  answerLengthHint: string;
}

export type LogEntryKind =
  | 'system'
  | 'attempt'
  | 'success'
  | 'error'
  | 'hint'
  | 'warning';

export interface TerminalLogEntry {
  id: string;
  roomId: number;
  kind: LogEntryKind;
  label: string;
  text: string;
  timestamp: string;
}

export interface CheckAnswerResponse {
  correct: boolean;
  message: string;
  unlockLog?: string;
}

export interface HintResponse {
  hint: string;
}

export interface BestRecord {
  elapsedSeconds: number;
  hintsUsed: number;
  attempts: number;
  achievedAt: string;
}
