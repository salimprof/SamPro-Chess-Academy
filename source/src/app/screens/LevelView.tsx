import * as React from 'react';
import { LEVELS } from '../../content/levels';
import { Lang, tri, tr } from '../../i18n/dict';
import { Profile } from '../store';
import { Emblem } from '../characters';

export function LevelView({ level, lang, profile, onOpenLesson, onBack }:
  { level: number; lang: Lang; profile: Profile; onOpenLesson: (id: string) => void; onBack: () => void }) {
  const lv = LEVELS.find(l => l.n === level);
  if (!lv) return null;
  return (
    <div className="page">
      <div className="lesson-head">
        <button className="btn sm ghost" onClick={onBack}>← {tr(lang, 'lesson.backToMap')}</button>
        <div className="grow">
          <div className="tiny muted">{tr(lang, 'home.kingdom')} {lv.n}</div>
          <h1 style={{ fontSize: 22 }}>{tri(lv.title, lang)}</h1>
        </div>
      </div>
      <div className="card pad" style={{ marginBottom: 14 }}>
        <div className="row" style={{ gap: 14 }}>
          <div style={{ width: 120 }}><Emblem kind={lv.emblem} size={60} /></div>
          <div>
            <div className="gold" style={{ fontWeight: 700 }}>{tri(lv.subtitle, lang)}</div>
            <div className="small muted">{tr(lang, 'home.lessons')}: {lv.lessons.length}</div>
          </div>
        </div>
      </div>
      <div className="grid-cards">
        {lv.lessons.map(l => {
          const pr = profile.lessons[l.id];
          const score = pr?.score || 0;
          const badge = score >= 80 ? 'mastered' : score ? 'learning' : 'notStarted';
          return (
            <div key={l.id} className="puzzle-card" onClick={() => onOpenLesson(l.id)}>
              <div className="row" style={{ justifyContent: 'space-between' }}>
                <h4>{tr(lang, 'common.lesson')} {l.n}</h4>
                <span className={`pill ${score >= 80 ? 'ok' : score ? 'warn' : ''}`}>{tr(lang, 'progress.' + badge)}</span>
              </div>
              <div className="small" style={{ minHeight: 38 }}>{tri(l.title, lang)}</div>
              <div className="bar" style={{ marginTop: 8 }}><i style={{ width: score + '%' }} /></div>
              <div className="tiny muted" style={{ marginTop: 6 }}>{score}%</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
