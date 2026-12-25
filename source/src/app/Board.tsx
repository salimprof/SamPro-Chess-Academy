import * as React from 'react';
import { Position, Move, squareName, nameToSquare, fileOf, rankOf, colorOf, pieceType } from '../chess/engine';
import { Piece, pieceFromChar, P } from './pieces';
import { sfx } from './sound';

export interface Arrow { from: string; to: string; color?: string }

export interface BoardProps {
  fen: string;
  orientation?: 'w' | 'b';
  onMove?: (m: Move) => void;
  onSquareClick?: (sq: number) => void;
  interactive?: boolean;
  allowedFrom?: number[];
  showLegal?: boolean;
  arrows?: Arrow[];
  highlights?: string[];
  lastMove?: { from: number; to: number } | null;
  checkSquare?: number | null;
  okSquare?: string | null;
  badSquare?: string | null;
  coords?: boolean;
  onPlace?: (sq: number) => void;
  size?: number;
  frame?: boolean;
  dim?: boolean;
}

const FILES = 'abcdefgh';
const LETTERS = ['K', 'Q', 'R', 'B', 'N', 'P'];

function pieceLetter(p: number): string {
  const t = pieceType(p);
  const c = p > 0 ? LETTERS : LETTERS.map(x => x.toLowerCase());
  return c[6 - t];
}

