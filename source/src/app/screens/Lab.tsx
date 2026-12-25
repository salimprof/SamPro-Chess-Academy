import * as React from 'react';
import { Board } from '../Board';
import { Position, START_FEN, squareName, nameToSquare, Move, Position as P } from '../../chess/engine';
import { Lang, tr, tri } from '../../i18n/dict';
import { Profile, store } from '../store';
import { Piece, P as PieceType } from '../pieces';

const ORDER: PieceType[] = ['k', 'q', 'r', 'b', 'n', 'p'];

export function Lab({ lang, profile, onToast, onPlay }:
  { lang: Lang; profile: Profile; onToast: (s: string) => void; onPlay: (fen: string) => void }) {
  const [fen, setFen] = React.useState(START_FEN);
  const [brush, setBrush] = React.useState<{ type: PieceType; color: 'w' | 'b' } | null>(null);
  const [erase, setErase] = React.useState(false);
  const [side, setSide] = React.useState<'w' | 'b'>('w');
  const [castling, setCastling] = React.useState('KQkq');
  const [fenText, setFenText] = React.useState(START_FEN);
  const [solution, setSolution] = React.useState('');
  const [title, setTitle] = React.useState('');

  const pos = React.useMemo(() => { try { return Position.fromFen(fen); } catch { return Position.start(); } }, [fen]);

  const rebuild = (board: Int8Array, nextSide = side, cast = castling) => {
    let out = '';
    for (let r = 7; r >= 0; r--) {
      let e = 0;
      for (let f = 0; f < 8; f++) {
        const p = board[r * 8 + f];
        if (!p) { e++; continue; }
        if (e) { out += e; e = 0; }
        out += p > 0 ? 'KQRBNP'[6 - Math.abs(p)] : 'kqrbnp'[6 - Math.abs(p)];
      }
      if (e) out += e;
      if (r) out += '/';
    }
    return `${out} ${nextSide} ${cast || '-'} - 0 1`;
  };

  const place = (sqIdx: number) => {
    const board = pos.board.slice();
    if (erase) board[sqIdx] = 0;
    else if (brush) {
      const t = { p: 1, n: 2, b: 3, r: 4, q: 5, k: 6 }[brush.type]!;
      board[sqIdx] = brush.color === 'w' ? t : -t;
    } else return;
    const nf = rebuild(board);
    setFen(nf); setFenText(nf);
  };

  const validity = React.useMemo(() => {
    const wk = [...Array(64)].filter((_, i) => pos.board[i] === 6).length;
    const bk = [...Array(64)].filter((_, i) => pos.board[i] === -6).length;
    if (wk !== 1 || bk !== 1) return { ok: false, why: 'kings' };
    const k1 = pos.findKing(1), k2 = pos.findKing(-1);
    const dx = Math.abs((k1 & 7) - (k2 & 7)), dy = Math.abs((k1 >> 3) - (k2 >> 3));
    if (dx <= 1 && dy <= 1) return { ok: false, why: 'touch' };
    if (pos.inCheck(-pos.turn)) return { ok: false, why: 'check' };
    return { ok: true, why: '' };
  }, [pos]);

  const savePuzzle = () => {
    if (!validity.ok) { onToast(tr(lang, 'lab.invalid')); return; }
    const sans = solution.split(/[\s,]+/).filter(Boolean);
    let p = Position.fromFen(fen);
    for (const s of sans) {
      const m = p.moveFromSan(s);
      if (!m) { onToast(tr(lang, 'lab.invalid')); return; }
      p = p.play(m);
    }
    store.addCustomPuzzle({ id: 'c' + Date.now(), fen, solutions: sans, title: title || fen, createdAt: new Date().toISOString() });
    onToast(tr(lang, 'common.saved'));
    setSolution(''); setTitle('');
  };

  return (
    <div className="page">
      <div className="lesson-head">
        <h1 style={{ fontSize: 21 }}>{tr(lang, 'lab.title')}</h1>
      </div>
      <p className="small muted" style={{ marginBottom: 12 }}>{tr(lang, 'lab.subtitle')}</p>
      <div className="play">
        <div>
          <Board fen={fen} onPlace={place} interactive={false} orientation="w" />
          <div className="row wrap" style={{ marginTop: 10, justifyContent: 'center', gap: 6 }}>
            <button className={`btn sm ${erase ? 'primary' : 'ghost'}`} onClick={() => { setErase(!erase); setBrush(null); }}>{tr(lang, 'lab.erase')}</button>
            <button className="btn sm ghost" onClick={() => { setFen(START_FEN); setFenText(START_FEN); setSide('w'); setCastling('KQkq'); }}>{tr(lang, 'lab.startPos')}</button>
            <button className="btn sm ghost" onClick={() => { const e = '8/8/8/8/8/8/8/8 w - - 0 1'; setFen(e); setFenText(e); }}>{tr(lang, 'lab.clear')}</button>
          </div>
        </div>
        <div className="col">
          <div className="card pad">
            <div className="tiny muted" style={{ marginBottom: 6 }}>{tr(lang, 'lab.palette')}</div>
            {(['w', 'b'] as const).map(c => (
              <div className="row" key={c} style={{ gap: 4, marginBottom: 4 }}>
                {ORDER.map(t => (
                  <button key={t}
                    className={`btn icon ${brush?.type === t && brush.color === c ? 'primary' : 'ghost'}`}
                    style={{ width: 42, height: 42, padding: 2 }}
                    onClick={() => { setBrush({ type: t, color: c }); setErase(false); }}>
                    <Piece type={t} color={c} size={34} />
                  </button>
                ))}
              </div>
            ))}
            <div className="gold-rule" />
            <label className="field">{tr(lang, 'lab.sideToMove')}</label>
            <div className="row">
              <button className={`btn sm ${side === 'w' ? 'primary' : 'ghost'}`} onClick={() => { setSide('w'); setFen(rebuild(pos.board, 'w')); }}>{tr(lang, 'common.white')}</button>
              <button className={`btn sm ${side === 'b' ? 'primary' : 'ghost'}`} onClick={() => { setSide('b'); setFen(rebuild(pos.board, 'b')); }}>{tr(lang, 'common.black')}</button>
            </div>
            <label className="field">{tr(lang, 'lab.castling')}</label>
            <div className="row" style={{ gap: 4 }}>
              {['K', 'Q', 'k', 'q'].map(c => (
                <button key={c} className={`btn sm ${castling.includes(c) ? 'primary' : 'ghost'}`}
                  onClick={() => {
                    const next = castling.includes(c) ? castling.replace(c, '') : castling + c;
                    setCastling(next); setFen(rebuild(pos.board, side, next));
                  }}>{c}</button>
              ))}
            </div>
            <div className={`feedback ${validity.ok ? 'ok' : 'bad'}`} style={{ marginTop: 10 }}>
              {validity.ok ? tr(lang, 'lab.valid') : `${tr(lang, 'lab.invalid')} — ${tr(lang, 'lab.invalidWhy')}`}
            </div>
          </div>
          <div className="card pad">
            <label className="field">FEN</label>
            <textarea value={fenText} onChange={e => setFenText(e.target.value)} style={{ minHeight: 60 }} />
            <div className="row" style={{ marginTop: 6 }}>
              <button className="btn sm ghost" onClick={() => {
                try { const p = Position.fromFen(fenText); setFen(fenText); setSide(p.turn === 1 ? 'w' : 'b'); onToast(tr(lang, 'common.done')); }
                catch { onToast(tr(lang, 'common.error')); }
              }}>{tr(lang, 'lab.loadFen')}</button>
              <button className="btn sm turq" onClick={() => onPlay(fen)}>{tr(lang, 'lab.playFromHere')}</button>
            </div>
            <div className="gold-rule" />
            <label className="field">{tr(lang, 'lab.savePuzzle')}</label>
            <input type="text" placeholder={tr(lang, 'common.name')} value={title} onChange={e => setTitle(e.target.value)} />
            <label className="field">{tr(lang, 'lab.solution')} — {tr(lang, 'lab.solutionHint')}</label>
            <input type="text" value={solution} onChange={e => setSolution(e.target.value)} placeholder="Qh5#" />
            <button className="btn sm primary" style={{ marginTop: 8 }} onClick={savePuzzle}>{tr(lang, 'common.save')}</button>
            {profile.customPuzzles.length > 0 && (
              <>
                <div className="gold-rule" />
                <div className="tiny muted">{tr(lang, 'lab.myPuzzles')}: {profile.customPuzzles.length}</div>
                {profile.customPuzzles.slice(-3).map((p: any) => (
                  <div key={p.id} className="stat">
                    <span className="small">{p.title?.slice(0, 28)}</span>
                    <button className="btn sm ghost" onClick={() => store.deleteCustomPuzzle(p.id)}>✕</button>
                  </div>
                ))}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
