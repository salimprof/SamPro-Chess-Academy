import * as React from 'react';
import { Board } from '../Board';
import { Position, Move, squareName, nameToSquare, fileOf, rankOf, colorOf, pieceType } from '../../chess/engine';
import { Lang, tr, tri, Tri } from '../../i18n/dict';
import { PUZZLES } from '../../content/puzzles';
import { LEVELS } from '../../content/levels';
import { sfx } from '../sound';

export type MiniKind = 'knight' | 'mate' | 'threat' | 'protect' | 'wrong' | 'square';

const VALUE: Record<number, number> = { 1: 1, 2: 3, 3: 3, 4: 5, 5: 9, 6: 0 };

/** Positions used by the generated drills. Every answer is computed from the
 *  rules engine at run time, never hard-coded. */
const POOL: string[] = [
  // built from the lesson and puzzle positions
  ...new Set([
    ...PUZZLES.map(p => p.fen),
    ...LEVELS.flatMap(l => l.lessons).flatMap(l => [...l.guided, ...l.independent].map(t => t.fen)),
    // extra positions for the defence drill (Black threatens mate on the back rank)
    '3r2k1/5ppp/8/8/8/8/5PPP/6K1 w - - 0 1',
    '2r3k1/5ppp/8/8/8/8/5PPP/6K1 w - - 0 1',
    'r5k1/5ppp/8/8/8/8/5PPP/6K1 w - - 0 1',
    '1r4k1/5ppp/8/8/8/8/5PPP/6K1 w - - 0 1',
    '3q2k1/5ppp/8/8/8/8/5PPP/6K1 w - - 0 1',
  ]),
];

const parse = (fen: string): Position | null => { try { return Position.fromFen(fen); } catch { return null; } };

function hangingSquares(pos: Position, color: 1 | -1): number[] {
  const out: number[] = [];
  for (let i = 0; i < 64; i++) {
    const p = pos.board[i];
    if (!p || colorOf(p) !== color || pieceType(p) === 6) continue;
    if (pos.isAttacked(i, (-color) as 1 | -1) && !pos.isAttacked(i, color)) out.push(i);
  }
  return out;
}

function blackMatesIn1(pos: Position): Move[] {
  const b = new Position(pos.board.slice(), -1, pos.castling, -1, 0, 1);
  return b.legalMoves().filter(m => b.play(m).isCheckmate());
}

function safeMoves(pos: Position): Move[] {
  return pos.legalMoves().filter(m => {
    const n = pos.play(m);
    const b = new Position(n.board.slice(), -1, n.castling, -1, 0, 1);
    return !b.legalMoves().some(mm => b.play(mm).isCheckmate());
  });
}

function hangsMaterial(pos: Position, m: Move): boolean {
  const n = pos.play(m);
  return hangingSquares(n, 1).some(sq => VALUE[pieceType(n.board[sq])] >= 3);
}

interface ThreatItem { fen: string; answer: string }
interface ProtectItem { fen: string; answers: string[] }
interface WrongItem { fen: string; options: string[]; bad: string }
interface SquareItem { fen: string; from: string; answers: string[]; piece: number }

