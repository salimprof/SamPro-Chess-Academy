import * as React from 'react';
import { Board } from '../Board';
import { PUZZLES, PUZZLE_THEMES } from '../../content/puzzles';
import type { Puzzle } from '../../content/types';
import { Lang, tri, tr } from '../../i18n/dict';
import { Profile, store } from '../store';
import { Position, Move, squareName, fileOf, rankOf } from '../../chess/engine';
import { sfx } from '../sound';
import { KnightGame } from './KnightGame';
import { MiniGame, MiniKind } from './MiniGames';

const norm = (s: string) => s.replace(/[+#!?]/g, '').replace(/0/g, 'O').trim().toLowerCase();

export function Practice({ lang, profile, onToast }: { lang: Lang; profile: Profile; onToast: (s: string) => void }) {
  const [mode, setMode] = React.useState<'puzzles' | 'games'>('puzzles');
  const [levelFilter, setLevelFilter] = React.useState<number>(0);
  const [activeId, setActiveId] = React.useState<string | null>(null);
  const [game, setGame] = React.useState<MiniKind | null>(null);
  const [state, setState] = React.useState<'idle' | 'ok' | 'bad'>('idle');
  const [showSol, setShowSol] = React.useState(false);

  const custom = React.useMemo<Puzzle[]>(() => (profile.customPuzzles || [])
    .filter((c: any) => c && c.fen && Array.isArray(c.solutions) && c.solutions.length)
    .map((c: any) => ({
      id: c.id,
      theme: 'custom',
      level: 2 as const,
      side: (String(c.fen).split(' ')[1] === 'b' ? 'b' : 'w') as 'w' | 'b',
      fen: c.fen,
      prompt: { ar: 'اعثر على النقلة الصحيحة.', fr: 'Trouve le coup juste.', en: 'Find the right move.' },
      solutions: c.solutions,
      title: (c.title || '').trim() || undefined,
    })), [profile.customPuzzles]);

  const allPuzzles: Puzzle[] = React.useMemo(() => [...custom, ...PUZZLES], [custom]);
  const list = allPuzzles.filter(p => levelFilter === 0 || p.level === levelFilter);
  const active = allPuzzles.find(p => p.id === activeId) || null;

  const tryMove = (m: Move) => {
    if (!active) return;
    const pos = Position.fromFen(active.fen);
    const san = pos.san(m);
    if (active.solutions.some(s => norm(s) === norm(san))) {
      setState('ok');
      store.recordPuzzle(active.id, true);
      sfx.good();
    } else {
      setState('bad');
      store.recordPuzzle(active.id, false);
      sfx.bad();
    }
  };

  if (game === 'knight') {
    return <KnightGame lang={lang} onExit={() => setGame(null)} onToast={onToast} />;
  }
  if (game) {
    return <MiniGame kind={game} lang={lang} onExit={() => setGame(null)} onToast={onToast} />;
  }

  if (active) {
    const idx = allPuzzles.findIndex(p => p.id === active.id);
    const nextP = allPuzzles[idx + 1];
    return (
      <div className="page">
        <div className="lesson-head">
          <button className="btn sm ghost" onClick={() => { setActiveId(null); setState('idle'); setShowSol(false); }}>
            ← {tr(lang, 'practice.backToPuzzles')}
          </button>
          <div className="grow">
            <div className="tiny muted">{tr(lang, 'practice.theme')}: {tri(PUZZLE_THEMES[active.theme], lang)}</div>
            <h1 style={{ fontSize: 19 }}>
              {active.theme === 'custom'
                ? (active.title || tri(PUZZLE_THEMES.custom, lang))
                : `${tr(lang, 'practice.level')} ${active.level} · ${active.id}`}
            </h1>
          </div>
        </div>
        <div className="lesson">
          <div>
            <Board fen={active.fen} orientation={active.side}
              interactive={state !== 'ok'}
              onMove={tryMove}
              arrows={showSol && state !== 'ok' ? [{ from: active.solutions[0].match(/^[a-h][1-8]/)?.[0]?.slice(0, 0) || '', to: '' }].filter(a => a.from) : []}
              okSquare={null}
            />
          </div>
          <div className="col">
            <div className="card panel">
              <h2>{tri(PUZZLE_THEMES[active.theme], lang)}</h2>
              <p className="small">{tri(active.prompt, lang)}</p>
              <div className="row" style={{ marginTop: 6 }}>
                <span className="pill">{tr(lang, 'practice.yourTurn')} {active.side === 'w' ? tr(lang, 'common.white') : tr(lang, 'common.black')}</span>
                {profile.puzzles[active.id]?.solved && <span className="pill ok">✓</span>}
              </div>
              {state === 'ok' && <div className="feedback ok">{tr(lang, 'practice.solved')}</div>}
              {state === 'bad' && <div className="feedback bad">{tr(lang, 'practice.notTheMove')}</div>}
              {showSol && state !== 'ok' && (
                <div className="feedback" style={{ background: 'rgba(31,182,166,.12)', borderColor: 'rgba(31,182,166,.45)', color: '#A6E9E1' }}>
                  {tr(lang, 'common.answer')}: <b dir="ltr" style={{ display: 'inline-block' }}>{active.solutions.join(' / ')}</b>
                </div>
              )}
              {active.hint && <p className="tiny muted" style={{ marginTop: 8 }}>💡 {tri(active.hint, lang)}</p>}
              <div className="row" style={{ marginTop: 12, justifyContent: 'space-between' }}>
                <button className="btn ghost sm" onClick={() => setShowSol(true)}>{tr(lang, 'practice.showSolution')}</button>
                <button className="btn primary" disabled={state !== 'ok' || !nextP}
                  onClick={() => { setActiveId(nextP!.id); setState('idle'); setShowSol(false); }}>
                  {tr(lang, 'practice.nextPuzzle')} →
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <h1 style={{ fontSize: 22, marginBottom: 4 }}>{tr(lang, 'practice.title')}</h1>
      <p className="small muted" style={{ marginBottom: 12 }}>{tr(lang, 'practice.subtitle')}</p>
      <div className="tabs">
        <button aria-selected={mode === 'puzzles'} onClick={() => setMode('puzzles')}>{tr(lang, 'practice.all')}</button>
        <button aria-selected={mode === 'games'} onClick={() => setMode('games')}>{tr(lang, 'practice.games')}</button>
      </div>
      {mode === 'puzzles' && (
        <>
          <div className="tabs">
            {[0, 1, 2, 3].map(l => (
              <button key={l} aria-selected={levelFilter === l} onClick={() => setLevelFilter(l)}>
                {l === 0 ? tr(lang, 'common.all') : `${tr(lang, 'practice.level')} ${l}`}
              </button>
            ))}
          </div>
          <div className="grid-cards">
            {list.map(p => (
              <div key={p.id} className="puzzle-card" onClick={() => { setActiveId(p.id); setState('idle'); setShowSol(false); }}>
                <div className="row" style={{ justifyContent: 'space-between' }}>
                  <h4>{p.theme === 'custom' && p.title ? p.title : tri(PUZZLE_THEMES[p.theme], lang)}</h4>
                  <span className={`pill ${profile.puzzles[p.id]?.solved ? 'ok' : ''}`}>{p.level}</span>
                </div>
                <div className="tiny muted">{p.id} · {p.side === 'w' ? tr(lang, 'common.white') : tr(lang, 'common.black')}</div>
              </div>
            ))}
          </div>
        </>
      )}
      {mode === 'games' && (
        <div className="grid-cards">
          <div className="puzzle-card" onClick={() => setGame('knight')}>
            <h4>{tr(lang, 'mini.knight.title')}</h4>
            <p className="small muted">{tr(lang, 'mini.knight.desc')}</p>
          </div>
          <div className="puzzle-card" onClick={() => { setMode('puzzles'); setLevelFilter(0); setActiveId(PUZZLES.find(p => p.theme === 'mate1')?.id || null); }}>
            <h4>{tr(lang, 'mini.mate.title')}</h4>
            <p className="small muted">{tr(lang, 'mini.mate.desc')}</p>
          </div>
          <div className="puzzle-card" onClick={() => setGame('threat')}>
            <h4>{tr(lang, 'mini.threat.title')}</h4>
            <p className="small muted">{tr(lang, 'mini.threat.desc')}</p>
          </div>
          <div className="puzzle-card" onClick={() => setGame('protect')}>
            <h4>{tr(lang, 'mini.protect.title')}</h4>
            <p className="small muted">{tr(lang, 'mini.protect.desc')}</p>
          </div>
          <div className="puzzle-card" onClick={() => setGame('wrong')}>
            <h4>{tr(lang, 'mini.wrong.title')}</h4>
            <p className="small muted">{tr(lang, 'mini.wrong.desc')}</p>
          </div>
          <div className="puzzle-card" onClick={() => setGame('square')}>
            <h4>{tr(lang, 'mini.square.title')}</h4>
            <p className="small muted">{tr(lang, 'mini.square.desc')}</p>
          </div>
        </div>
      )}
    </div>
  );
}
