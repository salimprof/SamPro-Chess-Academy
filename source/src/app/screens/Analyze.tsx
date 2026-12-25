import * as React from 'react';
import { Board } from '../Board';
import { Game, Position, moveFromUci, squareName } from '../../chess/engine';
import { Lang, tr } from '../../i18n/dict';
import { Profile, store } from '../store';
import { engine } from '../engine';

interface Step { ply: number; san: string; best: string; score: number; cls: 'best' | 'good' | 'inaccuracy' | 'mistake' | 'blunder' }

export function Analyze({ lang, profile, onToast }: { lang: Lang; profile: Profile; onToast: (s: string) => void }) {
  const [gameId, setGameId] = React.useState<string | null>(profile.games[0]?.id || null);
  const [pgn, setPgn] = React.useState('');
  const [game, setGame] = React.useState<Game | null>(profile.games[0] ? Game.fromPgn(profile.games[0].pgn) : null);
  const [ply, setPly] = React.useState(0);
  const [steps, setSteps] = React.useState<Step[]>([]);
  const [busy, setBusy] = React.useState(false);
  const [progress, setProgress] = React.useState(0);
  const [arrow, setArrow] = React.useState<{ from: string; to: string }[]>([]);
  const [evalCp, setEvalCp] = React.useState(0);

  const pos = game ? game.positionAt(ply) : null;
  const fen = pos ? pos.toFen() : '8/8/8/8/8/8/8/8 w - - 0 1';

  React.useEffect(() => {
    if (!pos) return;
    let alive = true;
    engine().analyse(fen, { depth: 9 }).then(res => {
      if (!alive || !res.best) return;
      setArrow([{ from: res.best.slice(0, 2), to: res.best.slice(2, 4) }]);
      setEvalCp(res.lines[0]?.scoreCp || 0);
    });
    return () => { alive = false; };
  }, [fen]);

  const analyseAll = async () => {
    if (!game) return;
    setBusy(true); setSteps([]); setProgress(0);
    const out: Step[] = [];
    let prevScore = 0;
    for (let i = 0; i < game.moves.length; i++) {
      const p = game.positionAt(i);
      const res = await engine().analyse(p.toFen(), { depth: 7 });
      const played = game.moves[i].san;
      const bestSan = res.best ? (() => { const m = moveFromUci(p, res.best); return m ? p.san(m) : ''; })() : '';
      const sc = res.lines[0]?.scoreCp || 0;
      const sign = p.turn === 1 ? 1 : -1;
      const drop = (prevScore * sign) - (sc * sign);
      let cls: Step['cls'] = 'good';
      if (bestSan && played === bestSan) cls = 'best';
      else if (drop > 300) cls = 'blunder';
      else if (drop > 150) cls = 'mistake';
      else if (drop > 60) cls = 'inaccuracy';
      out.push({ ply: i + 1, san: played, best: bestSan, score: sc, cls });
      prevScore = sc;
      setProgress(Math.round(((i + 1) / game.moves.length) * 100));
      setSteps([...out]);
    }
    setBusy(false);
    if (gameId) store.markAnalyzed(gameId);
    onToast(tr(lang, 'common.done'));
  };

  if (!game) {
    return (
      <div className="page">
        <h1 style={{ fontSize: 22 }}>{tr(lang, 'analyze.title')}</h1>
        <p className="small muted">{tr(lang, 'analyze.subtitle')}</p>
        <div className="card pad" style={{ marginTop: 12 }}>
          <p className="small">{tr(lang, 'analyze.noGames')}</p>
          <label className="field">{tr(lang, 'analyze.pastePgn')}</label>
          <textarea value={pgn} onChange={e => setPgn(e.target.value)} placeholder="1. e4 e5 2. Nf3 ..." />
          <button className="btn primary sm" style={{ marginTop: 8 }} onClick={() => {
            try { const g = Game.fromPgn(pgn); setGame(g); setPly(0); }
            catch { onToast(tr(lang, 'common.error')); }
          }}>{tr(lang, 'common.load')}</button>
        </div>
      </div>
    );
  }

  const mistakes = steps.filter(s => s.cls === 'blunder' || s.cls === 'mistake');

  return (
    <div className="page">
      <div className="lesson-head">
        <h1 style={{ fontSize: 21 }}>{tr(lang, 'analyze.title')}</h1>
        <div className="spacer" />
        <button className="btn sm primary" onClick={analyseAll} disabled={busy}>
          {busy ? `${tr(lang, 'analyze.analyzing')} ${progress}%` : tr(lang, 'analyze.start')}
        </button>
      </div>
      <div className="play">
        <div>
          <Board fen={fen} orientation="w" interactive={false} arrows={arrow} />
          <div className="board-tools">
            <button className="btn sm ghost" onClick={() => setPly(0)}>⏮</button>
            <button className="btn sm ghost" onClick={() => setPly(Math.max(0, ply - 1))}>◀</button>
            <span className="pill">{ply} / {game.moves.length}</span>
            <button className="btn sm ghost" onClick={() => setPly(Math.min(game.moves.length, ply + 1))}>▶</button>
            <button className="btn sm ghost" onClick={() => setPly(game.moves.length)}>⏭</button>
          </div>
        </div>
        <div className="col">
          <div className="card pad">
            <div className="tiny muted">{tr(lang, 'analyze.engineEval')}</div>
            <div className="row" style={{ gap: 10, marginTop: 6 }}>
              <div className="evalbar" style={{ height: 90, width: 16 }}>
                <i style={{ height: Math.max(4, Math.min(100, 50 + evalCp / 20)) + '%' }} />
              </div>
              <div>
                <div className="gold" style={{ fontSize: 20, fontFamily: 'Cinzel, serif' }}>
                  {evalCp >= 0 ? '+' : ''}{(evalCp / 100).toFixed(2)}
                </div>
                <div className="tiny muted">{tr(lang, 'analyze.bestMove')}: {arrow[0] ? `${arrow[0].from} → ${arrow[0].to}` : '—'}</div>
              </div>
            </div>
          </div>
          <div className="card pad">
            <div className="tiny muted" style={{ marginBottom: 6 }}>{tr(lang, 'analyze.report')}</div>
            {steps.length === 0 && <p className="small muted">{tr(lang, 'analyze.subtitle')}</p>}
            <div className="movelist" style={{ maxHeight: 240 }}>
              <table><tbody>
                {steps.map(s => (
                  <tr key={s.ply} onClick={() => setPly(s.ply)} style={{ cursor: 'pointer' }}>
                    <td className="no">{s.ply}.</td>
                    <td>{s.san}</td>
                    <td className="tiny">
                      {s.cls === 'blunder' && <span className="pill bad">{tr(lang, 'analyze.blunder')}</span>}
                      {s.cls === 'mistake' && <span className="pill warn">{tr(lang, 'analyze.mistake')}</span>}
                      {s.cls === 'inaccuracy' && <span className="pill">{tr(lang, 'analyze.inaccuracy')}</span>}
                      {s.cls === 'best' && <span className="pill ok">{tr(lang, 'analyze.best')}</span>}
                      {s.cls === 'good' && <span className="pill">{tr(lang, 'analyze.good')}</span>}
                    </td>
                  </tr>
                ))}
              </tbody></table>
            </div>
          </div>
          <div className="card pad">
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <span className="tiny muted">{tr(lang, 'analyze.loadGame')}</span>
              <select value={gameId || ''} onChange={e => {
                const g = profile.games.find(x => x.id === e.target.value);
                if (g) { setGameId(g.id); setGame(Game.fromPgn(g.pgn)); setPly(0); setSteps([]); }
              }}>
                <option value="">—</option>
                {profile.games.map(g => <option key={g.id} value={g.id}>{g.title}</option>)}
              </select>
            </div>
            <div className="stat"><span>{tr(lang, 'analyze.mistakes')}</span><b>{mistakes.length}</b></div>
          </div>
        </div>
      </div>
    </div>
  );
}
