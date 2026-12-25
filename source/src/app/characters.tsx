import * as React from 'react';

export type CharId = 'owl' | 'pawn' | 'knight';

export function Character({ id, size = 52 }: { id: CharId; size?: number }) {
  const common = { width: size, height: size, viewBox: '0 0 100 100', style: { display: 'block' } as React.CSSProperties };
  if (id === 'owl') {
    return (
      <svg {...common} aria-hidden="true">
        <defs>
          <linearGradient id="owlBody" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#24507F" /><stop offset="100%" stopColor="#0B1B33" />
          </linearGradient>
        </defs>
        <path d="M22 26 L34 32 L30 18 Z" fill="#1B3A63" />
        <path d="M78 26 L66 32 L70 18 Z" fill="#1B3A63" />
        <ellipse cx="50" cy="54" rx="30" ry="32" fill="url(#owlBody)" stroke="#C9A227" strokeWidth="2.5" />
        <circle cx="38" cy="46" r="12" fill="#F6F1E6" />
        <circle cx="62" cy="46" r="12" fill="#F6F1E6" />
        <circle cx="39" cy="47" r="5.4" fill="#071527" />
        <circle cx="61" cy="47" r="5.4" fill="#071527" />
        <circle cx="40.6" cy="45" r="1.7" fill="#F6F1E6" />
        <circle cx="62.6" cy="45" r="1.7" fill="#F6F1E6" />
        <path d="M50 52 L45 60 L55 60 Z" fill="#E0C15E" />
        <path d="M28 84 C30 74 40 70 50 70 C60 70 70 74 72 84 Z" fill="#C9A227" opacity="0.85" />
      </svg>
    );
  }
  if (id === 'pawn') {
    return (
      <svg {...common} aria-hidden="true">
        <defs>
          <linearGradient id="pawnBody" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFDF6" /><stop offset="100%" stopColor="#DFCEA6" />
          </linearGradient>
        </defs>
        <circle cx="50" cy="28" r="15" fill="url(#pawnBody)" stroke="#8A6B1F" strokeWidth="2.4" />
        <path d="M36 44 C36 56 42 62 42 70 L58 70 C58 62 64 56 64 44 Z" fill="url(#pawnBody)" stroke="#8A6B1F" strokeWidth="2.4" />
        <path d="M30 70 L70 70 C72 70 73.5 71.8 73.5 74 L73.5 78 C73.5 80.5 71.5 82 69 82 L31 82 C28.5 82 26.5 80.5 26.5 78 L26.5 74 C26.5 71.8 28 70 30 70 Z"
          fill="url(#pawnBody)" stroke="#8A6B1F" strokeWidth="2.4" />
        <circle cx="44" cy="26" r="2.6" fill="#0B1B33" />
        <circle cx="56" cy="26" r="2.6" fill="#0B1B33" />
        <path d="M44 33 Q50 38 56 33" stroke="#0B1B33" strokeWidth="2" fill="none" strokeLinecap="round" />
        <path d="M38 46 C30 50 28 58 34 62" stroke="#1FB6A6" strokeWidth="5" fill="none" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg {...common} aria-hidden="true">
      <defs>
        <linearGradient id="knBody" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1B3A63" /><stop offset="100%" stopColor="#071527" />
        </linearGradient>
      </defs>
      <path d="M24 62 C20 62 18 58 20 54 C24 46 32 40 40 34 C44 30 46 24 46 18 L54 26 L62 30 C70 36 74 46 74 58 L74 84 L60 84 L60 66 C60 58 56 52 50 48 L44 58 C42 62 38 64 34 64 Z"
        fill="url(#knBody)" stroke="#1FB6A6" strokeWidth="2.6" strokeLinejoin="round" />
      <circle cx="56" cy="40" r="3" fill="#96E8DE" />
      <path d="M46 18 C50 26 50 34 47 40" stroke="#1FB6A6" strokeWidth="4" fill="none" strokeLinecap="round" opacity="0.85" />
    </svg>
  );
}

export function Avatar({ id, size = 52 }: { id: CharId; size?: number }) {
  return <div className="avatar" style={{ width: size, height: size }}><Character id={id} size={size - 8} /></div>;
}

export function Speech({ who, children }: { who: CharId; children: React.ReactNode }) {
  return (
    <div className="speech">
      <Avatar id={who} />
      <div className="bubble">{children}</div>
    </div>
  );
}

export function Emblem({ kind, size = 62 }: { kind: string; size?: number }) {
  const s = { width: '100%', height: size, display: 'block' } as React.CSSProperties;
  const gold = '#C9A227', turq = '#1FB6A6';
  switch (kind) {
    case 'rook':
      return (<svg viewBox="0 0 120 60" style={s}><path d="M42 46V22h6v5h6v-5h6v5h6v-5h6v24H42z" fill="none" stroke={gold} strokeWidth="2.4" strokeLinejoin="round" /><path d="M38 50h44" stroke={turq} strokeWidth="3" strokeLinecap="round" /></svg>);
    case 'knight':
      return (<svg viewBox="0 0 120 60" style={s}><path d="M46 48c0-6 2-10 7-13-3-4-4-9-3-14 1-6 5-11 11-14l-2-5 7 5c8 2 13 9 14 18v23z" fill="none" stroke={gold} strokeWidth="2.4" strokeLinejoin="round" /><circle cx="66" cy="24" r="1.8" fill={turq} /></svg>);
    case 'bishop':
      return (<svg viewBox="0 0 120 60" style={s}><circle cx="60" cy="12" r="3.4" fill="none" stroke={gold} strokeWidth="2.2" /><path d="M60 17c6 6 11 13 11 20 0 6-5 10-11 11-6-1-11-5-11-11 0-7 5-14 11-20z" fill="none" stroke={gold} strokeWidth="2.4" /><path d="M45 50h30" stroke={turq} strokeWidth="3" strokeLinecap="round" /></svg>);
    case 'queen':
      return (<svg viewBox="0 0 120 60" style={s}><path d="M36 46l-6-20 14 8 10-14 10 14 14-8-6 20z" fill="none" stroke={gold} strokeWidth="2.4" strokeLinejoin="round" /><circle cx="30" cy="24" r="2.6" fill={turq} /><circle cx="60" cy="18" r="2.6" fill={turq} /><circle cx="90" cy="24" r="2.6" fill={turq} /><path d="M36 50h48" stroke={turq} strokeWidth="3" strokeLinecap="round" /></svg>);
    case 'king':
      return (<svg viewBox="0 0 120 60" style={s}><path d="M58 6h4v4h4v4h-4v4h-4v-4h-4v-4h4z" fill="none" stroke={gold} strokeWidth="2.2" /><path d="M40 46c-2-10 3-16 10-18h20c7 2 12 8 10 18z" fill="none" stroke={gold} strokeWidth="2.4" /><path d="M36 50h48" stroke={turq} strokeWidth="3" strokeLinecap="round" /></svg>);
    case 'castle':
      return (<svg viewBox="0 0 120 60" style={s}><path d="M34 50V28h6v-6h6v6h6v-6h6v6h6v-6h6v6h6v22z" fill="none" stroke={gold} strokeWidth="2.4" strokeLinejoin="round" /><path d="M54 50V38a6 6 0 0 1 12 0v12" fill="none" stroke={turq} strokeWidth="2.4" /><path d="M28 52h64" stroke={turq} strokeWidth="2.6" strokeLinecap="round" /></svg>);
    case 'shield':
      return (<svg viewBox="0 0 120 60" style={s}><path d="M60 8l20 7v16c0 12-9 18-20 21-11-3-20-9-20-21V15z" fill="none" stroke={gold} strokeWidth="2.4" strokeLinejoin="round" /><path d="M50 30l7 7 13-14" fill="none" stroke={turq} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" /></svg>);
    case 'crown':
      return (<svg viewBox="0 0 120 60" style={s}><path d="M38 44l-4-18 12 7 14-13 14 13 12-7-4 18z" fill="none" stroke={gold} strokeWidth="2.4" strokeLinejoin="round" /><path d="M38 49h44" stroke={turq} strokeWidth="3" strokeLinecap="round" /></svg>);
    case 'flag':
      return (<svg viewBox="0 0 120 60" style={s}><path d="M44 50V12" stroke={gold} strokeWidth="2.6" strokeLinecap="round" /><path d="M44 14h30l-6 8 6 8H44z" fill="none" stroke={turq} strokeWidth="2.4" strokeLinejoin="round" /><path d="M38 50h24" stroke={gold} strokeWidth="2.6" strokeLinecap="round" /></svg>);
    case 'tower':
      return (<svg viewBox="0 0 120 60" style={s}><path d="M48 50V20l12-8 12 8v30z" fill="none" stroke={gold} strokeWidth="2.4" strokeLinejoin="round" /><path d="M60 12V4" stroke={turq} strokeWidth="2.4" /><path d="M42 52h36" stroke={turq} strokeWidth="3" strokeLinecap="round" /></svg>);
    default:
      return (<svg viewBox="0 0 120 60" style={s}><path d="M50 46V26h8v-6h4v6h8v20z" fill="none" stroke={gold} strokeWidth="2.4" strokeLinejoin="round" /><path d="M42 50h36" stroke={turq} strokeWidth="3" strokeLinecap="round" /><circle cx="60" cy="14" r="3" fill={turq} /></svg>);
  }
}
