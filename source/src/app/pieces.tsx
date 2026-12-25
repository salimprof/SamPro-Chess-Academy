import * as React from 'react';

export type P = 'p' | 'n' | 'b' | 'r' | 'q' | 'k';

/** Hand-drawn piece geometry on a 100x100 grid. */
const BODY: Record<P, React.ReactNode> = {
  p: (
    <>
      <circle cx="50" cy="30" r="11.5" />
      <path d="M38.5 44 C38.5 52 43 57 43 64 L57 64 C57 57 61.5 52 61.5 44 Z" />
      <path d="M33 64 L67 64 C69 64 70.5 66 70.5 68 L70.5 72 C70.5 74.5 68.5 76 66 76 L34 76 C31.5 76 29.5 74.5 29.5 72 L29.5 68 C29.5 66 31 64 33 64 Z" />
    </>
  ),
  r: (
    <>
      <path d="M30 26 L30 20 L37 20 L37 26 L43 26 L43 20 L50 20 L50 26 L57 26 L57 20 L64 20 L64 26 L70 26 L70 38 L64 44 L64 62 L70 68 L70 76 L30 76 L30 68 L36 62 L36 44 L30 38 Z" />
      <path d="M33 66 L67 66 L67 70 L33 70 Z" opacity="0.55" />
    </>
  ),
  n: (
    <>
      <path d="M24 56 C20 56 18 52 20 48 C24 40 32 34 40 28 C44 24 46 18 46 12 L54 20 L62 24 C70 30 74 40 74 52 L74 76 L60 76 L60 60 C60 52 56 46 50 42 L44 52 C42 56 38 58 34 58 Z" />
      <circle cx="56" cy="34" r="2.6" fill="currentColor" stroke="none" opacity="0.9" />
      <path d="M46 12 L50 22" fill="none" strokeWidth="2.2" opacity="0.45" />
    </>
  ),
  b: (
    <>
      <circle cx="50" cy="15" r="4" />
      <path d="M50 20 C57 27 63 35 63 44 C63 52 57 57 50 58 C43 57 37 52 37 44 C37 35 43 27 50 20 Z" />
      <path d="M38 60 L62 60 L62 65 L38 65 Z" />
      <path d="M33 65 L67 65 C69 65 70.5 67 70.5 69 L70.5 72 C70.5 74.5 68.5 76 66 76 L34 76 C31.5 76 29.5 74.5 29.5 72 L29.5 69 C29.5 67 31 65 33 65 Z" />
      <path d="M50 28 L50 46 M44 37 L56 37" fill="none" strokeWidth="2.4" opacity="0.5" />
    </>
  ),
  q: (
    <>
      <circle cx="16" cy="32" r="4.6" />
      <circle cx="33" cy="23" r="4.4" />
      <circle cx="50" cy="18" r="4.8" />
      <circle cx="67" cy="23" r="4.4" />
      <circle cx="84" cy="32" r="4.6" />
      <path d="M16 32 L25 58 L75 58 L84 32 L67 44 L50 36 L33 44 Z" />
      <path d="M28 60 L72 60 L72 66 L28 66 Z" />
      <path d="M31 67 L69 67 C71 67 72.5 68.5 72.5 70.5 L72.5 72 C72.5 74.5 70.5 76 68 76 L32 76 C29.5 76 27.5 74.5 27.5 72 L27.5 70.5 C27.5 68.5 29 67 31 67 Z" />
    </>
  ),
  k: (
    <>
      <path d="M45 6 L55 6 L55 14 L63 14 L63 21 L55 21 L55 30 L45 30 L45 21 L37 21 L37 14 L45 14 Z" />
      <path d="M50 30 C58 30 63 34 65 40 C70 41 74 45 75 51 L77 58 L70 58 L70 63 L30 63 L30 58 L23 58 L25 51 C26 45 30 41 35 40 C37 34 42 30 50 30 Z" />
      <path d="M31 64 L69 64 L69 70 L31 70 Z" />
      <path d="M27 71 L73 71 C74.5 71 75.5 72.5 75.5 74 L75.5 75 C75.5 76.5 74.5 78 73 78 L27 78 C25.5 78 24.5 76.5 24.5 75 L24.5 74 C24.5 72.5 25.5 71 27 71 Z" />
    </>
  ),
};

interface PieceProps {
  type: P;
  color: 'w' | 'b';
  size?: number | string;
  /** luxury = filled with gold/turquoise rims; flat = single colour */
  variant?: 'luxury' | 'flat';
  className?: string;
}

let uid = 0;

export function Piece({ type, color, size = 64, variant = 'luxury', className }: PieceProps) {
  const id = React.useMemo(() => `pg${++uid}`, []);
  const white = color === 'w';
  const fill = variant === 'flat'
    ? (white ? '#F4EFE3' : '#0B1B33')
    : (white ? 'url(#ivoryGrad)' : 'url(#navyGrad)');
  const stroke = white ? '#8A6B1F' : '#1FB6A6';
  const grad = variant === 'flat' ? null : (
    <defs>
      <linearGradient id="ivoryGrad" x1="0" y1="0" x2="0.4" y2="1">
        <stop offset="0%" stopColor="#FFFDF6" />
        <stop offset="55%" stopColor="#F2E8CE" />
        <stop offset="100%" stopColor="#DFCEA6" />
      </linearGradient>
      <linearGradient id="navyGrad" x1="0" y1="0" x2="0.4" y2="1">
        <stop offset="0%" stopColor="#1B3A63" />
        <stop offset="55%" stopColor="#102845" />
        <stop offset="100%" stopColor="#071527" />
      </linearGradient>
    </defs>
  );
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={className}
      aria-hidden="true" style={{ display: 'block', overflow: 'visible' }}>
      {grad}
      <g fill={fill} stroke={stroke} strokeWidth={2.6} strokeLinejoin="round" strokeLinecap="round">
        {BODY[type]}
      </g>
    </svg>
  );
}

export function pieceFromChar(c: string): { type: P; color: 'w' | 'b' } | null {
  if (!c) return null;
  const t = c.toLowerCase() as P;
  if (!'pnbrqk'.includes(t)) return null;
  return { type: t, color: c === c.toUpperCase() ? 'w' : 'b' };
}
