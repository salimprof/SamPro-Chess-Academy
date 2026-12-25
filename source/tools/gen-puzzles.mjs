import fs from 'fs';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { Position, squareName } = require('/tmp/gen.cjs');

const FILES = 'abcdefgh';
let seed = 987654321;
const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
const ri = n => Math.floor(rnd() * n);

function build(pieces) {
  const b = new Array(64).fill(0);
  for (const [sq, p] of pieces) b[sq] = p;
  let out = '';
  for (let r = 7; r >= 0; r--) {
    let e = 0;
    for (let f = 0; f < 8; f++) {
      const p = b[r * 8 + f];
      if (!p) { e++; continue; }
      if (e) { out += e; e = 0; }
      out += p > 0 ? 'KQRBNP'[6 - Math.abs(p)] : 'kqrbnp'[6 - Math.abs(p)];
    }
    if (e) out += e;
    if (r) out += '/';
  }
  return out + ' w - - 0 1';
}
function matesIn1(fen) {
  const pos = Position.fromFen(fen);
  return pos.legalMoves().filter(m => pos.play(m).isCheckmate()).map(m => pos.san(m));
}
function valid(fen) {
  const pos = Position.fromFen(fen);
  const wk = [...Array(64)].filter((_, i) => pos.board[i] === 6).length;
  const bk = [...Array(64)].filter((_, i) => pos.board[i] === -6).length;
  if (wk !== 1 || bk !== 1) return false;
  const k1 = pos.findKing(1), k2 = pos.findKing(-1);
  if (Math.abs((k1 & 7) - (k2 & 7)) <= 1 && Math.abs((k1 >> 3) - (k2 >> 3)) <= 1) return false;
  if (pos.inCheck(-1)) return false;      // black not already in check
  if (pos.inCheck(1)) return false;       // white not in check either
  return true;
}

const out = [];
const seen = new Set();

// --- mate in 1 with queen or rook, black king on the edge ---
let tries = 0;
while (out.length < 22 && tries < 200000) {
  tries++;
  const edge = ri(4);
  let kf, kr;
  if (edge === 0) { kf = ri(8); kr = 7; }
  else if (edge === 1) { kf = ri(8); kr = 0; }
  else if (edge === 2) { kf = 0; kr = 1 + ri(6); }
  else { kf = 7; kr = 1 + ri(6); }
  const bkSq = kr * 8 + kf;
  const pieces = [[bkSq, -6]];
  // one or two black pawns shielding the king
  const pawnSpots = [];
  for (const [df, dr] of [[0, 1], [1, 0], [-1, 0], [0, -1], [1, 1], [-1, -1]]) {
    if (rnd() < 0.55) {
      const f = kf + df, r = kr + dr;
      if (f < 0 || f > 7 || r < 1 || r > 6) continue;
      const s = r * 8 + f;
      if (pieces.some(([q]) => q === s)) continue;
      pieces.push([s, -1]); pawnSpots.push(s);
    }
  }
  // white queen or rook
  const useRook = rnd() < 0.4;
  let placed = false;
  for (let k = 0; k < 40 && !placed; k++) {
    const s = ri(64);
    if (pieces.some(([q]) => q === s)) continue;
    const f = s & 7, r = s >> 3;
    if (Math.abs(f - kf) <= 1 && Math.abs(r - kr) <= 1) continue;
    pieces.push([s, useRook ? 4 : 5]); placed = true;
  }
  if (!placed) continue;
  // white king far away
  for (let k = 0; k < 40; k++) {
    const s = ri(64);
    if (pieces.some(([q]) => q === s)) continue;
    const f = s & 7, r = s >> 3;
    if (Math.abs(f - kf) <= 1 && Math.abs(r - kr) <= 1) continue;
    pieces.push([s, 6]); break;
  }
  if (pieces.filter(([, p]) => p === 6).length !== 1) continue;
  const fen = build(pieces);
  if (seen.has(fen)) continue;
  let sols;
  try { if (!valid(fen)) continue; sols = matesIn1(fen); } catch { continue; }
  if (!sols.length || sols.length > 2) continue;
  seen.add(fen);
  const level = pieces.length <= 4 ? 1 : pieces.length <= 6 ? 2 : 3;
  out.push({ fen, sols, level, theme: 'mate1' });
}

// --- win material: an undefended black piece can be taken by a white one ---
const V = { 1: 1, 2: 3, 3: 3, 4: 5, 5: 9, 6: 0 };
let tries2 = 0, extra = 0;
while (extra < 12 && tries2 < 200000) {
  tries2++;
  const pieces = [];
  const put = (p) => {
    for (let k = 0; k < 60; k++) {
      const s = ri(64);
      if (pieces.some(([q]) => q === s)) continue;
      pieces.push([s, p]); return s;
    }
    return -1;
  };
  const wk = put(6), bk = put(-6), wq = put(rnd() < 0.5 ? 4 : 3), bq = put(rnd() < 0.5 ? -5 : -4);
  if ([wk, bk, wq, bq].includes(-1)) continue;
  const fen = build(pieces);
  if (seen.has(fen)) continue;
  let pos, sols;
  try { if (!valid(fen)) continue; pos = Position.fromFen(fen); } catch { continue; }
  const caps = pos.legalMoves().filter(m => {
    const target = pos.board[m.to];
    if (!target || target > 0) return false;
    const n = pos.play(m);
    const moverVal = V[Math.abs(pos.board[m.from])];
    const gain = V[Math.abs(target)];
    const recaptured = n.isAttacked(m.to, -1);
    return gain >= 3 && (gain > moverVal || !recaptured);
  });
  if (caps.length !== 1) continue;
  sols = [pos.san(caps[0])];
  seen.add(fen);
  out.push({ fen, sols, level: 1, theme: 'tactics' });
  extra++;
}

const lines = out.map((p, i) => {
  const id = 'G' + String(i + 1).padStart(2, '0');
  return `  { id: '${id}', theme: '${p.theme}', level: ${p.level}, side: 'w', fen: '${p.fen}', intended: ['${p.sols[0]}'],\n    prompt: T('اعثر على أفضل نقلة.', 'Trouve le meilleur coup.', 'Find the best move.') },`;
});
const body = `import { Puzzle, T } from './types';\n\n/** Generated and machine-verified by tools/gen-puzzles.mjs (mates and captures checked\n *  with the academy rules engine). */\nexport const EXTRA: (Omit<Puzzle, 'solutions'> & { intended?: string[] })[] = [\n${lines.join('\n')}\n];\n`;
fs.writeFileSync('src/content/puzzles.extra.ts', body);
console.log('generated', out.length, 'puzzles (', out.filter(p => p.theme === 'mate1').length, 'mates,', extra, 'captures )');
