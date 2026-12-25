/* SamPro Chess Academy — rules engine.
 * Full FIDE rules: castling, en passant, promotion, stalemate,
 * insufficient material, fifty-move, threefold repetition, SAN, FEN, PGN.
 * Squares: 0=a1 .. 63=h8. White = +1, Black = -1.
 */

export const WHITE = 1 as const;
export const BLACK = -1 as const;
export type Color = 1 | -1;
export type PieceType = 'p' | 'n' | 'b' | 'r' | 'q' | 'k';

export const PAWN = 1, KNIGHT = 2, BISHOP = 3, ROOK = 4, QUEEN = 5, KING = 6;

const LETTER: Record<number, string> = { 1: 'p', 2: 'n', 3: 'b', 4: 'r', 5: 'q', 6: 'k' };
const FROM_LETTER: Record<string, number> = { p: 1, n: 2, b: 3, r: 4, q: 5, k: 6 };

export interface Move {
  from: number;
  to: number;
  promo?: PieceType;
  ep?: boolean;      // en passant capture
  castle?: 'k' | 'q';
  double?: boolean;  // two-square pawn push
}

export const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

export function fileOf(sq: number): number { return sq & 7; }
export function rankOf(sq: number): number { return sq >> 3; }
export function sq(file: number, rank: number): number { return rank * 8 + file; }
export function squareName(sq: number): string {
  return 'abcdefgh'[fileOf(sq)] + (rankOf(sq) + 1);
}
export function nameToSquare(name: string): number {
  const f = 'abcdefgh'.indexOf(name[0]);
  const r = parseInt(name[1], 10) - 1;
  return sq(f, r);
}
export function pieceChar(p: number): string {
  if (!p) return '';
  const c = LETTER[Math.abs(p)];
  return p > 0 ? c.toUpperCase() : c;
}
export function pieceType(p: number): number { return Math.abs(p); }
export function colorOf(p: number): Color { return (p > 0 ? 1 : -1) as Color; }

const KNIGHT_D: number[][] = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]];
const BISHOP_D: number[][] = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
const ROOK_D: number[][] = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const KING_D: number[][] = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];

export const CASTLE_WK = 1, CASTLE_WQ = 2, CASTLE_BK = 4, CASTLE_BQ = 8;

export class Position {
  board: Int8Array;      // 64 squares
  turn: Color;
  castling: number;      // bit flags
  ep: number;            // en passant target square, -1 if none
  halfmove: number;
  fullmove: number;

  constructor(board: Int8Array, turn: Color, castling: number, ep: number, halfmove: number, fullmove: number) {
    this.board = board; this.turn = turn; this.castling = castling;
    this.ep = ep; this.halfmove = halfmove; this.fullmove = fullmove;
  }

  static start(): Position { return Position.fromFen(START_FEN); }

  static fromFen(fen: string): Position {
    const parts = fen.trim().split(/\s+/);
    const board = new Int8Array(64);
    const rows = parts[0].split('/');
    if (rows.length !== 8) throw new Error('Invalid FEN: ' + fen);
    for (let r = 0; r < 8; r++) {
      let f = 0;
      for (const ch of rows[r]) {
        if (/\d/.test(ch)) { f += parseInt(ch, 10); }
        else {
          const t = FROM_LETTER[ch.toLowerCase()];
          if (!t) throw new Error('Invalid FEN piece: ' + ch);
          board[sq(f, 7 - r)] = (ch === ch.toUpperCase() ? t : -t);
          f++;
        }
      }
      if (f !== 8) throw new Error('Invalid FEN row: ' + rows[r]);
    }
    const turn: Color = (parts[1] === 'b' ? -1 : 1) as Color;
    let castling = 0;
    const c = parts[2] || '-';
    if (c.includes('K')) castling |= CASTLE_WK;
    if (c.includes('Q')) castling |= CASTLE_WQ;
    if (c.includes('k')) castling |= CASTLE_BK;
    if (c.includes('q')) castling |= CASTLE_BQ;
    const ep = (parts[3] && parts[3] !== '-') ? nameToSquare(parts[3]) : -1;
    return new Position(board, turn, castling, ep,
      parts[4] ? parseInt(parts[4], 10) : 0,
      parts[5] ? parseInt(parts[5], 10) : 1);
  }

