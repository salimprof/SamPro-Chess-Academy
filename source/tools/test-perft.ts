import { Position, perft } from '../src/chess/engine';
const cases: [string, string, number[]][] = [
  ['startpos', 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', [20, 400, 8902, 197281]],
  ['kiwipete', 'r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq -', [48, 2039, 97862]],
  ['ep-heavy', '8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - -', [14, 191, 2812, 43238]],
  ['promo/castle', 'r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq -', [6, 264, 9467]],
  ['p5', 'rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ -', [44, 1486, 62379]],
  ['p6', 'r4rk1/1pp1qppp/p1np1n2/2b1p1B1/2B1P1b1/P1NP1N2/1PP1QPPP/R4RK1 w - -', [46, 2079, 89890]],
];
let fail = 0;
for (const [name, fen, expected] of cases) {
  for (let d = 1; d <= expected.length; d++) {
    const t0 = Date.now();
    const n = perft(Position.fromFen(fen), d);
    const ok = n === expected[d - 1];
    if (!ok) fail++;
    console.log(`${ok ? 'OK  ' : 'FAIL'} ${name} depth ${d}: ${n} (expected ${expected[d - 1]}) ${Date.now() - t0}ms`);
  }
}
console.log(fail === 0 ? 'PERFT ALL PASS' : `PERFT FAILURES: ${fail}`);
process.exit(fail ? 1 : 0);
