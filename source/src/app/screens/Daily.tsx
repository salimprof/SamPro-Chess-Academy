import * as React from 'react';
import { Board } from '../Board';
import { LEVELS } from '../../content/levels';
import { PUZZLES } from '../../content/puzzles';
import { Lang, tri, tr } from '../../i18n/dict';
import { Profile, store, todayStr } from '../store';
import { Position, Move } from '../../chess/engine';
import { sfx } from '../sound';

type Item =
  | { kind: 'quiz'; q: any; lessonId: string }
  | { kind: 'puzzle'; p: any };

const norm = (s: string) => s.replace(/[+#!?]/g, '').replace(/0/g, 'O').trim().toLowerCase();

export function Daily({ lang, profile, onToast, onPractice }: { lang: Lang; profile: Profile; onToast: (s: string) => void; onPractice: () => void }) {
  const done = profile.stats.lastDaily === todayStr();
  const [i, setI] = React.useState(0);
  const [picked, setPicked] = React.useState<number | null>(null);
  const [ok, setOk] = React.useState<boolean | null>(null);
  const [finished, setFinished] = React.useState(false);

  const items = React.useMemo<Item[]>(() => {
    const completed = LEVELS.flatMap(l => l.lessons).filter(l => (profile.lessons[l.id]?.score || 0) > 0);
    const seed = parseInt(todayStr().replace(/-/g, ''), 10);
    const pool: Item[] = [];
    const quizzes = completed.flatMap(l => l.mastery.map(q => ({ kind: 'quiz' as const, q, lessonId: l.id })));
    const unsolved = PUZZLES.filter(p => !profile.puzzles[p.id]?.solved);
    for (let k = 0; k < 3 && quizzes.length; k++) pool.push(quizzes[(seed + k * 7) % quizzes.length]);
    const src = unsolved.length ? unsolved : PUZZLES;
    for (let k = 0; k < 2 && src.length; k++) pool.push({ kind: 'puzzle', p: src[(seed + k * 11) % src.length] });
    return pool.slice(0, 5);
  }, [profile]);

  if (!items.length) {
    return (
      <div className="page">
        <h1 style={{ fontSize: 22 }}>{tr(lang, 'daily.title')}</h1>
        <div className="card pad" style={{ marginTop: 12 }}>
          <p className="small">{tr(lang, 'daily.empty')}</p>
          <button className="btn sm primary" onClick={onPractice}>{tr(lang, 'nav.practice')}</button>
        </div>
      </div>
    );
  }

  const item = items[Math.min(i, items.length - 1)];

  const advance = () => {
    setPicked(null); setOk(null);
    if (i + 1 >= items.length) { setFinished(true); store.completeDaily(); onToast(tr(lang, 'daily.done')); }
    else setI(i + 1);
  };

  if (finished || done) {
    return (
      <div className="page">
        <h1 style={{ fontSize: 22 }}>{tr(lang, 'daily.title')}</h1>
        <div className="card pad" style={{ marginTop: 12, textAlign: 'center' }}>
          <h2 className="gold">{tr(lang, 'daily.done')}</h2>
          <p className="small muted">{tr(lang, 'daily.comeBack')}</p>
          <div className="stat" style={{ maxWidth: 320, margin: '10px auto' }}>
            <span>{tr(lang, 'daily.streak')}</span><b>{profile.stats.streak}</b>
          </div>
          <button className="btn sm turq" onClick={onPractice}>{tr(lang, 'nav.practice')}</button>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="lesson-head">
        <h1 style={{ fontSize: 21 }}>{tr(lang, 'daily.title')}</h1>
        <div className="spacer" />
        <span className="pill">{tr(lang, 'daily.item')} {i + 1} / {items.length}</span>
      </div>
      <p className="small muted" style={{ marginBottom: 10 }}>{tr(lang, 'daily.subtitle')}</p>
      <div className="lesson">
        <div>
          {item.kind === 'puzzle' ? (
            <Board fen={item.p.fen} orientation={item.p.side} interactive={ok !== true}
              onMove={(m: Move) => {
                const pos = Position.fromFen(item.p.fen);
                const san = pos.san(m);
                const good = item.p.solutions.some((s: string) => norm(s) === norm(san));
                setOk(good);
                if (good) { sfx.good(); store.recordPuzzle(item.p.id, true); } else sfx.bad();
              }} />
          ) : (
            <div className="card pad center" style={{ minHeight: 300 }}>
              <div style={{ fontSize: 56 }}>🧠</div>
            </div>
          )}
        </div>
        <div className="col">
          <div className="card panel">
            {item.kind === 'quiz' ? (
              <>
                <h2>{tr(lang, 'ph.recall')}</h2>
                <p className="small" style={{ marginBottom: 10 }}>{tri(item.q.q, lang)}</p>
                {item.q.options.map((o: any, k: number) => (
                  <button key={k} className={`quiz-opt ${picked === k ? (k === item.q.correct ? 'right' : 'wrong') : ''} ${ok && k === item.q.correct ? 'right' : ''}`}
                    onClick={() => { if (ok === null) { setPicked(k); const good = k === item.q.correct; setOk(good); if (good) sfx.good(); else sfx.bad(); } }}>
                    {tri(o, lang)}
                  </button>
                ))}
                {ok !== null && <div className={`feedback ${ok ? 'ok' : 'bad'}`}>{tri(item.q.why, lang)}</div>}
              </>
            ) : (
              <>
                <h2>{tr(lang, 'practice.theme')}</h2>
                <p className="small">{tri(item.p.prompt, lang)}</p>
                {ok === true && <div className="feedback ok">{tr(lang, 'practice.solved')}</div>}
                {ok === false && <div className="feedback bad">{tr(lang, 'practice.notTheMove')}</div>}
              </>
            )}
            <div className="row" style={{ marginTop: 12, justifyContent: 'flex-end' }}>
              <button className="btn primary" disabled={ok === null} onClick={advance}>
                {i + 1 >= items.length ? tr(lang, 'common.finish') : tr(lang, 'common.next')}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