function buildItems(kind: MiniKind) {
  const threat: ThreatItem[] = [];
  const protect: ProtectItem[] = [];
  const wrong: WrongItem[] = [];
  const square: SquareItem[] = [];
  for (const fen of POOL) {
    const pos = parse(fen);
    if (!pos || pos.turn !== 1) continue;
    const moves = pos.legalMoves();
    if (!moves.length) continue;
    if (kind === 'threat' || kind === 'wrong' || kind === 'square') {
      const h = hangingSquares(pos, 1);
      if (kind === 'threat' && h.length === 1) threat.push({ fen, answer: squareName(h[0]) });
    }
    if (kind === 'protect') {
      if (!blackMatesIn1(pos).length) continue;
      const safe = safeMoves(pos);
      if (safe.length && safe.length < moves.length) protect.push({ fen, answers: safe.map(m => pos.san(m)) });
    }
    if (kind === 'wrong' && moves.length >= 3) {
      const step = Math.max(1, Math.floor(moves.length / 3));
      const picks = [moves[0], moves[step] || moves[1], moves[2 * step] || moves[moves.length - 1]]
        .filter((m, i, arr) => arr.indexOf(m) === i);
      if (picks.length === 3) {
        const bad = picks.filter(m => hangsMaterial(pos, m));
        if (bad.length === 1) wrong.push({ fen, options: picks.map(m => pos.san(m)), bad: pos.san(bad[0]) });
      }
    }
    if (kind === 'square') {
      const seen = new Set<number>();
      for (const m of moves) {
        const p = pos.board[m.from];
        if (!p || pieceType(p) < 2 || pieceType(p) === 6 || m.promo) continue;
        if (seen.has(m.from)) continue;
        seen.add(m.from);
        const dests = moves.filter(x => x.from === m.from && !x.promo);
        if (dests.length < 4) continue;
        const counts = dests.map(d => {
          const n = pos.play(d);
          let c = 0;
          for (let i = 0; i < 64; i++) if (n.isAttacked(i, 1)) c++;
          return c;
        });
        const max = Math.max(...counts);
        if (max - Math.min(...counts) < 3) continue;
        const best = dests.filter((d, i) => counts[i] === max).map(d => pos.san(d));
        square.push({ fen, from: squareName(m.from), answers: best, piece: pieceType(p) });
        break;
      }
    }
  }
  return { threat, protect, wrong, square };
}

const KIND_TITLE: Record<MiniKind, string> = {
  knight: 'mini.knight.title', mate: 'mini.mate.title', threat: 'mini.threat.title',
  protect: 'mini.protect.title', wrong: 'mini.wrong.title', square: 'mini.square.title',
};
const KIND_DESC: Record<MiniKind, string> = {
  knight: 'mini.knight.desc', mate: 'mini.mate.desc', threat: 'mini.threat.desc',
  protect: 'mini.protect.desc', wrong: 'mini.wrong.desc', square: 'mini.square.desc',
};