  toFen(): string {
    let out = '';
    for (let r = 7; r >= 0; r--) {
      let empty = 0;
      for (let f = 0; f < 8; f++) {
        const p = this.board[sq(f, r)];
        if (!p) { empty++; continue; }
        if (empty) { out += empty; empty = 0; }
        out += pieceChar(p);
      }
      if (empty) out += empty;
      if (r > 0) out += '/';
    }
    let c = '';
    if (this.castling & CASTLE_WK) c += 'K';
    if (this.castling & CASTLE_WQ) c += 'Q';
    if (this.castling & CASTLE_BK) c += 'k';
    if (this.castling & CASTLE_BQ) c += 'q';
    return out + ' ' + (this.turn === 1 ? 'w' : 'b') + ' ' + (c || '-') + ' ' +
      (this.ep >= 0 ? squareName(this.ep) : '-') + ' ' + this.halfmove + ' ' + this.fullmove;
  }

  clone(): Position {
    return new Position(this.board.slice(), this.turn, this.castling, this.ep, this.halfmove, this.fullmove);
  }

  pieceAt(s: number): number { return this.board[s]; }

  findKing(color: Color): number {
    const k = KING * color;
    for (let i = 0; i < 64; i++) if (this.board[i] === k) return i;
    return -1;
  }

  isAttacked(target: number, by: Color): boolean {
    const b = this.board;
    const tf = fileOf(target), tr = rankOf(target);
    // pawns
    const pawn = PAWN * by;
    const pr = tr - by; // rank the attacking pawn would sit on
    if (pr >= 0 && pr < 8) {
      for (const df of [-1, 1]) {
        const pf = tf + df;
        if (pf >= 0 && pf < 8 && b[sq(pf, pr)] === pawn) return true;
      }
    }
    // knights
    const kn = KNIGHT * by;
    for (const [df, dr] of KNIGHT_D) {
      const f = tf + df, r = tr + dr;
      if (f >= 0 && f < 8 && r >= 0 && r < 8 && b[sq(f, r)] === kn) return true;
    }
    // king
    const kg = KING * by;
    for (const [df, dr] of KING_D) {
      const f = tf + df, r = tr + dr;
      if (f >= 0 && f < 8 && r >= 0 && r < 8 && b[sq(f, r)] === kg) return true;
    }
    // sliding
    const q = QUEEN * by, rk = ROOK * by, bs = BISHOP * by;
    for (const [df, dr] of BISHOP_D) {
      let f = tf + df, r = tr + dr;
      while (f >= 0 && f < 8 && r >= 0 && r < 8) {
        const p = b[sq(f, r)];
        if (p) { if (p === bs || p === q) return true; break; }
        f += df; r += dr;
      }
    }
    for (const [df, dr] of ROOK_D) {
      let f = tf + df, r = tr + dr;
      while (f >= 0 && f < 8 && r >= 0 && r < 8) {
        const p = b[sq(f, r)];
        if (p) { if (p === rk || p === q) return true; break; }
        f += df; r += dr;
      }
    }
    return false;
  }

  inCheck(color: Color = this.turn): boolean {
    const k = this.findKing(color);
    if (k < 0) return false;
    return this.isAttacked(k, (-color) as Color);
  }

