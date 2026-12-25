import * as React from 'react';
import type { Lang } from '../i18n/dict';

export interface LessonProgress {
  score: number;      // 0..100 mastery score for the lesson
  attempts: number;
  completedAt?: string;
  lastAt: string;
}

export interface PuzzleStat { solved: boolean; attempts: number; lastAt: string; }

export interface SavedGame {
  id: string;
  title: string;
  pgn: string;
  fen: string;      // final position
  startFen: string;
  moves: string[];  // SAN list
  createdAt: string;
  result: string;
  mode: string;
  engineLevel?: number;
  learnerColor?: 'w' | 'b';
  analyzed?: boolean;
}

export interface Profile {
  id: string;
  nickname: string;
  createdAt: string;
  lessons: Record<string, LessonProgress>;
  puzzles: Record<string, PuzzleStat>;
  games: SavedGame[];
  reviews: Record<string, string>; // lessonId -> next review date (YYYY-MM-DD)
  stats: {
    puzzlesSolved: number;
    gamesPlayed: number;
    minutes: number;
    streak: number;
    lastDaily: string; // YYYY-MM-DD
    lastActive: string;
  };
  customPuzzles: any[];
}

export interface Settings {
  lang: Lang;
  sound: boolean;
  coords: boolean;
  showLegal: boolean;
  activeProfile: string;
}

export interface DB {
  version: number;
  settings: Settings;
  profiles: Profile[];
}

const KEY = 'sampro-chess-academy-v1';

export function todayStr(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function uid(): string {
  return 'p' + Math.random().toString(36).slice(2, 9);
}

export function newProfile(nickname: string): Profile {
  return {
    id: uid(),
    nickname,
    createdAt: new Date().toISOString(),
    lessons: {},
    puzzles: {},
    games: [],
    reviews: {},
    stats: { puzzlesSolved: 0, gamesPlayed: 0, minutes: 0, streak: 0, lastDaily: '', lastActive: todayStr() },
    customPuzzles: [],
  };
}

function defaultDB(): DB {
  const p = newProfile('Salim');
  return {
    version: 1,
    settings: { lang: 'ar', sound: true, coords: true, showLegal: true, activeProfile: p.id },
    profiles: [p],
  };
}

let memoryDB: DB | null = null;
let storageOK = true;

function read(): DB {
  if (memoryDB) return memoryDB;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const db = JSON.parse(raw) as DB;
      if (db && db.profiles && db.profiles.length) { memoryDB = db; return db; }
    }
    memoryDB = defaultDB();
    persist();
  } catch {
    storageOK = false;
    memoryDB = defaultDB();
  }
  return memoryDB!;
}

function persist() {
  if (!memoryDB) return;
  try { localStorage.setItem(KEY, JSON.stringify(memoryDB)); }
  catch { storageOK = false; }
}

type Listener = () => void;
const listeners = new Set<Listener>();
let snapshotVersion = 0;
let snapshotCache: { v: number; db: DB } | null = null;

function emit() {
  snapshotVersion++;
  snapshotCache = null;
  persist();
  listeners.forEach(l => l());
}

