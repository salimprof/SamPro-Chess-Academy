import * as React from 'react';

const P = (d: string) => <path d={d} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />;

export function Icon({ name }: { name: string }) {
  switch (name) {
    case 'home': return <svg viewBox="0 0 24 24">{P('M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z')}</svg>;
    case 'learn': return <svg viewBox="0 0 24 24">{P('M4 5h7a3 3 0 0 1 3 3v11a2 2 0 0 0-2-2H4z')}{P('M20 5h-3a3 3 0 0 0-3 3v11a2 2 0 0 1 2-2h4z')}</svg>;
    case 'practice': return <svg viewBox="0 0 24 24">{P('M12 3l2.5 5.5L20 11l-5.5 2.5L12 19l-2.5-5.5L4 11l5.5-2.5z')}</svg>;
    case 'play': return <svg viewBox="0 0 24 24">{P('M8 4h8l4 8-4 8H8L4 12z')}{P('M9 9h6M9 15h6')}</svg>;
    case 'analyze': return <svg viewBox="0 0 24 24">{P('M4 19V9M10 19V5M16 19v-7M22 19H2')}</svg>;
    case 'lab': return <svg viewBox="0 0 24 24">{P('M9 3h6v5l4 9a2 2 0 0 1-2 3H7a2 2 0 0 1-2-3l4-9z')}{P('M6.5 14h11')}</svg>;
    case 'daily': return <svg viewBox="0 0 24 24">{P('M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4')}<circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="1.7" /></svg>;
    case 'progress': return <svg viewBox="0 0 24 24">{P('M4 20V10M10 20V4M16 20v-6M22 20H2')}{P('M2 8l5-3 5 2 5-4')}</svg>;
    case 'teacher': return <svg viewBox="0 0 24 24">{P('M3 7l9-4 9 4-9 4z')}{P('M7 10v5c0 1.7 2.2 3 5 3s5-1.3 5-3v-5')}</svg>;
    case 'settings': return <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3.2" fill="none" stroke="currentColor" strokeWidth="1.7" />{P('M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1')}</svg>;
    case 'sound': return <svg viewBox="0 0 24 24">{P('M4 9h3l4-3v12l-4-3H4z')}{P('M15 9a4 4 0 0 1 0 6')}</svg>;
    case 'mute': return <svg viewBox="0 0 24 24">{P('M4 9h3l4-3v12l-4-3H4z')}{P('M15 9l5 6M20 9l-5 6')}</svg>;
    default: return <svg viewBox="0 0 24 24">{P('M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16z')}</svg>;
  }
}

export function BrandMark({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" className="brand-mark">
      <defs>
        <linearGradient id="bm" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F0DC9A" /><stop offset="55%" stopColor="#C9A227" /><stop offset="100%" stopColor="#8A6B1F" />
        </linearGradient>
      </defs>
      <circle cx="24" cy="24" r="22" fill="#071527" stroke="url(#bm)" strokeWidth="1.6" />
      <path d="M14 31l-2-12 7 5 5-8 5 8 7-5-2 12z" fill="none" stroke="url(#bm)" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M14 34h20" stroke="#1FB6A6" strokeWidth="2" strokeLinecap="round" />
      <circle cx="12" cy="17" r="1.5" fill="#1FB6A6" /><circle cx="36" cy="17" r="1.5" fill="#1FB6A6" /><circle cx="24" cy="13" r="1.5" fill="#1FB6A6" />
    </svg>
  );
}