  private genPseudo(color: Color): Move[] {
    const moves: Move[] = [];
    const b = this.board;
    for (let from = 0; from < 64; from++) {
      const p = b[from];
      if (!p || colorOf(p) !== color) continue;
      const t = pieceType(p);
      const f = fileOf(from), r = rankOf(from);
      if (t === PAWN) {
        const dir = color === 1 ? 1 : -1;
        const startRank = color === 1 ? 1 : 6;
        const promoRank = color === 1 ? 7 : 0;
        const one = r + dir;
        if (one >= 0 && one < 8 && !b[sq(f, one)]) {
          if (one === promoRank) {
            for (const pr of ['q', 'r', 'b', 'n'] as PieceType[]) moves.push({ from, to: sq(f, one), promo: pr });
          } else {
            moves.push({ from, to: sq(f, one) });
            const two = r + 2 * dir;
            if (r === startRank && !b[sq(f, two)]) moves.push({ from, to: sq(f, two), double: true });
          }
        }
        for (const df of [-1, 1]) {
          const cf = f + df, cr = r + dir;
          if (cf < 0 || cf > 7 || cr < 0 || cr > 7) continue;
          const to = sq(cf, cr);
          const tp = b[to];
          if (tp && colorOf(tp) !== color) {
            if (cr === promoRank) {
              for (const pr of ['q', 'r', 'b', 'n'] as PieceType[]) moves.push({ from, to, promo: pr });
            } else moves.push({ from, to });
          } else if (!tp && to === this.ep) {
            moves.push({ from, to, ep: true });
          }
        }
      } else if (t === KNIGHT || t === KING) {
        const deltas = t === KNIGHT ? KNIGHT_D : KING_D;
        for (const [df, dr] of deltas) {
          const nf = f + df, nr = r + dr;
          if (nf < 0 || nf > 7 || nr < 0 || nr > 7) continue;
          const to = sq(nf, nr);
          const tp = b[to];
          if (!tp || colorOf(tp) !== color) moves.push({ from, to });
        }
        if (t === KING) {
          const home = color === 1 ? 4 : 60;
          if (from === home && !this.isAttacked(home, (-color) as Color)) {
            const kSide = color === 1 ? CASTLE_WK : CASTLE_BK;
            const qSide = color === 1 ? CASTLE_WQ : CASTLE_BQ;
            if (this.castling & kSide) {
              const f5 = sq(5, r), f6 = sq(6, r), f7 = sq(7, r);
              if (!b[f5] && !b[f6] && b[f7] === ROOK * color &&
                !this.isAttacked(f5, (-color) as Color) && !this.isAttacked(f6, (-color) as Color)) {
                moves.push({ from, to: f6, castle: 'k' });
              }
            }
            if (this.castling & qSide) {
              const d1 = sq(3, r), c1 = sq(2, r), b1 = sq(1, r), a1 = sq(0, r);
              if (!b[d1] && !b[c1] && !b[b1] && b[a1] === ROOK * color &&
                !this.isAttacked(d1, (-color) as Color) && !this.isAttacked(c1, (-color) as Color)) {
                moves.push({ from, to: c1, castle: 'q' });
              }
            }
          }
        }
      } else {
        const dirs = t === BISHOP ? BISHOP_D : t === ROOK ? ROOK_D : KING_D;
        for (const [df, dr] of dirs) {
          let nf = f + df, nr = r + dr;
          while (nf >= 0 && nf < 8 && nr >= 0 && nr < 8) {
            const to = sq(nf, nr);
            const tp = b[to];
            if (tp) {
              if (colorOf(tp) !== color) moves.push({ from, to });
              break;
            }
            moves.push({ from, to });
            nf += df; nr += dr;
          }
        }
      }
    }
    return moves;
  }

