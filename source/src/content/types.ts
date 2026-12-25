import type { Tri } from '../i18n/dict';

export interface Quiz {
  q: Tri;
  options: Tri[];
  correct: number;
  why: Tri;
}

export interface Arrow { from: string; to: string }

export interface ModelStep {
  text: Tri;
  fen?: string;
  arrows?: Arrow[];
  highlights?: string[];
}

export interface Task {
  fen: string;
  prompt: Tri;
  hint?: Tri;
  /** accepted answers, in SAN (e.g. "Qh5#"), or square names for kind "square" */
  solutions: string[];
  kind?: 'move' | 'square';
  okText?: Tri;
  badText?: Tri;
  arrows?: Arrow[];
  highlights?: string[];
  showLegal?: boolean;
}

export interface Lesson {
  id: string;
  level: number;
  n: number;
  title: Tri;
  objective: Tri;
  recall: Quiz[];
  model: ModelStep[];
  guided: Task[];
  independent: Task[];
  mastery: Quiz[];
  masteryTasks?: Task[];
  support: Tri;
}

export interface Level {
  n: number;
  title: Tri;
  subtitle: Tri;
  emblem: 'pawn' | 'rook' | 'bishop' | 'queen' | 'knight' | 'king' | 'castle' | 'shield' | 'crown' | 'flag' | 'tower' | 'trophy';
  lessons: Lesson[];
}

export interface Puzzle {
  id: string;
  theme: string;
  themeLabel: Tri;
  level: 1 | 2 | 3;
  fen: string;
  prompt: Tri;
  solutions: string[];
  side: 'w' | 'b';
  hint?: Tri;
  /** only for teacher-made puzzles */
  title?: string;
}

export const T = (ar: string, fr: string, en: string): Tri => ({ ar, fr, en });
export const EMPTY_FEN = '8/8/8/8/8/8/8/8 w - - 0 1';
