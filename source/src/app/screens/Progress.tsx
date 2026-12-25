import * as React from 'react';
import { LEVELS } from '../../content/levels';
import { Lang, tri, tr } from '../../i18n/dict';
import { Profile, masteryLabel } from '../store';
import { PUZZLES } from '../../content/puzzles';

export function ProgressScreen({ lang, profile, onOpenLesson }:
  { lang: Lang; profile: Profile; onOpenLesson: (id: string) => void }) {
  const all = LEVELS.flatMap(l => l.lessons);
  const done = all.filter(l => (profile.lessons[l.id]?.score || 0) >= 70).length;
  const avg = all.length ? Math.round(all.reduce((s, l) => s + (profile.lessons[l.id]?.score || 0), 0) / all.length) : 0;
  const weak = all.filter(l => { const s = profile.lessons[l.id]?.score || 0; return s > 0 && s < 70; });
  const strong = all.filter(l => (profile.lessons[l.id]?.score || 0) >= 80);
  return (
    <div className="page">
      <h1 style={{ fontSize: 22, marginBottom: 4 }}>{tr(lang, 'progress.title')}</h1>
      <p className="small muted" style={{ marginBottom: 14 }}>{profile.nickname}</p>
      <div className="kpi">
        <div className="card"><div className="n">{done}/{all.length}</div><div className="l">{tr(lang, 'progress.lessonsDone')}</div></div>
        <div className="card"><div className="n">{avg}%</div><div className="l">{tr(lang, 'progress.overall')}</div></div>
        <div className="card"><div className="n">{profile.stats.puzzlesSolved}/{PUZZLES.length}</div><div className="l">{tr(lang, 'progress.puzzlesSolved')}</div></div>
        <div className="card"><div className="n">{profile.stats.gamesPlayed}</div><div className="l">{tr(lang, 'progress.gamesPlayed')}</div></div>
      </div>
      <div className="card pad" style={{ marginBottom: 14 }}>
        <h2 className="gold" style={{ fontSize: 16, marginBottom: 10 }}>{tr(lang, 'progress.skills')}</h2>
        <div className="skills">
          {all.map(l => {
            const s = profile.lessons[l.id]?.score || 0;
            return (
              <div key={l.id} className="skill" onClick={() => onOpenLesson(l.id)} style={{ cursor: 'pointer' }}>
                <div className="top">
                  <span>{l.level}.{l.n} {tri(l.title, lang)}</span>
                  <span className={s >= 80 ? 'gold' : 'muted'}>{s}%</span>
                </div>
                <div className="bar"><i style={{ width: s + '%' }} /></div>
                <div className="tiny muted" style={{ marginTop: 4 }}>{tr(lang, 'progress.' + masteryLabel(s))}</div>
              </div>
            );
          })}
        </div>
      </div>
      <div className="grid-cards">
        <div className="card pad">
          <h3 className="gold" style={{ fontSize: 15 }}>{tr(lang, 'progress.weak')}</h3>
          {weak.length === 0 && <p className="small muted">{tr(lang, 'progress.noWeak')}</p>}
          {weak.slice(0, 6).map(l => (
            <div key={l.id} className="stat" onClick={() => onOpenLesson(l.id)} style={{ cursor: 'pointer' }}>
              <span>{l.level}.{l.n} {tri(l.title, lang)}</span>
              <b>{profile.lessons[l.id]?.score || 0}%</b>
            </div>
          ))}
        </div>
        <div className="card pad">
          <h3 className="gold" style={{ fontSize: 15 }}>{tr(lang, 'progress.strong')}</h3>
          {strong.length === 0 && <p className="small muted">{tr(lang, 'progress.noWeak')}</p>}
          {strong.slice(0, 6).map(l => (
            <div key={l.id} className="stat">
              <span>{l.level}.{l.n} {tri(l.title, lang)}</span>
              <b>{profile.lessons[l.id]?.score || 0}%</b>
            </div>
          ))}
        </div>
        <div className="card pad">
          <h3 className="gold" style={{ fontSize: 15 }}>{tr(lang, 'progress.suggested')}</h3>
          <div className="col" style={{ gap: 6, marginTop: 6 }}>
            {(weak.length ? weak : all).slice(0, 3).map(l => (
              <button key={l.id} className="btn sm ghost" onClick={() => onOpenLesson(l.id)}>
                {tr(lang, 'lesson.review')}: {tri(l.title, lang)}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
