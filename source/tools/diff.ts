import { Position } from '../src/chess/engine';
const ChessMod = require('chess.js'); const Chess = ChessMod.Chess || ChessMod.default || ChessMod;
const fens = [
  'r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1',
  'rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 0 1',
];
for (const fen of fens) {
  const c = new Chess(fen);
  const ref = new Set<string>(c.moves({ verbose: true }).map((m: any) => m.from + m.to + (m.promotion || '')));
  const mine = new Set<string>(Position.fromFen(fen).legalMoves().map(m => {
    const n = (s: number) => 'abcdefgh'[s & 7] + ((s >> 3) + 1);
    return n(m.from) + n(m.to) + (m.promo || '');
  }));
  const missing = [...ref].filter(x => !mine.has(x));
  const extra = [...mine].filter(x => !ref.has(x));
  console.log(fen);
  console.log(' ref', ref.size, 'mine', mine.size, 'missing', missing, 'extra', extra);
}