  /** Apply a move on this position, mutating it. */
  apply(m: Move): void {
    const b = this.board;
    const p = b[m.from];
    const color = colorOf(p);
    const isCapture = b[m.to] !== 0 || !!m.ep;
    b[m.from] = 0;
    if (m.ep) {
      b[sq(fileOf(m.to), rankOf(m.from))] = 0;
    }
    if (m.castle) {
      const r = rankOf(m.from);
      if (m.castle === 'k') { b[sq(5, r)] = b[sq(7, r)]; b[sq(7, r)] = 0; }
      else { b[sq(3, r)] = b[sq(0, r)]; b[sq(0, r)] = 0; }
    }
    b[m.to] = m.promo ? (FROM_LETTER[m.promo] * color) : p;

    // castling rights
    if (pieceType(p) === KING) {
      this.castling &= ~(color === 1 ? (CASTLE_WK | CASTLE_WQ) : (CASTLE_BK | CASTLE_BQ));
    }
    if (m.from === 0 || m.to === 0) this.castling &= ~CASTLE_WQ;
    if (m.from === 7 || m.to === 7) this.castling &= ~CASTLE_WK;
    if (m.from === 56 || m.to === 56) this.castling &= ~CASTLE_BQ;
    if (m.from === 63 || m.to === 63) this.castling &= ~CASTLE_BK;

    this.ep = m.double ? sq(fileOf(m.from), (rankOf(m.from) + rankOf(m.to)) / 2) : -1;
    if (pieceType(p) === PAWN || isCapture) this.halfmove = 0;
    else this.halfmove = this.halfmove + 1;
    if (color === -1) this.fullmove++;
    this.turn = (-color) as Color;
  }

  /** Returns a new position with the move applied (this one is unchanged). */
  play(m: Move): Position {
    const n = this.clone();
    n.apply(m);
    return n;
  }

  legalMoves(): Move[] {
    const out: Move[] = [];
    for (const m of this.genPseudo(this.turn)) {
      const n = this.clone();
      n.apply(m);
      if (!n.inCheck(this.turn)) out.push(m);
    }
    return out;
  }

  legalMovesFrom(from: number): Move[] {
    return this.legalMoves().filter(m => m.from === from);
  }

  /** True when the side to move has no legal moves. */
  hasNoLegalMoves(): boolean {
    return this.legalMoves().length === 0;
  }

  isCheckmate(): boolean { return this.inCheck() && this.hasNoLegalMoves(); }
  isStalemate(): boolean { return !this.inCheck() && this.hasNoLegalMoves(); }

  isInsufficientMaterial(): boolean {
    const counts: Record<number, number> = {};
    const bishops: number[] = [];
    let knights = 0, others = 0;
    for (let i = 0; i < 64; i++) {
      const p = this.board[i];
      if (!p) continue;
      const t = pieceType(p);
      counts[t] = (counts[t] || 0) + 1;
      if (t === BISHOP) bishops.push((fileOf(i) + rankOf(i)) % 2);
      if (t === KNIGHT) knights++;
      if (t !== KING && t !== BISHOP && t !== KNIGHT) others++;
    }
    if (others > 0) return false;
    if ((counts[BISHOP] || 0) + knights <= 1) return true;
    // only bishops, all on the same colour complex
    if (knights === 0 && bishops.length > 0) {
      const first = bishops[0];
      return bishops.every(c => c === first);
    }
    return false;
  }

  isFiftyMoveDraw(): boolean { return this.halfmove >= 100; }

  /** Compact key for repetition detection. */
  positionKey(): string {
    return this.toFen().split(' ').slice(0, 4).join(' ');
  }

  san(m: Move): string {
    const p = this.board[m.from];
    const t = pieceType(p);
    let out = '';
    if (m.castle) {
      out = m.castle === 'k' ? 'O-O' : 'O-O-O';
    } else if (t === PAWN) {
      if (m.from % 8 !== m.to % 8) out += 'abcdefgh'[fileOf(m.from)] + 'x';
      out += squareName(m.to);
      if (m.promo) out += '=' + m.promo.toUpperCase();
    } else {
      out += LETTER[t].toUpperCase();
      // disambiguation
      const others = this.legalMoves().filter(o =>
        o.to === m.to && o.from !== m.from && pieceType(this.board[o.from]) === t &&
        colorOf(this.board[o.from]) === colorOf(p));
      if (others.length) {
        const sameFile = others.some(o => fileOf(o.from) === fileOf(m.from));
        const sameRank = others.some(o => rankOf(o.from) === rankOf(m.from));
        if (!sameFile) out += 'abcdefgh'[fileOf(m.from)];
        else if (!sameRank) out += String(rankOf(m.from) + 1);
        else out += squareName(m.from);
      }
      if (this.board[m.to]) out += 'x';
      out += squareName(m.to);
    }
    const next = this.play(m);
    if (next.inCheck()) out += next.hasNoLegalMoves() ? '#' : '+';
    return out;
  }

