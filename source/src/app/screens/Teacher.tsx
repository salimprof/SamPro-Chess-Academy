import * as React from 'react';
import { LEVELS } from '../../content/levels';
import { Lang, tri, tr } from '../../i18n/dict';
import { Profile, store, useDB } from '../store';
import { PUZZLES } from '../../content/puzzles';
import { todayStr } from '../store';

export function Teacher({ lang, profile, onToast, projector, setProjector }:
  { lang: Lang; profile: Profile; onToast: (s: string) => void; projector: boolean; setProjector: (v: boolean) => void }) {
  const db = useDB();
  const [newName, setNewName] = React.useState('');
  const all = LEVELS.flatMap(l => l.lessons);

  const csv = () => {
    const rows = [['learner', 'lesson_id', 'level', 'lesson', 'score', 'attempts', 'last_at']];
    for (const p of db.profiles) {
      for (const l of all) {
        const pr = p.lessons[l.id];
        rows.push([p.nickname, l.id, String(l.level), tri(l.title, 'fr'), String(pr?.score || 0), String(pr?.attempts || 0), pr?.lastAt || '']);
      }
    }
    const csvText = rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob(['\ufeff' + csvText], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `sampro-chess-resultats-${todayStr()}.csv`;
    a.click();
    onToast(tr(lang, 'common.saved'));
  };

  return (
    <div className="page">
      <div className="lesson-head">
        <h1 style={{ fontSize: 21 }}>{tr(lang, 'teacher.title')}</h1>
        <div className="spacer" />
        <button className="btn sm ghost" onClick={csv}>{tr(lang, 'teacher.exportCsv')}</button>
        <button className="btn sm ghost" onClick={() => window.print()}>{tr(lang, 'teacher.printable')}</button>
        <button className="btn sm turq" onClick={() => setProjector(!projector)}>
          {projector ? tr(lang, 'teacher.exitProjector') : tr(lang, 'teacher.enterProjector')}
        </button>
      </div>
      <p className="small muted" style={{ marginBottom: 12 }}>{tr(lang, 'teacher.subtitle')}</p>

      <div className="card pad" style={{ marginBottom: 12 }}>
        <div className="row" style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
          <div className="row wrap">
            {db.profiles.map(p => (
              <button key={p.id} className={`btn sm ${p.id === db.settings.activeProfile ? 'primary' : 'ghost'}`}
                onClick={() => store.setActiveProfile(p.id)}>{p.nickname}</button>
            ))}
          </div>
          <div className="row">
            <input type="text" placeholder={tr(lang, 'teacher.nickname')} value={newName} onChange={e => setNewName(e.target.value)} style={{ width: 160 }} />
            <button className="btn sm turq" onClick={() => { if (newName.trim()) { store.addProfile(newName.trim()); setNewName(''); onToast(tr(lang, 'common.done')); } }}>
              + {tr(lang, 'teacher.addProfile')}
            </button>
          </div>
        </div>
      </div>

      <div className="card pad" style={{ marginBottom: 12 }}>
        <h2 className="gold" style={{ fontSize: 16 }}>{tr(lang, 'teacher.diagnosis')} — {profile.nickname}</h2>
        <p className="small muted" style={{ marginBottom: 8 }}>{tr(lang, 'teacher.diagnosisDesc')}</p>
        <table className="data">
          <thead>
            <tr>
              <th>{tr(lang, 'common.lesson')}</th>
              <th>{tr(lang, 'progress.mastery')}</th>
              <th>{tr(lang, 'common.status')}</th>
              <th>{tr(lang, 'progress.suggested')}</th>
            </tr>
          </thead>
          <tbody>
            {all.map(l => {
              const s = profile.lessons[l.id]?.score || 0;
              const weak = s < 70;
              return (
                <tr key={l.id}>
                  <td>{l.level}.{l.n} — {tri(l.title, lang)}</td>
                  <td>
                    <span className="mastery-dot" style={{ background: s >= 80 ? '#3FBF7F' : s ? '#E8A33D' : '#6B7C90' }} />
                    {s}%
                  </td>
                  <td>{s >= 80 ? tr(lang, 'progress.mastered') : s ? tr(lang, 'progress.learning') : tr(lang, 'progress.notStarted')}</td>
                  <td className="small muted">{weak ? `${tr(lang, 'lesson.review')}: ${tri(l.title, lang)}` : '—'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="grid-cards">
        <div className="card pad">
          <h3 className="gold" style={{ fontSize: 15 }}>{tr(lang, 'teacher.customPuzzle')}</h3>
          <p className="small muted">{tr(lang, 'teacher.customPuzzleDesc')}</p>
          <div className="stat"><span>{tr(lang, 'lab.myPuzzles')}</span><b>{profile.customPuzzles.length}</b></div>
        </div>
        <div className="card pad">
          <h3 className="gold" style={{ fontSize: 15 }}>{tr(lang, 'teacher.projector')}</h3>
          <p className="small muted">{tr(lang, 'teacher.projectorDesc')}</p>
          <button className="btn sm turq" onClick={() => setProjector(!projector)}>
            {projector ? tr(lang, 'teacher.exitProjector') : tr(lang, 'teacher.enterProjector')}
          </button>
        </div>
        <div className="card pad">
          <h3 className="gold" style={{ fontSize: 15 }}>{tr(lang, 'settings.data')}</h3>
          <p className="small muted">{tr(lang, 'teacher.dataNote')}</p>
          <div className="stat"><span>{tr(lang, 'progress.puzzlesSolved')}</span><b>{profile.stats.puzzlesSolved}/{PUZZLES.length}</b></div>
          <div className="stat"><span>{tr(lang, 'progress.gamesPlayed')}</span><b>{profile.stats.gamesPlayed}</b></div>
          <button className="btn sm ghost" style={{ marginTop: 8, borderColor: 'rgba(217,83,79,.6)' }}
            onClick={() => { if (confirm(tr(lang, 'teacher.confirmReset'))) { store.resetProfile(profile.id); onToast(tr(lang, 'common.done')); } }}>
            {tr(lang, 'teacher.resetProfile')}
          </button>
        </div>
      </div>
    </div>
  );
}
