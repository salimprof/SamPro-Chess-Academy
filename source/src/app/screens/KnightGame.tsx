import * as React from 'react';
import { Board } from '../Board';
import { Lang, tr } from '../../i18n/dict';
import { Position, squareName, nameToSquare, fileOf, rankOf, Move } from '../../chess/engine';
import { sfx } from '../sound';

/** Knight's tour mini-game: collect every golden target with knight moves only. */
function knightTargets(seed: number): { start: string; targets: string[] } {
  // deterministic pseudo-random walk of knight moves from d4
  const moves = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]];
  let f = 3, r = 3;
  const targets: string[] = [];
  let s = seed;
  const rnd = () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; };
  for (let i = 0; i < 6; i++) {
    const opts = moves.map(([df, dr]) => [f + df, r + dr]).filter(([nf, nr]) => nf >= 0 && nf < 8 && nr >= 0 && nr < 8);
    const pick = opts[Math.floor(rnd() * opts.length)];
    f = pick[0]; r = pick[1];
    targets.push(squareName(r * 8 + f));
  }
  return { start: 'd4', targets };
}

export function KnightGame({ lang, onExit, onToast }: { lang: Lang; onExit: () => void; onToast: (s: string) => void }) {
  const [round, setRound] = React.useState(0);
  const setup = React.useMemo(() => knightTargets(round * 977 + 13), [round]);
  const [pos, setPos] = React.useState(setup.start);
  const [left, setLeft] = React.useState<string[]>(setup.targets);
  const [score, setScore] = React.useState(0);
  const [bad, setBad] = React.useState<string | null>(null);

  React.useEffect(() => {
    setPos(setup.start); setLeft(setup.targets); setBad(null);
  }, [setup]);

  const fen = React.useMemo(() => {
    const b = new Array(64).fill('');
    const put = (sq: string, ch: string) => { b[nameToSquare(sq)] = ch; };
    put(pos, 'N');
    put('a8', 'k');
    b[nameToSquare('h1')] = 'K';
    let out = '';
    for (let r = 7; r >= 0; r--) {
      let e = 0;
      for (let f = 0; f < 8; f++) {
        const p = b[r * 8 + f];
        if (!p) { e++; continue; }
        if (e) { out += e; e = 0; }
        out += p;
      }
      if (e) out += e;
      if (r) out += '/';
    }
    return out + ' w - - 0 1';
  }, [pos]);

  const onMove = (m: Move) => {
    const to = squareName(m.to);
    if (left.includes(to)) {
      const rest = left.filter(x => x !== to);
      setLeft(rest);
      setPos(to);
      setScore(s => s + 1);
      sfx.good();
      if (!rest.length) { onToast(tr(lang, 'mini.perfect')); setTimeout(() => setRound(r => r + 1), 700); }
    } else {
      setBad(to);
      sfx.bad();
      setTimeout(() => setBad(null), 500);
    }
  };

  return (
    <div className="page">
      <div className="lesson-head">
        <button className="btn sm ghost" onClick={onExit}>← {tr(lang, 'practice.backToPuzzles')}</button>
        <div className="grow">
          <h1 style={{ fontSize: 19 }}>{tr(lang, 'mini.knight.title')}</h1>
          <div className="tiny muted">{tr(lang, 'mini.knight.desc')}</div>
        </div>
      </div>
      <div className="lesson">
        <Board fen={fen} onMove={onMove} highlights={left} badSquare={bad} />
        <div className="card panel">
          <div className="stat"><span>{tr(lang, 'mini.score')}</span><b>{score}</b></div>
          <div className="stat"><span>{tr(lang, 'mini.targets')}</span><b>{left.length}</b></div>
          <p className="small muted" style={{ marginTop: 10 }}>{tr(lang, 'mini.knight.desc')}</p>
          <button className="btn sm ghost" style={{ marginTop: 10 }} onClick={() => { setRound(r => r + 1); }}>
            {tr(lang, 'practice.playAgain')}
          </button>
        </div>
      </div>
    </div>
  );
}
