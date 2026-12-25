import * as React from 'react';
import { Board } from '../Board';
import { Speech, Character } from '../characters';
import { Position, Move, squareName } from '../../chess/engine';
import { Lesson, Task, Quiz } from '../../content/types';
import { Lang, tri, tr } from '../../i18n/dict';
import { sfx } from '../sound';

type Phase = 'recall' | 'objective' | 'model' | 'guided' | 'independent' | 'mastery' | 'support' | 'end';
const PHASES: Phase[] = ['recall', 'objective', 'model', 'guided', 'independent', 'mastery', 'support'];

interface Props {
  lesson: Lesson;
  lang: Lang;
  showLegalSetting: boolean;
  onExit: () => void;
  onFinish: (score: number) => void;
  onNext?: () => void;
  hasNext: boolean;
}

function norm(s: string): string {
  return s.replace(/[+#!?]/g, '').replace(/0/g, 'O').trim().toLowerCase();
}

const OK_TEXT = { ar: 'أحسنت! نقلة صحيحة.', fr: 'Bravo, coup correct.', en: 'Well played, correct move.' };
const BAD_TEXT = { ar: 'ليست هذه النقلة. جرّب مرة أخرى.', fr: "Ce n'est pas le coup. Essaie encore.", en: 'Not the move. Try again.' };

export function LessonPlayer({ lesson, lang, showLegalSetting, onExit, onFinish, onNext, hasNext }: Props) {
  const [phase, setPhase] = React.useState<Phase>('recall');
  const [qIdx, setQIdx] = React.useState(0);
  const [stepIdx, setStepIdx] = React.useState(0);
  const [taskIdx, setTaskIdx] = React.useState(0);
  const [picked, setPicked] = React.useState<number | null>(null);
  const [quizDone, setQuizDone] = React.useState(false);
  const [taskState, setTaskState] = React.useState<'idle' | 'ok' | 'bad'>('idle');
  const [showHint, setShowHint] = React.useState(false);
  const [attempts, setAttempts] = React.useState(0);
  const [results, setResults] = React.useState<Record<string, boolean>>({});
  const startedRef = React.useRef(Date.now());

  const masteryQuiz = lesson.mastery;
  const masteryTasks = lesson.masteryTasks || [];

  const totalItems = lesson.recall.length + lesson.guided.length + lesson.independent.length + masteryQuiz.length + masteryTasks.length;
  const doneItems = Object.keys(results).length;
  const score = totalItems ? Math.round((Object.values(results).filter(Boolean).length / totalItems) * 100) : 100;

  const record = (key: string, ok: boolean) => setResults(r => (key in r ? r : { ...r, [key]: ok }));

  const next = () => {
    setPicked(null); setQuizDone(false); setTaskState('idle'); setShowHint(false); setAttempts(0);
    if (phase === 'recall') {
      if (qIdx + 1 < lesson.recall.length) { setQIdx(qIdx + 1); return; }
      setPhase('objective'); return;
    }
    if (phase === 'objective') { setPhase('model'); setStepIdx(0); return; }
    if (phase === 'model') {
      if (stepIdx + 1 < lesson.model.length) { setStepIdx(stepIdx + 1); return; }
      setPhase(lesson.guided.length ? 'guided' : 'independent'); setTaskIdx(0); return;
    }
    if (phase === 'guided') {
      if (taskIdx + 1 < lesson.guided.length) { setTaskIdx(taskIdx + 1); return; }
      setPhase('independent'); setTaskIdx(0); return;
    }
    if (phase === 'independent') {
      if (taskIdx + 1 < lesson.independent.length) { setTaskIdx(taskIdx + 1); return; }
      setPhase('mastery'); setQIdx(0); setTaskIdx(0); return;
    }
    if (phase === 'mastery') {
      if (qIdx + 1 < masteryQuiz.length) { setQIdx(qIdx + 1); return; }
      if (taskIdx < masteryTasks.length) { setTaskIdx(taskIdx + 1); return; }
      const s = totalItems ? Math.round((Object.values(results).filter(Boolean).length / totalItems) * 100) : 100;
      onFinish(s);
      setPhase('support'); return;
    }
    if (phase === 'support') { setPhase('end'); return; }
  };

  const answerQuiz = (q: Quiz, key: string, i: number) => {
    setPicked(i); setQuizDone(true);
    const ok = i === q.correct;
    record(key, ok);
    if (ok) sfx.good(); else sfx.bad();
  };

  const handleMove = (t: Task, key: string, m: Move, fen: string) => {
    const pos = Position.fromFen(fen);
    const san = pos.san(m);
    const ok = t.solutions.some(s => norm(s) === norm(san));
    const att = attempts + 1;
    setAttempts(att);
    if (ok) { setTaskState('ok'); record(key, att === 1); sfx.good(); }
    else { setTaskState('bad'); record(key, false); sfx.bad(); }
  };

  const handleSquare = (t: Task, key: string, sq: number) => {
    const name = squareName(sq);
    const ok = t.solutions.some(s => s.toLowerCase() === name);
    const att = attempts + 1;
    setAttempts(att);
    if (ok) { setTaskState('ok'); record(key, att === 1); sfx.good(); }
    else { setTaskState('bad'); record(key, false); sfx.bad(); }
  };

  let boardFen: string | null = null;
  let arrows: { from: string; to: string }[] = [];
  let highlights: string[] = [];
  let task: Task | null = null;
  let key = '';

  if (phase === 'model') {
    const st = lesson.model[stepIdx];
    boardFen = st.fen || null;
    arrows = st.arrows || [];
    highlights = st.highlights || [];
  } else if (phase === 'guided' || phase === 'independent') {
    const list = phase === 'guided' ? lesson.guided : lesson.independent;
    task = list[taskIdx] || null;
    key = `${phase}:${taskIdx}`;
    if (task) { boardFen = task.fen; highlights = task.highlights || []; }
  } else if (phase === 'mastery' && taskIdx < masteryTasks.length) {
    task = masteryTasks[taskIdx];
    key = `mastery:${taskIdx}`;
    boardFen = task.fen;
    highlights = task.highlights || [];
  }

  const curQuiz: Quiz | null =
    phase === 'recall' ? lesson.recall[qIdx] || null
      : phase === 'mastery' ? masteryQuiz[qIdx] || null : null;
  const quizKey = phase === 'recall' ? `recall:${qIdx}` : `mastery:q${qIdx}`;

  const canNext =
    phase === 'recall' ? quizDone
      : phase === 'mastery' ? (taskIdx < masteryTasks.length ? taskState === 'ok' : quizDone)
        : (phase === 'guided' || phase === 'independent') ? taskState === 'ok'
          : true;

  return (
    <div className="page">
      <div className="lesson-head">
        <button className="btn sm ghost" onClick={onExit}>← {tr(lang, 'lesson.backToMap')}</button>
        <div className="grow">
          <div className="tiny muted">{tr(lang, 'common.level')} {lesson.level} · {tr(lang, 'common.lesson')} {lesson.n}</div>
          <h1 style={{ fontSize: 20 }}>{tri(lesson.title, lang)}</h1>
        </div>
        <div className="tiny muted">{tr(lang, 'lesson.progress')} {doneItems}/{totalItems}</div>
      </div>

      <div className="phases">
        {PHASES.map((p, i) => {
          const cur = PHASES.indexOf(phase as any);
          const cls = phase === p ? 'active' : (cur > i ? 'done' : '');
          return <span key={p} className={cls}>{tr(lang, 'ph.' + p)}</span>;
        })}
      </div>

      <div className="lesson">
        <div>
          {boardFen ? (
            <Board
              fen={boardFen}
              orientation="w"
              arrows={arrows}
              highlights={highlights}
              showLegal={showLegalSetting && phase === 'guided'}
              interactive={!!task && taskState !== 'ok'}
              onMove={task ? (m) => handleMove(task!, key, m, boardFen!) : undefined}
              onSquareClick={task?.kind === 'square' ? (sq) => handleSquare(task!, key, sq) : undefined}
              okSquare={taskState === 'ok' && task?.kind === 'square' ? task.solutions[0] : null}
            />
          ) : (
            <div className="card pad center" style={{ minHeight: 440 }}>
              <div style={{ textAlign: 'center', maxWidth: 520 }}>
                <Character id="owl" size={140} />
                <h2 className="gold" style={{ marginTop: 10, fontSize: 18 }}>{tri(lesson.title, lang)}</h2>
                <p className="muted small">{tr(lang, 'lesson.thinkAloud')}</p>
              </div>
            </div>
          )}
        </div>

        <div className="col">
          {phase === 'recall' && curQuiz && (
            <div className="card panel">
              <h2>{tr(lang, 'ph.recall')}</h2>
              <p className="small" style={{ marginBottom: 10 }}>{tri(curQuiz.q, lang)}</p>
              {curQuiz.options.map((o, i) => (
                <button key={i}
                  className={`quiz-opt ${picked === i ? (i === curQuiz.correct ? 'right' : 'wrong') : ''} ${quizDone && i === curQuiz.correct ? 'right' : ''}`}
                  onClick={() => { if (!quizDone) answerQuiz(curQuiz, quizKey, i); }}>
                  {tri(o, lang)}
                </button>
              ))}
              {quizDone && (
                <div className={`feedback ${picked === curQuiz.correct ? 'ok' : 'bad'}`}>
                  {picked === curQuiz.correct ? tr(lang, 'common.correct') : tr(lang, 'common.wrong')} — {tri(curQuiz.why, lang)}
                </div>
              )}
              <div className="row" style={{ marginTop: 12, justifyContent: 'flex-end' }}>
                <button className="btn primary" disabled={!canNext} onClick={next}>{tr(lang, 'common.next')}</button>
              </div>
            </div>
          )}

          {phase === 'objective' && (
            <div className="card panel">
              <h2>{tr(lang, 'lesson.objective')}</h2>
              <Speech who="owl"><b>{tri(lesson.objective, lang)}</b></Speech>
              <div className="row" style={{ justifyContent: 'flex-end', marginTop: 12 }}>
                <button className="btn primary" onClick={next}>{tr(lang, 'common.start')}</button>
              </div>
            </div>
          )}

          {phase === 'model' && (
            <div className="card panel">
              <h2>{tr(lang, 'ph.model')} · {tr(lang, 'lesson.stepOf')} {stepIdx + 1}/{lesson.model.length}</h2>
              <Speech who="owl">{tri(lesson.model[stepIdx].text, lang)}</Speech>
              <div className="row" style={{ marginTop: 14, justifyContent: 'space-between' }}>
                <button className="btn ghost sm" disabled={stepIdx === 0} onClick={() => setStepIdx(stepIdx - 1)}>← {tr(lang, 'common.back')}</button>
                <button className="btn primary" onClick={next}>{stepIdx + 1 < lesson.model.length ? tr(lang, 'common.next') : tr(lang, 'lesson.tryOnBoard')}</button>
              </div>
            </div>
          )}

          {(phase === 'guided' || phase === 'independent') && task && (
            <div className="card panel">
              <h2>{phase === 'guided' ? tr(lang, 'ph.guided') : tr(lang, 'ph.independent')} · {taskIdx + 1}/{(phase === 'guided' ? lesson.guided : lesson.independent).length}</h2>
              <Speech who={phase === 'guided' ? 'owl' : 'pawn'}>{tri(task.prompt, lang)}</Speech>
              {taskState === 'ok' && <div className="feedback ok">{tri(task.okText || OK_TEXT, lang)}</div>}
              {taskState === 'bad' && <div className="feedback bad">{tri(task.badText || BAD_TEXT, lang)}</div>}
              {showHint && task.hint && (
                <div className="feedback" style={{ background: 'rgba(31,182,166,.12)', borderColor: 'rgba(31,182,166,.45)', color: '#A6E9E1' }}>💡 {tri(task.hint, lang)}</div>
              )}
              <div className="row" style={{ marginTop: 12, justifyContent: 'space-between' }}>
                {phase === 'guided' && task.hint && !showHint
                  ? <button className="btn ghost sm" onClick={() => setShowHint(true)}>{tr(lang, 'common.hint')}</button>
                  : <span />}
                <button className="btn primary" disabled={taskState !== 'ok'} onClick={next}>{tr(lang, 'common.next')}</button>
              </div>
            </div>
          )}

          {phase === 'mastery' && (
            <div className="card panel">
              <h2>{tr(lang, 'ph.mastery')}</h2>
              {taskIdx < masteryTasks.length && task ? (
                <>
                  <Speech who="knight">{tri(task.prompt, lang)}</Speech>
                  {taskState === 'ok' && <div className="feedback ok">{tr(lang, 'lesson.solved')}</div>}
                  {taskState === 'bad' && <div className="feedback bad">{tr(lang, 'lesson.notSolution')}</div>}
                  {showHint && task.hint && (
                    <div className="feedback" style={{ background: 'rgba(31,182,166,.12)', borderColor: 'rgba(31,182,166,.45)', color: '#A6E9E1' }}>💡 {tri(task.hint, lang)}</div>
                  )}
                  <div className="row" style={{ marginTop: 12, justifyContent: 'space-between' }}>
                    {!showHint && task.hint && attempts > 0 ? <button className="btn ghost sm" onClick={() => setShowHint(true)}>{tr(lang, 'common.hint')}</button> : <span />}
                    <button className="btn primary" disabled={taskState !== 'ok'} onClick={next}>{tr(lang, 'common.next')}</button>
                  </div>
                </>
              ) : curQuiz ? (
                <>
                  <p className="small" style={{ marginBottom: 10 }}>{tri(curQuiz.q, lang)}</p>
                  {curQuiz.options.map((o, i) => (
                    <button key={i}
                      className={`quiz-opt ${picked === i ? (i === curQuiz.correct ? 'right' : 'wrong') : ''} ${quizDone && i === curQuiz.correct ? 'right' : ''}`}
                      onClick={() => { if (!quizDone) answerQuiz(curQuiz, quizKey, i); }}>
                      {tri(o, lang)}
                    </button>
                  ))}
                  {quizDone && <div className={`feedback ${picked === curQuiz.correct ? 'ok' : 'bad'}`}>{tri(curQuiz.why, lang)}</div>}
                  <div className="row" style={{ marginTop: 12, justifyContent: 'flex-end' }}>
                    <button className="btn primary" disabled={!canNext} onClick={next}>{tr(lang, 'common.next')}</button>
                  </div>
                </>
              ) : (
                <button className="btn primary" onClick={next}>{tr(lang, 'common.next')}</button>
              )}
            </div>
          )}

          {phase === 'support' && (
            <div className="card panel">
              <h2>{tr(lang, 'lesson.supportTitle')}</h2>
              <Speech who="owl">{tri(lesson.support, lang)}</Speech>
              <div className="gold-rule" />
              <div className="row" style={{ justifyContent: 'space-between' }}>
                <span className="small muted">{tr(lang, 'lesson.masteryScore')}: <b className="gold">{score}%</b></span>
                <button className="btn primary" onClick={next}>{tr(lang, 'common.continue')}</button>
              </div>
            </div>
          )}

          {phase === 'end' && (
            <div className="card panel">
              <h2 className={score >= 70 ? 'gold' : ''}>{score >= 70 ? tr(lang, 'lesson.passed') : tr(lang, 'lesson.notYet')}</h2>
              <div className="stat"><span>{tr(lang, 'lesson.masteryScore')}</span><b>{score}%</b></div>
              <div className="bar" style={{ marginTop: 8 }}><i style={{ width: score + '%' }} /></div>
              <div className="row" style={{ marginTop: 14, justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                <button className="btn ghost" onClick={onExit}>{tr(lang, 'lesson.backToMap')}</button>
                {hasNext && <button className="btn primary" onClick={onNext}>{tr(lang, 'lesson.nextLesson')} →</button>}
              </div>
              <p className="tiny muted" style={{ marginTop: 10 }}>
                {Math.max(1, Math.round((Date.now() - startedRef.current) / 60000))} {tr(lang, 'common.min')}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
