import * as React from 'react';
import { LEVELS } from '../../content/levels';
import { Lang, tri, tr } from '../../i18n/dict';
import { Profile, todayStr } from '../store';
import { Emblem, Character } from '../characters';

interface Props {
  lang: Lang;
  profile: Profile;
  onOpenLevel: (n: number) => void;
  onOpenLesson: (lessonId: string) => void;
  onDaily: () => void;
}

export function levelProgress(p: Profile, n: number): { done: number; total: number; score: number } {
  const lv = LEVELS.find(l => l.n === n);
  if (!lv) return { done: 0, total: 0, score: 0 };
  let done = 0, sum = 0;
  for (const l of lv.lessons) {
    const pr = p.lessons[l.id];
    if (pr && pr.score >= 70) done++;
    sum += pr?.score || 0;
  }
  return { done, total: lv.lessons.length, score: Math.round(sum / lv.lessons.length) };
}

export function isLevelUnlocked(p: Profile, n: number): boolean {
  if (n <= 1) return true;
  const prev = levelProgress(p, n - 1);
  return prev.done >= 2;
}

export function nextLessonId(p: Profile): string | null {
  for (const lv of LEVELS) {
    if (!isLevelUnlocked(p, lv.n)) break;
    for (const l of lv.lessons) {
      const pr = p.lessons[l.id];
      if (!pr || pr.score < 70) return l.id;
    }
  }
  return null;
}

export function Home({ lang, profile, onOpenLevel, onOpenLesson, onDaily }: Props) {
  const totalDone = Object.values(profile.lessons).filter(l => l.score >= 70).length;
  const nl = nextLessonId(profile);
  const dailyDone = profile.stats.lastDaily === todayStr();

  return (
    <div className="page">
      <div className="hero">
        <div className="card hero-main">
          <div className="hero-glow" />
          <div className="row" style={{ gap: 12 }}>
            <Character id="owl" size={54} />
            <div>
              <div className="tiny turq" style={{ letterSpacing: '.14em' }}>{tr(lang, 'home.welcome')}</div>
              <h1>{tr(lang, 'home.title')}</h1>
            </div>
          </div>
          <p className="small">{tr(lang, 'home.subtitle')}</p>
          <div className="row" style={{ marginTop: 14, gap: 10, flexWrap: 'wrap' }}>
            {nl && <button className="btn primary" onClick={() => onOpenLesson(nl)}>{tr(lang, 'home.continue')} →</button>}
            <span className="pill gold">{totalDone} / 36 {tr(lang, 'home.lessons')}</span>
            {profile.stats.streak > 0 && <span className="pill">{profile.stats.streak} {tr(lang, 'daily.streak')}</span>}
          </div>
        </div>
        <div className="card pad col" style={{ justifyContent: 'space-between' }}>
          <div>
            <div className="tiny turq" style={{ letterSpacing: '.12em' }}>{tr(lang, 'home.daily')}</div>
            <p className="small muted" style={{ marginTop: 6 }}>{tr(lang, 'home.dailyDesc')}</p>
          </div>
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <span className="pill">{dailyDone ? tr(lang, 'daily.done') : tr(lang, 'common.ready')}</span>
            <button className="btn turq sm" onClick={onDaily}>{tr(lang, 'home.startDaily')}</button>
          </div>
        </div>
      </div>

      <div className="map">
        {LEVELS.map(lv => {
          const pr = levelProgress(profile, lv.n);
          const unlocked = isLevelUnlocked(profile, lv.n);
          return (
            <button key={lv.n}
              className={`kingdom ${unlocked ? '' : 'locked'}`}
              onClick={() => unlocked && onOpenLevel(lv.n)}
              title={unlocked ? tri(lv.title, lang) : tr(lang, 'home.lockedHint')}>
              {pr.done === pr.total && <span className="crown">👑</span>}
              <Emblem kind={lv.emblem} size={62} />
              <div className="k-no">{tr(lang, 'home.kingdom')} {lv.n}</div>
              <h3>{tri(lv.title, lang)}</h3>
              <div className="k-lessons">{pr.done} / {pr.total} {tr(lang, 'home.lessons')}</div>
              <div className="k-bar"><i style={{ width: (pr.done / pr.total) * 100 + '%' }} /></div>
              {!unlocked && <div className="tiny muted" style={{ marginTop: 6 }}>🔒 {tr(lang, 'home.locked')}</div>}
            </button>
          );
        })}
      </div>
    </div>
  );
}
