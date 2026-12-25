import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { LEVELS, RAW, Position } = require('/tmp/pool.cjs');
const V = { 1: 1, 2: 3, 3: 3, 4: 5, 5: 9, 6: 0 };
const fens = new Set();
for (const lv of LEVELS) for (const l of lv.lessons) {
  for (const t of [...l.guided, ...l.independent]) fens.add(t.fen);
  for (const m of l.model) if (m.fen) fens.add(m.fen);
}
for (const p of RAW) fens.add(p.fen);

let threat = 0, protect = 0, wrong = 0, square = 0;
const samples = { threat: [], protect: [], wrong: [], square: [] };

for (const fen of fens) {
  let pos; try { pos = Position.fromFen(fen); } catch { continue; }
  if (pos.turn !== 1) continue; // white to move items
  const moves = pos.legalMoves();
  // THREAT: white pieces attacked & undefended
  const hanging = [];
  for (let i = 0; i < 64; i++) {
    const p = pos.board[i];
    if (!p || p < 0) continue;
    if (Math.abs(p) === 6) continue;
    if (pos.isAttacked(i, -1) && !pos.isAttacked(i, 1)) hanging.push(i);
  }
  if (hanging.length === 1) { threat++; if (samples.threat.length < 3) samples.threat.push(fen); }
  // PROTECT: black has a mate in 1, white has moves that prevent it
  const blackMatesNow = () => {
    const after = new Position(pos.board.slice(), -1, pos.castling, -1, 0, 1);
    return after.legalMoves().some(m => after.play(m).isCheckmate());
  };
  if (blackMatesNow()) {
    const safe = moves.filter(m => {
      const n = pos.play(m);
      const after = new Position(n.board.slice(), -1, n.castling, -1, 0, 1);
      return !after.legalMoves().some(mm => after.play(mm).isCheckmate());
    });
    if (safe.length && safe.length < moves.length) { protect++; if (samples.protect.length < 3) samples.protect.push(fen + ' -> ' + safe.map(m => pos.san(m)).join(',')); }
  }
  // WRONG: among 3 candidate moves exactly one hangs material
  if (moves.length >= 3) {
    const hangs = m => {
      const n = pos.play(m);
      for (let i = 0; i < 64; i++) {
        const p = n.board[i];
        if (!p || p < 0 || Math.abs(p) === 6) continue;
        if (V[Math.abs(p)] >= 3 && n.isAttacked(i, -1) && !n.isAttacked(i, 1)) return true;
      }
      return false;
    };
    const bad = moves.filter(hangs);
    if (bad.length >= 1 && bad.length < moves.length) { wrong++; if (samples.wrong.length < 2) samples.wrong.push(fen); }
  }
  // SQUARE: a piece with >=4 destinations
  for (const m of moves) {
    if (m.promo) continue;
    const p = pos.board[m.from];
    if (!p || Math.abs(p) < 2 || Math.abs(p) === 6) continue;
    const n = pos.play(m);
    let count = 0;
    for (let i = 0; i < 64; i++) if (n.isAttacked(i, 1)) count++;
    if (count >= 8) { square++; if (samples.square.length < 2) samples.square.push(fen + ' ' + pos.san(m)); break; }
  }
}
console.log('pool', fens.size, '| threat', threat, '| protect', protect, '| wrong', wrong, '| square', square);
console.log(JSON.stringify(samples, null, 1));