  /** Find a legal move by SAN string (tolerant of +/# and !?). */
  moveFromSan(text: string): Move | null {
    const clean = text.replace(/[+#!?]/g, '').replace(/0/g, 'O').trim();
    const moves = this.legalMoves();
    for (const m of moves) {
      const s = this.san(m).replace(/[+#!?]/g, '');
      if (s === clean) return m;
    }
    return null;
  }

  /** Parse a list of SAN moves and return the resulting position. */
  static fromSanMoves(fen: string, sans: string[]): { position: Position; moves: Move[] } {
    let pos = Position.fromFen(fen);
    const moves: Move[] = [];
    for (const s of sans) {
      const m = pos.moveFromSan(s);
      if (!m) throw new Error('Illegal SAN move: ' + s + ' in ' + fen);
      moves.push(m);
      pos = pos.play(m);
    }
    return { position: pos, moves };
  }
}

/* ---------- Game wrapper with history, repetition, PGN ---------- */

export interface HistoryEntry { move: Move; san: string; fen: string; }

export class Game {
  start: string;
  moves: HistoryEntry[] = [];
  pos: Position;
  keys: string[] = [];

  constructor(fen: string = START_FEN) {
    this.start = fen;
    this.pos = Position.fromFen(fen);
    this.keys = [this.pos.positionKey()];
  }

  get turn(): Color { return this.pos.turn; }
  get lastMove(): Move | null { return this.moves.length ? this.moves[this.moves.length - 1].move : null; }

  legalMoves(): Move[] { return this.pos.legalMoves(); }
  legalMovesFrom(s: number): Move[] { return this.pos.legalMovesFrom(s); }
  inCheck(): boolean { return this.pos.inCheck(); }

  move(m: Move): HistoryEntry {
    const san = this.pos.san(m);
    this.pos.apply(m);
    const entry = { move: m, san, fen: this.pos.toFen() };
    this.moves.push(entry);
    this.keys.push(this.pos.positionKey());
    return entry;
  }

  undo(): void {
    if (!this.moves.length) return;
    this.moves.pop();
    this.keys.pop();
    this.pos = Position.fromFen(this.moves.length ? this.moves[this.moves.length - 1].fen : this.start);
  }

  positionAt(ply: number): Position {
    if (ply <= 0) return Position.fromFen(this.start);
    return Position.fromFen(this.moves[ply - 1].fen);
  }

  repetitionCount(): number {
    const key = this.pos.positionKey();
    let n = 0;
    for (const k of this.keys) if (k === key) n++;
    return n;
  }

  isThreefold(): boolean { return this.repetitionCount() >= 3; }

  result(): 'checkmate' | 'stalemate' | 'insufficient' | 'fifty' | 'threefold' | null {
    if (this.pos.isCheckmate()) return 'checkmate';
    if (this.pos.isStalemate()) return 'stalemate';
    if (this.pos.isInsufficientMaterial()) return 'insufficient';
    if (this.pos.isFiftyMoveDraw()) return 'fifty';
    if (this.isThreefold()) return 'threefold';
    return null;
  }

  toPgn(opts: { white?: string; black?: string; event?: string; result?: string } = {}): string {
    const date = new Date();
    const d = `${date.getFullYear()}.${String(date.getMonth() + 1).padStart(2, '0')}.${String(date.getDate()).padStart(2, '0')}`;
    let res = opts.result || '*';
    const r = this.result();
    if (!opts.result && r) {
      if (r === 'checkmate') res = this.pos.turn === 1 ? '0-1' : '1-0';
      else res = '1/2-1/2';
    }
    const tags: [string, string][] = [
      ['Event', opts.event || 'SamPro Chess Academy'],
      ['Site', 'Local'],
      ['Date', d],
      ['Round', '1'],
      ['White', opts.white || 'Learner'],
      ['Black', opts.black || 'Computer'],
      ['Result', res],
      ['FEN', this.start],
      ['SetUp', '1'],
    ];
    let body = '';
    let n = 1;
    if (this.pos.turn === -1) body += `${n}. ... `;
    const firstMoveIsBlack = Position.fromFen(this.start).turn === -1;
    let i = 0;
    let moveNo = firstMoveIsBlack ? 1 : 1;
    let whiteToMove = !firstMoveIsBlack;
    for (const h of this.moves) {
      if (whiteToMove) body += `${moveNo}. `;
      else if (i === 0) body += `${moveNo}... `;
      body += h.san + ' ';
      if (whiteToMove) { whiteToMove = false; }
      else { whiteToMove = true; moveNo++; }
      i++;
    }
    body += res;
    // wrap at 80 chars
    const words = body.trim().split(/\s+/);
    let line = '', out = '';
    for (const w of words) {
      if ((line + ' ' + w).trim().length > 80) { out += line.trim() + '\n'; line = w; }
      else line += ' ' + w;
    }
    out += line.trim();
    return tags.map(([k, v]) => `[${k} "${v}"]`).join('\n') + '\n\n' + out + '\n';
  }

  static fromPgn(pgn: string): Game {
    const fenMatch = pgn.match(/\[FEN\s+"([^"]+)"\]/);
    const game = new Game(fenMatch ? fenMatch[1] : START_FEN);
    let text = pgn.replace(/\[[^\]]*\]/g, ' ');
    text = text.replace(/\{[^}]*\}/g, ' ');
    text = text.replace(/;[^\n]*/g, ' ');
    text = text.replace(/\$\d+/g, ' ');
    text = text.replace(/\d+\s*\.(\.\.)?/g, ' ');
    text = text.replace(/(1-0|0-1|1\/2-1\/2|\*)/g, ' ');
    const tokens = text.split(/\s+/).filter(Boolean);
    for (const tk of tokens) {
      const m = game.pos.moveFromSan(tk);
      if (!m) break;
      game.move(m);
    }
    return game;
  }
}

/* ---------- helpers for the UI ---------- */

export function uci(m: Move): string {
  return squareName(m.from) + squareName(m.to) + (m.promo || '');
}

export function moveFromUci(pos: Position, u: string): Move | null {
  if (!u || u.length < 4) return null;
  const from = nameToSquare(u.slice(0, 2));
  const to = nameToSquare(u.slice(2, 4));
  const promo = u[4] as PieceType | undefined;
  const list = pos.legalMoves().filter(m => m.from === from && m.to === to);
  if (!list.length) return null;
  if (promo) return list.find(m => m.promo === promo) || null;
  return list.find(m => !m.promo) || list[0];
}

export const PIECE_VALUE: Record<number, number> = { 1: 1, 2: 3, 3: 3, 4: 5, 5: 9, 6: 0 };

export function materialBalance(pos: Position): number {
  let s = 0;
  for (let i = 0; i < 64; i++) {
    const p = pos.board[i];
    if (!p) continue;
    s += PIECE_VALUE[pieceType(p)] * colorOf(p);
  }
  return s;
}

export function perft(pos: Position, depth: number): number {
  if (depth === 0) return 1;
  const moves = pos.legalMoves();
  if (depth === 1) return moves.length;
  let n = 0;
  for (const m of moves) {
    const next = pos.play(m);
    n += perft(next, depth - 1);
  }
  return n;
}
