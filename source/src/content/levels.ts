import { Level } from './types';
import { level01 } from './level01';
import { level02 } from './level02';
import { level03 } from './level03';
import { level04 } from './level04';
import { level05 } from './level05';
import { level06 } from './level06';
import { level07 } from './level07';
import { level08 } from './level08';
import { level09 } from './level09';
import { level10 } from './level10';
import { level11 } from './level11';
import { level12 } from './level12';

export const LEVELS: Level[] = [
  level01, level02, level03, level04, level05, level06,
  level07, level08, level09, level10, level11, level12,
];

export function findLesson(id: string) {
  for (const lv of LEVELS) {
    const l = lv.lessons.find(x => x.id === id);
    if (l) return { level: lv, lesson: l };
  }
  return null;
}

export function nextLessonOf(id: string): string | null {
  const all = LEVELS.flatMap(lv => lv.lessons);
  const i = all.findIndex(l => l.id === id);
  return i >= 0 && i + 1 < all.length ? all[i + 1].id : null;
}

export const ALL_LESSONS = LEVELS.flatMap(lv => lv.lessons);
