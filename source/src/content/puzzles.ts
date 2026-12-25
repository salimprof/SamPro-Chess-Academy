import { Puzzle, T } from './types';
import { VERIFIED } from './puzzles.gen';
import { EXTRA } from './puzzles.extra';

/** Curated positions. Solutions are computed and checked by the build
 * (tools/verify-puzzles.mjs) with the bundled Stockfish, then written to
 * puzzles.gen.ts. A puzzle without a verified solution is not shown. */

export const RAW: (Omit<Puzzle, 'solutions'> & { intended?: string[] })[] = [
  // ---- mate in 1 -------------------------------------------------------
  { id: 'P01', theme: 'mate1', level: 1, side: 'w', fen: '6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1',
    prompt: T('كش مات في نقلة واحدة.', 'Échec et mat en un coup.', 'Mate in one.'),
    hint: T('الصف الثامن خالٍ إلا من الملك.', 'La 8e rangée est presque vide.', 'The eighth rank is almost empty.') },
  { id: 'P02', theme: 'mate1', level: 1, side: 'w', fen: '7k/8/6K1/8/8/8/8/R7 w - - 0 1',
    prompt: T('كش مات في نقلة واحدة.', 'Échec et mat en un coup.', 'Mate in one.'),
    hint: T('ملكك يحمي مربعين هروب.', 'Ton roi couvre deux cases de fuite.', 'Your king covers two escape squares.') },
  { id: 'P03', theme: 'mate1', level: 1, side: 'w', fen: '7k/8/6K1/8/8/8/8/Q7 w - - 0 1',
    prompt: T('كش مات في نقلة واحدة.', 'Échec et mat en un coup.', 'Mate in one.') },
  { id: 'P04', theme: 'mate1', level: 1, side: 'w', fen: '6k1/5ppp/8/8/8/8/8/3Q2K1 w - - 0 1',
    prompt: T('كش مات في نقلة واحدة.', 'Échec et mat en un coup.', 'Mate in one.') },
  { id: 'P05', theme: 'mate1', level: 1, side: 'w', fen: '6rk/6pp/7N/8/8/8/8/6K1 w - - 0 1',
    prompt: T('كش مات في نقلة واحدة.', 'Échec et mat en un coup.', 'Mate in one.'),
    hint: T('حصانك قريب من الملك.', 'Ton cavalier est tout près du roi.', 'Your knight is close to the king.') },
  { id: 'P06', theme: 'mate1', level: 1, side: 'w', fen: '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1',
    prompt: T('كش مات في نقلة واحدة.', 'Échec et mat en un coup.', 'Mate in one.') },
  { id: 'P07', theme: 'mate1', level: 1, side: 'w', fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR w KQkq - 4 4',
    prompt: T('كش مات في نقلة واحدة.', 'Échec et mat en un coup.', 'Mate in one.'),
    hint: T('البيدق f7 هو أضعف نقطة.', 'Le pion f7 est le point faible.', 'The f7 pawn is the weak point.') },
  { id: 'P08', theme: 'mate1', level: 1, side: 'w', fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4',
    prompt: T('كش مات في نقلة واحدة.', 'Échec et mat en un coup.', 'Mate in one.') },
  { id: 'P09', theme: 'mate1', level: 2, side: 'w', fen: '7k/5Q2/6K1/8/8/8/8/8 w - - 0 1',
    prompt: T('كش مات في نقلة واحدة.', 'Échec et mat en un coup.', 'Mate in one.') },
  { id: 'P10', theme: 'mate1', level: 2, side: 'b', fen: '3r2k1/5ppp/8/8/8/8/5PPP/6K1 b - - 0 1',
    prompt: T('الأسود يلعب: كش مات في نقلة واحدة.', 'Les Noirs jouent : mat en un coup.', 'Black to play: mate in one.') },
  // ---- simple captures / tactics --------------------------------------
  { id: 'P11', intended: ['Bxd5'], theme: 'tactics', level: 1, side: 'w', fen: '4k3/8/8/3q4/4B3/8/8/4K3 w - - 0 1',
    prompt: T('اعثر على أفضل نقلة.', 'Trouve le meilleur coup.', 'Find the best move.') },
  { id: 'P12', intended: ['Nc7+'], theme: 'fork', level: 1, side: 'w', fen: 'r3k3/8/8/3N4/8/8/8/4K3 w - - 0 1',
    prompt: T('اعثر على أفضل نقلة.', 'Trouve le meilleur coup.', 'Find the best move.'),
    hint: T('حصان يهدد قطعتين في آن واحد.', 'Un cavalier peut menacer deux pièces.', 'One knight can threaten two pieces.') },
  { id: 'P13', intended: ['Qa4+'], theme: 'fork', level: 2, side: 'w', fen: 'r3k3/8/8/8/8/8/8/3QK3 w - - 0 1',
    prompt: T('اعثر على أفضل نقلة.', 'Trouve le meilleur coup.', 'Find the best move.') },
  { id: 'P14', intended: ['Kxe2'], theme: 'tactics', level: 1, side: 'w', fen: '4k3/8/8/8/8/8/4r3/4K2R w - - 0 1',
    prompt: T('اعثر على أفضل نقلة.', 'Trouve le meilleur coup.', 'Find the best move.') },
  { id: 'P15', intended: ['Rxc8+'], theme: 'tactics', level: 2, side: 'w', fen: '2r3k1/5ppp/8/8/8/8/5PPP/2R3K1 w - - 0 1',
    prompt: T('اعثر على أفضل نقلة.', 'Trouve le meilleur coup.', 'Find the best move.') },
  { id: 'P16', theme: 'tactics', level: 2, side: 'w', fen: 'r1b1k2r/pppp1ppp/2n2q2/2b1p3/2B1P3/2N2N2/PPPP1PPP/R1BQ1RK1 w kq - 0 6',
    prompt: T('اعثر على أفضل نقلة.', 'Trouve le meilleur coup.', 'Find the best move.') },
  { id: 'P17', intended: ['Rxe7+'], theme: 'pin', level: 2, side: 'w', fen: '4k3/4r3/8/8/8/8/8/4R1K1 w - - 0 1',
    prompt: T('اعثر على أفضل نقلة.', 'Trouve le meilleur coup.', 'Find the best move.') },
  { id: 'P18', intended: ['Rxd8+'], theme: 'pin', level: 2, side: 'w', fen: '3rk3/8/8/8/8/8/8/3RK3 w - - 0 1',
    prompt: T('اعثر على أفضل نقلة.', 'Trouve le meilleur coup.', 'Find the best move.') },
  { id: 'P19', theme: 'tactics', level: 1, side: 'w', fen: '4k3/8/8/8/3n4/8/8/4K1R1 w - - 0 1',
    prompt: T('اعثر على أفضل نقلة.', 'Trouve le meilleur coup.', 'Find the best move.') },
  { id: 'P20', intended: ['Rxc5'], theme: 'tactics', level: 1, side: 'w', fen: '4k3/8/8/2b5/8/8/8/2R1K3 w - - 0 1',
    prompt: T('اعثر على أفضل نقلة.', 'Trouve le meilleur coup.', 'Find the best move.') },
  { id: 'P21', intended: ['Nxd5'], theme: 'tactics', level: 3, side: 'w', fen: 'r3k2r/ppp2ppp/2n5/3q4/8/2N5/PPP2PPP/R2QK2R w KQkq - 0 1',
    prompt: T('اعثر على أفضل نقلة.', 'Trouve le meilleur coup.', 'Find the best move.') },
  { id: 'P22', theme: 'tactics', level: 3, side: 'w', fen: '2r2rk1/pp3ppp/8/8/8/8/PP3PPP/2R2RK1 w - - 0 1',
    prompt: T('اعثر على أفضل نقلة.', 'Trouve le meilleur coup.', 'Find the best move.') },
  { id: 'P23', theme: 'tactics', level: 2, side: 'w', fen: '6k1/5ppp/8/8/8/8/5PPP/1R4K1 w - - 0 1',
    prompt: T('اعثر على أفضل نقلة.', 'Trouve le meilleur coup.', 'Find the best move.') },
  { id: 'P24', theme: 'fork', level: 2, side: 'w', fen: '4k3/8/8/3N4/8/8/8/2q1K3 w - - 0 1',
    prompt: T('اعثر على أفضل نقلة.', 'Trouve le meilleur coup.', 'Find the best move.') },
  // ---- endgames -------------------------------------------------------
  { id: 'P25', theme: 'endgame', level: 2, side: 'w', fen: '8/8/8/8/8/4k3/4P3/4K3 w - - 0 1',
    prompt: T('نهاية مباراة: اعثر على أفضل نقلة.', 'Finale : trouve le meilleur coup.', 'Endgame: find the best move.') },
  { id: 'P26', theme: 'endgame', level: 3, side: 'w', fen: '8/8/8/8/8/8/1p6/K1k5 w - - 0 1',
    prompt: T('نهاية مباراة: اعثر على أفضل نقلة.', 'Finale : trouve le meilleur coup.', 'Endgame: find the best move.') },
  { id: 'P27', theme: 'endgame', level: 3, side: 'w', fen: '8/8/8/3k4/8/8/3P4/3K4 w - - 0 1',
    prompt: T('نهاية مباراة: اعثر على أفضل نقلة.', 'Finale : trouve le meilleur coup.', 'Endgame: find the best move.') },
  { id: 'P28', theme: 'endgame', level: 3, side: 'w', fen: '8/8/8/8/8/8/6P1/6K1 w - - 0 1',
    prompt: T('نهاية مباراة: اعثر على أفضل نقلة.', 'Finale : trouve le meilleur coup.', 'Endgame: find the best move.') },
  { id: 'P29', theme: 'endgame', level: 3, side: 'w', fen: '4k3/8/4K3/8/8/8/4P3/8 w - - 0 1',
    prompt: T('نهاية مباراة: اعثر على أفضل نقلة.', 'Finale : trouve le meilleur coup.', 'Endgame: find the best move.') },
  // ---- mate in 2 ------------------------------------------------------
  { id: 'P30', theme: 'tactics', level: 3, side: 'w', fen: '6k1/5p1p/6p1/8/8/8/5PPP/3Q2K1 w - - 0 1',
    prompt: T('كش مات في نقلتين.', 'Échec et mat en deux coups.', 'Mate in two.') },
  { id: 'P31', theme: 'tactics', level: 3, side: 'w', fen: '6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1',
    prompt: T('كش مات في نقلتين.', 'Échec et mat en deux coups.', 'Mate in two.') },
  { id: 'P32', theme: 'tactics', level: 3, side: 'w', fen: '7k/6pp/8/8/8/8/8/R6K w - - 0 1',
    prompt: T('كش مات في نقلتين.', 'Échec et mat en deux coups.', 'Mate in two.') },
  { id: 'P33', theme: 'mate1', level: 1, side: 'w', fen: '7k/8/6K1/8/8/8/8/1R6 w - - 0 1',
    prompt: T('كش مات في نقلة واحدة.', 'Échec et mat en un coup.', 'Mate in one.') },
  { id: 'P37', theme: 'mate1', level: 1, side: 'w', fen: '7k/6pp/8/8/8/8/6PP/1R5K w - - 0 1',
    prompt: T('كش مات في نقلة واحدة.', 'Échec et mat en un coup.', 'Mate in one.') },
  { id: 'P38', theme: 'mate1', level: 1, side: 'w', fen: '7k/5ppp/8/8/8/8/5PPP/2R3K1 w - - 0 1',
    prompt: T('كش مات في نقلة واحدة.', 'Échec et mat en un coup.', 'Mate in one.') },
  { id: 'P39', theme: 'mate1', level: 2, side: 'w', fen: '6k1/5ppp/8/8/8/8/5PPP/2R3K1 w - - 0 1',
    prompt: T('كش مات في نقلة واحدة.', 'Échec et mat en un coup.', 'Mate in one.') },
];

export const ALL_RAW = [...RAW, ...EXTRA];

export const PUZZLES: Puzzle[] = ALL_RAW
  .filter(p => VERIFIED[p.id] && VERIFIED[p.id].solutions.length > 0)
  .map(p => ({ ...p, solutions: VERIFIED[p.id].solutions }));

export const PUZZLE_THEMES: Record<string, { ar: string; fr: string; en: string }> = {
  mate1: T('كش مات في نقلة', 'Mat en un', 'Mate in one'),
  mate2: T('كش مات في نقلتين', 'Mat en deux', 'Mate in two'),
  tactics: T('مكسب مادي', 'Gain matériel', 'Win material'),
  fork: T('شوكة', 'Fourchette', 'Fork'),
  pin: T('تثبيت', 'Clouage', 'Pin'),
  endgame: T('نهاية مباراة', 'Finale', 'Endgame'),
  custom: T('لغز الأستاذ', "Puzzle de l'enseignant", "Teacher's puzzle"),
};
