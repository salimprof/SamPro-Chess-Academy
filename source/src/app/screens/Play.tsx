import * as React from 'react';
import { Board } from '../Board';
import { Game, Move, START_FEN, squareName, moveFromUci, uci, Position } from '../../chess/engine';
import { Lang, tr } from '../../i18n/dict';
import { Profile, store, SavedGame } from '../store';
import { engine, ENGINE_LEVELS, EngineLine } from '../engine';
import { sfx } from '../sound';

interface Props { lang: Lang; profile: Profile; initialFen?: string | null; onToast: (s: string) => void; onAnalyze: () => void }

export function Play({ lang, profile, initialFen, onToast, onAnalyze }: Props) {
  const startFen = initialFen || START_FEN;
  const [game, setGame] = React.useState(() => new Game(startFen));
  const [fen, setFen] = React.useState(startFen);
  const [mode, setMode] = React.useState<'engine' | 'two'>('engine');
  const [levelIdx, setLevelIdx] = React.useState(2);
  const [humanColor, setHumanColor] = React.useState<'w' | 'b'>('w');
  const [orientation, setOrientation] = React.useState<'w' | 'b'>('w');
  const [thinking, setThinking] = React.useState(false);
  const [evalCp, setEvalCp] = React.useState(0);
  const [hint, setHint] = React.useState<{ from: string; to: string }[]>([]);
  const [engineReady, setEngineReady] = React.useState<boolean | null>(null);
  const [over, setOver] = React.useState<string | null>(null);
  const [savedTick, setSavedTick] = React.useState(0);
  const [pgnOpen, setPgnOpen] = React.useState(false);
  const [pgnText, setPgnText] = React.useState('');
  const gameRef = React.useRef(game);
  gameRef.current = game;

  React.useEffect(() => { engine().ready.then(ok => setEngineReady(ok)); }, []);

  const sync = (g: Game) => { setGame(g); setFen(g.pos.toFen()); };

  const resultText = (r: string | null): string | null => {
    if (!r) return null;
    if (r === 'checkmate') return tr(lang, 'play.checkmate');
    return tr(lang, 'play.' + r);
  };

  const afterMove = (g: Game) => {
    sync(g);
    const r = g.result();
    if (r) { setOver(resultText(r)); return; }
    if (g.inCheck()) sfx.check();
    if (mode === 'engine' && (g.turn === 1 ? 'w' : 'b') !== humanColor) engineMove(g);
  };

  const engineMove = async (g: Game) => {
    const lvl = ENGINE_LEVELS[levelIdx];
    setThinking(true);
    const res = await engine().analyse(g.pos.toFen(), { depth: lvl.depth, skill: lvl.skill });
    setThinking(false);
    if (!res.best) return;
    const m = moveFromUci(g.pos, res.best);
    if (!m) return;
    const g2 = new Game(g.start);
    for (const h of g.moves) g2.move(h.move);
    g2.move(m);
    afterMove(g2);
  };

  const onMove = (m: Move) => {
    if (over) return;
    if (mode === 'engine' && (game.turn === 1 ? 'w' : 'b') !== humanColor) return;
    const g = new Game(game.start);
    for (const h of game.moves) g.move(h.move);
    g.move(m);
    setHint([]);
    afterMove(g);
  };

  const newGame = (color: 'w' | 'b' = humanColor) => {
    const g = new Game(startFen);
    setOver(null); setHint([]); setEvalCp(0);
    sync(g);
    if (mode === 'engine' && color === 'b') setTimeout(() => engineMove(g), 300);
  };

  const undo = () => {
    const g = new Game(game.start);
    for (const h of game.moves) g.move(h.move);
    g.undo();
    if (mode === 'engine' && (g.turn === 1 ? 'w' : 'b') !== humanColor && g.moves.length) g.undo();
    setOver(null);
    sync(g);
  };

  const askHint = async () => {
    const res = await engine().analyse(game.pos.toFen(), { depth: 10 });
    if (res.best) setHint([{ from: res.best.slice(0, 2), to: res.best.slice(2, 4) }]);
  };

  const saveGame = () => {
    const sg: SavedGame = {
      id: 'g' + Date.now(),
      title: `${profile.nickname} — ${new Date().toLocaleString()}`,
      pgn: game.toPgn({ white: humanColor === 'w' ? profile.nickname : 'Computer', black: humanColor === 'w' ? 'Computer' : profile.nickname }),
      fen: game.pos.toFen(),
      startFen: game.start,
      moves: game.moves.map(m => m.san),
      createdAt: new Date().toISOString(),
      result: game.result() || '*',
      mode: mode === 'engine' ? `engine-${levelIdx + 1}` : 'two-players',
      learnerColor: humanColor,
    };
    store.recordGame(sg);
    setSavedTick(t => t + 1);
    onToast(tr(lang, 'common.saved'));
  };

  const rows = React.useMemo(() => {
    const out: { n: number; w?: string; b?: string }[] = [];
    game.moves.forEach((h, i) => {
      const n = Math.floor(i / 2) + 1;
      if (i % 2 === 0) out.push({ n, w: h.san });
      else out[out.length - 1].b = h.san;
    });
    return out;
  }, [game]);

  return (
    <div className="page">
      <div className="lesson-head">
        <h1 style={{ fontSize: 21 }}>{tr(lang, 'play.title')}</h1>
        <div className="spacer" />
        {engineReady === false && <span className="pill bad">{tr(lang, 'play.engineOff')}</span>}
        {thinking && <span className="pill warn">{tr(lang, 'play.thinking')}</span>}
        {over && <span className="pill gold">{tr(lang, 'play.gameOver')}: {over}</span>}
      </div>
      <div className="play">
        <div>
          <Board fen={fen} orientation={orientation} onMove={onMove}
            arrows={hint}
            interactive={!over && !thinking && (mode === 'two' || (game.turn === 1 ? 'w' : 'b') === humanColor)} />
          <div className="board-tools">
            <button className="btn sm" onClick={() => newGame()}>{tr(lang, 'common.restart')}</button>
            <button className="btn sm ghost" onClick={undo} disabled={!game.moves.length}>{tr(lang, 'common.undo')}</button>
            <button className="btn sm ghost" onClick={() => setOrientation(o => o === 'w' ? 'b' : 'w')}>{tr(lang, 'common.flip')}</button>
            <button className="btn sm ghost" onClick={askHint}>{tr(lang, 'play.hintBest')}</button>
            <button className="btn sm ghost" onClick={saveGame} disabled={!game.moves.length}>{tr(lang, 'play.saveGame')}</button>
          </div>
        </div>
        <div className="col">
          <div className="card pad">
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <span className="tiny muted">{tr(lang, 'play.mode')}</span>
              <div className="row" style={{ gap: 4 }}>
                <button className={`btn sm ${mode === 'engine' ? 'primary' : 'ghost'}`} onClick={() => { setMode('engine'); setOver(null); newGame(); }}>{tr(lang, 'common.vsComputer')}</button>
                <button className={`btn sm ${mode === 'two' ? 'primary' : 'ghost'}`} onClick={() => { setMode('two'); setOver(null); newGame(); }}>{tr(lang, 'common.twoPlayers')}</button>
              </div>
            </div>
            {mode === 'engine' && (
              <>
                <label className="field">{tr(lang, 'play.level')} — {tr(lang, 'level') || ''} {ENGINE_LEVELS[levelIdx].label[lang]}</label>
                <input type="range" min={0} max={ENGINE_LEVELS.length - 1} value={levelIdx}
                  onChange={e => setLevelIdx(parseInt(e.target.value, 10))} />
                <div className="row" style={{ justifyContent: 'space-between', marginTop: 8 }}>
                  <span className="tiny muted">{tr(lang, 'common.side')}</span>
                  <div className="row" style={{ gap: 4 }}>
                    <button className={`btn sm ${humanColor === 'w' ? 'primary' : 'ghost'}`} onClick={() => { setHumanColor('w'); setOrientation('w'); newGame('w'); }}>{tr(lang, 'common.white')}</button>
                    <button className={`btn sm ${humanColor === 'b' ? 'primary' : 'ghost'}`} onClick={() => { setHumanColor('b'); setOrientation('b'); newGame('b'); }}>{tr(lang, 'common.black')}</button>
                  </div>
                </div>
              </>
            )}
          </div>

          <div className="card pad">
            <div className="row" style={{ justifyContent: 'space-between', marginBottom: 6 }}>
              <span className="tiny muted">{tr(lang, 'common.moves')}</span>
              <span className="tiny muted">{game.pos.turn === 1 ? tr(lang, 'common.white') : tr(lang, 'common.black')} · {tr(lang, 'play.yourTurn')}</span>
            </div>
            <div className="movelist">
              <table><tbody>
                {rows.map((r, i) => (
                  <tr key={i}>
                    <td className="no">{r.n}.</td>
                    <td dir="ltr">{r.w}</td>
                    <td dir="ltr">{r.b || ''}</td>
                  </tr>
                ))}
                {!rows.length && <tr><td className="muted small">—</td></tr>}
              </tbody></table>
            </div>
            <div className="row" style={{ marginTop: 10, gap: 6, flexWrap: 'wrap' }}>
              <button className="btn sm ghost" onClick={() => { setPgnText(game.toPgn()); setPgnOpen(true); }}>{tr(lang, 'play.exportPgn')}</button>
              <button className="btn sm ghost" onClick={() => { setPgnOpen(true); }}>{tr(lang, 'play.importPgn')}</button>
              <button className="btn sm ghost" onClick={() => { navigator.clipboard?.writeText(game.pos.toFen()); onToast(tr(lang, 'common.copied')); }}>{tr(lang, 'play.copyFen')}</button>
            </div>
          </div>

          <div className="card pad">
            <div className="tiny muted">{tr(lang, 'play.coach')}</div>
            <p className="small" style={{ marginTop: 4 }}>{tr(lang, 'play.coachTip')}</p>
            <div className="row" style={{ marginTop: 8 }}>
              <button className="btn sm turq" onClick={onAnalyze}>{tr(lang, 'play.analyzeThis')}</button>
            </div>
          </div>
        </div>
      </div>

      {pgnOpen && (
        <div className="modal-back" onClick={() => setPgnOpen(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>PGN</h2>
            <textarea value={pgnText} onChange={e => setPgnText(e.target.value)} spellCheck={false} />
            <div className="row" style={{ marginTop: 10, justifyContent: 'space-between' }}>
              <button className="btn sm ghost" onClick={() => { navigator.clipboard?.writeText(pgnText); onToast(tr(lang, 'common.copied')); }}>{tr(lang, 'common.copy')}</button>
              <div className="row">
                <button className="btn sm ghost" onClick={() => setPgnOpen(false)}>{tr(lang, 'common.cancel')}</button>
                <button className="btn sm primary" onClick={() => {
                  try {
                    const g = Game.fromPgn(pgnText);
                    sync(g); setOver(null); setPgnOpen(false); onToast(tr(lang, 'common.done'));
                  } catch { onToast(tr(lang, 'common.error')); }
                }}>{tr(lang, 'common.load')}</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