export const store = {
  get(): DB { return read(); },
  subscribe(l: Listener) { listeners.add(l); return () => listeners.delete(l); },
  storageAvailable() { read(); return storageOK; },
  snapshot(): DB {
    const db = read();
    // a new object identity per version bump so React re-renders on every change
    if (!snapshotCache || snapshotCache.v !== snapshotVersion) {
      snapshotCache = { v: snapshotVersion, db: { ...db, settings: { ...db.settings } } };
    }
    return snapshotCache.db;
  },
  update(fn: (db: DB) => void) { fn(read()); emit(); },
  activeProfile(): Profile {
    const db = read();
    return db.profiles.find(p => p.id === db.settings.activeProfile) || db.profiles[0];
  },
  setLang(lang: Lang) { this.update(db => { db.settings.lang = lang; }); },
  setSettings(patch: Partial<Settings>) { this.update(db => Object.assign(db.settings, patch)); },
  setActiveProfile(id: string) { this.update(db => { db.settings.activeProfile = id; }); },
  addProfile(nickname: string) {
    const p = newProfile(nickname);
    this.update(db => { db.profiles.push(p); db.settings.activeProfile = p.id; });
    return p;
  },
  removeProfile(id: string) {
    this.update(db => {
      db.profiles = db.profiles.filter(p => p.id !== id);
      if (!db.profiles.length) db.profiles.push(newProfile('Salim'));
      if (!db.profiles.find(p => p.id === db.settings.activeProfile)) db.settings.activeProfile = db.profiles[0].id;
    });
  },
  resetProfile(id: string) {
    this.update(db => {
      const i = db.profiles.findIndex(p => p.id === id);
      if (i >= 0) {
        const old = db.profiles[i];
        const fresh = newProfile(old.nickname);
        fresh.id = old.id;
        db.profiles[i] = fresh;
      }
    });
  },
  recordLesson(lessonId: string, score: number, reviewDays: number) {
    const p = this.activeProfile();
    this.update(() => {
      const cur = p.lessons[lessonId];
      const best = Math.max(score, cur?.score || 0);
      p.lessons[lessonId] = {
        score: best,
        attempts: (cur?.attempts || 0) + 1,
        completedAt: best >= 70 ? new Date().toISOString() : cur?.completedAt,
        lastAt: new Date().toISOString(),
      };
      const d = new Date();
      d.setDate(d.getDate() + reviewDays);
      p.reviews[lessonId] = todayStr(d);
      p.stats.lastActive = todayStr();
    });
  },
  recordPuzzle(id: string, solved: boolean) {
    const p = this.activeProfile();
    this.update(() => {
      const cur = p.puzzles[id] || { solved: false, attempts: 0, lastAt: '' };
      p.puzzles[id] = { solved: cur.solved || solved, attempts: cur.attempts + 1, lastAt: new Date().toISOString() };
      if (solved && !cur.solved) p.stats.puzzlesSolved++;
      p.stats.lastActive = todayStr();
    });
  },
  recordGame(g: SavedGame) {
    const p = this.activeProfile();
    this.update(() => {
      p.games.unshift(g);
      if (p.games.length > 200) p.games.length = 200;
      p.stats.gamesPlayed++;
      p.stats.lastActive = todayStr();
    });
  },
  markAnalyzed(id: string) {
    const p = this.activeProfile();
    this.update(() => { const g = p.games.find(x => x.id === id); if (g) g.analyzed = true; });
  },
  addMinutes(n: number) {
    const p = this.activeProfile();
    this.update(() => { p.stats.minutes += n; });
  },
  completeDaily() {
    const p = this.activeProfile();
    this.update(() => {
      const t = todayStr();
      if (p.stats.lastDaily !== t) {
        const y = new Date(); y.setDate(y.getDate() - 1);
        p.stats.streak = p.stats.lastDaily === todayStr(y) ? p.stats.streak + 1 : 1;
        p.stats.lastDaily = t;
      }
    });
  },
  addCustomPuzzle(pz: any) {
    const p = this.activeProfile();
    this.update(() => { p.customPuzzles.push(pz); });
  },
  deleteCustomPuzzle(id: string) {
    const p = this.activeProfile();
    this.update(() => { p.customPuzzles = p.customPuzzles.filter((x: any) => x.id !== id); });
  },
  exportAll(): string { return JSON.stringify(read(), null, 2); },
  importAll(json: string) {
    const db = JSON.parse(json) as DB;
    if (!db.profiles || !db.settings) throw new Error('bad file');
    memoryDB = db;
    emit();
  },
  wipe() { memoryDB = defaultDB(); emit(); },
};

export function useDB(): DB {
  return React.useSyncExternalStore(store.subscribe, () => store.snapshot());
}

export function useProfile(): Profile {
  const db = useDB();
  return db.profiles.find(p => p.id === db.settings.activeProfile) || db.profiles[0];
}

/* ---------- spaced repetition helpers ---------- */

export function reviewDaysFor(score: number): number {
  if (score >= 90) return 16;
  if (score >= 75) return 7;
  if (score >= 60) return 3;
  return 1;
}

export function dueLessons(p: Profile): string[] {
  const t = todayStr();
  return Object.entries(p.reviews)
    .filter(([id, d]) => d <= t && p.lessons[id])
    .map(([id]) => id);
}

export function masteryLabel(score: number): 'notStarted' | 'learning' | 'mastered' {
  if (!score) return 'notStarted';
  if (score >= 80) return 'mastered';
  return 'learning';
}