export function Board(props: BoardProps) {
  const {
    fen, orientation = 'w', onMove, onSquareClick, interactive = true, allowedFrom,
    showLegal = false, arrows = [], highlights = [], lastMove = null, checkSquare = null,
    okSquare = null, badSquare = null, coords = true, onPlace, size, frame = true, dim = false,
  } = props;

  const pos = React.useMemo(() => {
    try { return Position.fromFen(fen); } catch { return Position.start(); }
  }, [fen]);

  const [sel, setSel] = React.useState<number | null>(null);
  const [drag, setDrag] = React.useState<{ from: number; x: number; y: number; moved: boolean } | null>(null);
  const [promo, setPromo] = React.useState<{ from: number; to: number } | null>(null);
  const boardRef = React.useRef<HTMLDivElement>(null);
  const [rect, setRect] = React.useState<DOMRect | null>(null);

  React.useEffect(() => {
    const el = boardRef.current;
    if (!el) return;
    const measure = () => setRect(el.getBoundingClientRect());
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener('resize', measure);
    return () => { ro.disconnect(); window.removeEventListener('resize', measure); };
  }, []);

  React.useEffect(() => { setSel(null); setPromo(null); }, [fen]);

  const order = React.useMemo(() => {
    const arr: number[] = [];
    if (orientation === 'w') { for (let r = 7; r >= 0; r--) for (let f = 0; f < 8; f++) arr.push(r * 8 + f); }
    else { for (let r = 0; r < 8; r++) for (let f = 7; f >= 0; f--) arr.push(r * 8 + f); }
    return arr;
  }, [orientation]);

  const legal = React.useMemo(() => {
    try { return pos.legalMoves(); } catch { return []; }
  }, [pos]);

  const targets = React.useMemo(() => (sel === null ? [] : legal.filter(m => m.from === sel)), [legal, sel]);

  const canPick = React.useCallback((sq: number) => {
    const p = pos.board[sq];
    if (!p || colorOf(p) !== pos.turn) return false;
    if (allowedFrom && !allowedFrom.includes(sq)) return false;
    return true;
  }, [pos, allowedFrom]);

  const squareFromPoint = (clientX: number, clientY: number): number | null => {
    if (!rect) return null;
    const relX = clientX - rect.left, relY = clientY - rect.top;
    if (relX < 0 || relY < 0 || relX > rect.width || relY > rect.height) return null;
    const col = Math.floor((relX / rect.width) * 8);
    const row = Math.floor((relY / rect.height) * 8);
    if (col < 0 || col > 7 || row < 0 || row > 7) return null;
    if (orientation === 'w') return (7 - row) * 8 + col;
    return row * 8 + (7 - col);
  };

  const commit = (m: Move) => {
    const isCap = pos.board[m.to] !== 0 || m.ep;
    if (isCap) sfx.capture(); else sfx.move();
    setSel(null);
    setPromo(null);
    onMove?.(m);
  };

  const tryMove = (from: number, to: number): boolean => {
    const cands = legal.filter(m => m.from === from && m.to === to);
    if (!cands.length) return false;
    if (cands.length > 1) { setPromo({ from, to }); return true; }
    commit(cands[0]);
    return true;
  };

  const onPointerDown = (e: React.PointerEvent, sq: number) => {
    onSquareClick?.(sq);
    if (onPlace) { onPlace(sq); return; }
    if (!interactive || promo) return;
    if (sel !== null && sel !== sq && tryMove(sel, sq)) { e.preventDefault(); return; }
    if (canPick(sq)) {
      setSel(sq);
      setDrag({ from: sq, x: e.clientX, y: e.clientY, moved: false });
      try { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); } catch { /* ignore */ }
      e.preventDefault();
    } else {
      setSel(null);
    }
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!drag) return;
    if (!drag.moved && (Math.abs(e.clientX - drag.x) > 4 || Math.abs(e.clientY - drag.y) > 4)) {
      setDrag({ ...drag, x: e.clientX, y: e.clientY, moved: true });
    } else if (drag.moved) {
      setDrag({ ...drag, x: e.clientX, y: e.clientY, moved: true });
    }
  };

  const onPointerUp = (e: React.PointerEvent) => {
    if (!drag) return;
    const d = drag;
    setDrag(null);
    if (!d.moved) return;
    const to = squareFromPoint(e.clientX, e.clientY);
    if (to !== null && to !== d.from) {
      if (!tryMove(d.from, to) && canPick(to)) setSel(to);
    }
  };

  const hlSet = React.useMemo(() => new Set(highlights), [highlights]);
  const checkSq = checkSquare ?? (pos.inCheck() ? pos.findKing(pos.turn) : null);
  const promoChoices: P[] = ['q', 'r', 'b', 'n'];

  return (
    <div className="board-wrap" style={size ? { maxWidth: size } : undefined}>
      <div className={frame ? 'board-frame' : ''}>
        <div
          ref={boardRef}
          className="board"
          style={{ opacity: dim ? 0.55 : 1 }}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
        >
          {order.map(sq => {
            const light = (fileOf(sq) + rankOf(sq)) % 2 === 1;
            const p = pos.board[sq];
            const name = squareName(sq);
            const isTarget = targets.some(m => m.to === sq);
            const isSel = sel === sq;
            const isLast = !!lastMove && (lastMove.from === sq || lastMove.to === sq);
            const isHl = hlSet.has(name);
            const isOk = okSquare === name;
            const isBad = badSquare === name;
            const isCheck = checkSq === sq;
            const showFile = coords && (orientation === 'w' ? rankOf(sq) === 0 : rankOf(sq) === 7);
            const showRank = coords && (orientation === 'w' ? fileOf(sq) === 0 : fileOf(sq) === 7);
            const dragging = drag?.from === sq && drag.moved;
            const pp = p ? pieceFromChar(pieceLetter(p)) : null;
            return (
              <div
                key={sq}
                className={['sq', light ? 'light' : 'dark', isSel ? 'sel' : '', isLast ? 'lastmove' : '',
                  isHl ? 'hint' : '', isCheck ? 'check' : '', isOk ? 'target-ok' : '', isBad ? 'target-bad' : '',
                  p && canPick(sq) ? 'movable' : ''].join(' ')}
                onPointerDown={e => onPointerDown(e, sq)}
                data-sq={name}
              >
                {showFile && <span className="coord file">{FILES[fileOf(sq)]}</span>}
                {showRank && <span className="coord rank">{rankOf(sq) + 1}</span>}
                {showLegal && isTarget && !p && <span className="dot" />}
                {showLegal && isTarget && p && <span className="ring" />}
                {pp && !dragging && <div className="piece"><Piece type={pp.type} color={pp.color} size="100%" /></div>}
              </div>
            );
          })}
          <ArrowLayer arrows={arrows} orientation={orientation} />
          {promo && (
            <div className="promo-back">
              <div className="promo-box">
                {promoChoices.map(t => (
                  <button key={t} title={t} onClick={() => {
                    const m = legal.find(x => x.from === promo.from && x.to === promo.to && x.promo === t);
                    if (m) commit(m); else setPromo(null);
                  }}>
                    <Piece type={t} color={pos.turn === 1 ? 'w' : 'b'} size="100%" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
      {drag && drag.moved && (() => {
        const pp = pieceFromChar(pieceLetter(pos.board[drag.from]));
        const sqSize = rect ? rect.width / 8 : 60;
        return (
          <div style={{ position: 'fixed', left: drag.x - sqSize / 2, top: drag.y - sqSize / 2, width: sqSize, height: sqSize, pointerEvents: 'none', zIndex: 999 }}>
            {pp ? <Piece type={pp.type} color={pp.color} size="100%" /> : null}
          </div>
        );
      })()}
    </div>
  );
}

function ArrowLayer({ arrows, orientation }: { arrows: Arrow[]; orientation: 'w' | 'b' }) {
  if (!arrows.length) return null;
  const pt = (name: string) => {
    const s = nameToSquare(name);
    const f = fileOf(s), r = rankOf(s);
    return { x: orientation === 'w' ? f + 0.5 : 7.5 - f, y: orientation === 'w' ? 7.5 - r : r + 0.5 };
  };
  return (
    <svg className="arrow-layer" viewBox="0 0 8 8" preserveAspectRatio="none">
      <defs>
        <marker id="arrowHead" markerWidth="2.6" markerHeight="2.6" refX="2" refY="1.3" orient="auto">
          <path d="M0,0 L2.6,1.3 L0,2.6 Z" fill="currentColor" />
        </marker>
      </defs>
      {arrows.map((a, i) => {
        const p1 = pt(a.from), p2 = pt(a.to);
        const dx = p2.x - p1.x, dy = p2.y - p1.y;
        const len = Math.hypot(dx, dy) || 1;
        const x1 = p1.x + (dx / len) * 0.20, y1 = p1.y + (dy / len) * 0.20;
        const x2 = p2.x - (dx / len) * 0.32, y2 = p2.y - (dy / len) * 0.32;
        return (
          <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={a.color || '#1FB6A6'} strokeWidth={0.12}
            strokeLinecap="round" markerEnd="url(#arrowHead)" color={a.color || '#1FB6A6'} opacity={0.92} />
        );
      })}
    </svg>
  );
}

export function MiniBoard({ fen, size = 120, orientation = 'w' }: { fen: string; size?: number; orientation?: 'w' | 'b' }) {
  let pos: Position;
  try { pos = Position.fromFen(fen); } catch { pos = Position.start(); }
  const order: number[] = [];
  if (orientation === 'w') { for (let r = 7; r >= 0; r--) for (let f = 0; f < 8; f++) order.push(r * 8 + f); }
  else { for (let r = 0; r < 8; r++) for (let f = 7; f >= 0; f--) order.push(r * 8 + f); }
  return (
    <div style={{ width: size, height: size, display: 'grid', gridTemplateColumns: 'repeat(8,1fr)', direction: 'ltr', borderRadius: 6, overflow: 'hidden', border: '1px solid rgba(201,162,39,.4)', flex: 'none' }}>
      {order.map(sq => {
        const light = (fileOf(sq) + rankOf(sq)) % 2 === 1;
        const p = pos.board[sq];
        const pp = p ? pieceFromChar(pieceLetter(p)) : null;
        return (
          <div key={sq} style={{ background: light ? 'var(--board-light)' : 'var(--board-dark)', display: 'grid', placeItems: 'center' }}>
            {pp && <Piece type={pp.type} color={pp.color} size="96%" />}
          </div>
        );
      })}
    </div>
  );
}