const norm = (s: string) => s.replace(/[+#!?]/g, '').replace(/0/g, 'O').trim().toLowerCase();

export function MiniGame({ kind, lang, onExit, onToast }:
  { kind: MiniKind; lang: Lang; onExit: () => void; onToast: (s: string) => void }) {
  const items = React.useMemo(() => buildItems(kind), [kind]);
  const [i, setI] = React.useState(0);
  const [score, setScore] = React.useState(0);
  const [state, setState] = React.useState<'idle' | 'ok' | 'bad'>('idle');
  const [pick, setPick] = React.useState<string | null>(null);

  const list: any[] = kind === 'threat' ? items.threat : kind === 'protect' ? items.protect
    : kind === 'wrong' ? items.wrong : items.square;

  const next = () => { setI(x => x + 1); setState('idle'); setPick(null); };

  const head = (
    <div className="lesson-head">
      <button className="btn sm ghost" onClick={onExit}>← {tr(lang, 'practice.backToPuzzles')}</button>
      <div className="grow">
        <h1 style={{ fontSize: 19 }}>{tr(lang, KIND_TITLE[kind])}</h1>
        <div className="tiny muted">{tr(lang, KIND_DESC[kind])}</div>
      </div>
      <span className="pill">{tr(lang, 'mini.score')} {score}</span>
      <span className="pill gold">{Math.min(i + 1, list.length)} / {list.length}</span>
    </div>
  );

  if (!list.length) {
    return (
      <div className="page">{head}
        <div className="card pad"><p className="small muted">{tr(lang, 'practice.notTheMove')} — {tr(lang, 'common.none')}</p></div>
      </div>
    );
  }

  if (i >= list.length) {
    return (
      <div className="page">{head}
        <div className="card pad center" style={{ textAlign: 'center' }}>
          <h2 className="gold">{tr(lang, 'practice.finished')}</h2>
          <p className="small muted">{tr(lang, 'mini.score')}: {score} / {list.length}</p>
          <div className="row" style={{ justifyContent: 'center', gap: 8 }}>
            <button className="btn sm turq" onClick={() => { setI(0); setScore(0); setState('idle'); setPick(null); }}>{tr(lang, 'practice.playAgain')}</button>
            <button className="btn sm ghost" onClick={onExit}>{tr(lang, 'practice.backToPuzzles')}</button>
          </div>
        </div>
      </div>
    );
  }

  const it = list[i];

  /* ---- threat: click the hanging piece ---- */
  if (kind === 'threat') {
    const item = it as ThreatItem;
    return (
      <div className="page">{head}
        <div className="lesson">
          <Board fen={item.fen} interactive={false}
            okSquare={state === 'ok' ? item.answer : null}
            badSquare={state === 'bad' && pick ? pick : null}
            onSquareClick={(sq) => {
              if (state !== 'idle') return;
              const name = squareName(sq);
              setPick(name);
              if (name === item.answer) { setState('ok'); setScore(s => s + 1); sfx.good(); }
              else { setState('bad'); sfx.bad(); }
            }} />
          <div className="card panel">
            <h2>{tr(lang, 'mini.threat.title')}</h2>
            <p className="small">{tr(lang, 'mini.threat.desc')}</p>
            {state === 'ok' && <div className="feedback ok">{tr(lang, 'common.correct')}</div>}
            {state === 'bad' && <div className="feedback bad">{tr(lang, 'practice.notTheMove')}</div>}
            <div className="row" style={{ marginTop: 10, justifyContent: 'flex-end' }}>
              <button className="btn primary" disabled={state === 'idle'} onClick={next}>{tr(lang, 'common.next')}</button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ---- wrong move: three candidate moves, click the bad one ---- */
  if (kind === 'wrong') {
    const item = it as WrongItem;
    return (
      <div className="page">{head}
        <div className="lesson">
          <Board fen={item.fen} interactive={false} />
          <div className="card panel">
            <h2>{tr(lang, 'mini.wrong.title')}</h2>
            <p className="small">{tr(lang, 'mini.wrong.desc')}</p>
            {item.options.map(o => (
              <button key={o} dir="ltr" style={{ textAlign: 'center', fontFamily: 'Cinzel, Georgia, serif' }}
                className={`quiz-opt ${pick === o ? (o === item.bad ? 'right' : 'wrong') : ''}`}
                onClick={() => {
                  if (state !== 'idle') return;
                  setPick(o);
                  if (o === item.bad) { setState('ok'); setScore(s => s + 1); sfx.good(); }
                  else { setState('bad'); sfx.bad(); }
                }}>{o}</button>
            ))}
            {state === 'ok' && <div className="feedback ok">{tr(lang, 'common.correct')}</div>}
            {state === 'bad' && <div className="feedback bad">{tr(lang, 'practice.notTheMove')}</div>}
            <div className="row" style={{ marginTop: 10, justifyContent: 'flex-end' }}>
              <button className="btn primary" disabled={state === 'idle'} onClick={next}>{tr(lang, 'common.next')}</button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ---- protect the king / best square: play a move ---- */
  const item = it as ProtectItem | SquareItem;
  const answers = (item as any).answers as string[];
  return (
    <div className="page">{head}
      <div className="lesson">
        <Board fen={item.fen}
          interactive={state !== 'ok'}
          onMove={(m: Move) => {
            const pos = Position.fromFen(item.fen);
            const san = pos.san(m);
            if (answers.some(a => norm(a) === norm(san))) { setState('ok'); setScore(s => s + 1); sfx.good(); }
            else { setState('bad'); sfx.bad(); }
          }} />
        <div className="card panel">
          <h2>{tr(lang, KIND_TITLE[kind])}</h2>
          <p className="small">{tr(lang, KIND_DESC[kind])}</p>
          {kind === 'square' && (
            <p className="tiny muted">{tr(lang, 'lab.palette')}: {(item as SquareItem).from}</p>
          )}
          {state === 'ok' && <div className="feedback ok">{tr(lang, 'common.correct')}</div>}
          {state === 'bad' && <div className="feedback bad">{tr(lang, 'practice.notTheMove')}</div>}
          <div className="row" style={{ marginTop: 10, justifyContent: 'space-between' }}>
            <button className="btn ghost sm" onClick={() => onToast(answers.join(' / '))}>{tr(lang, 'practice.showSolution')}</button>
            <button className="btn primary" disabled={state !== 'ok'} onClick={next}>{tr(lang, 'common.next')}</button>
          </div>
        </div>
      </div>
    </div>
  );
}
