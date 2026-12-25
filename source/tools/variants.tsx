import * as React from 'react';
import { createRoot } from 'react-dom/client';

const V: Record<string, React.ReactNode> = {
  k1: (<>
    <path d="M46 8 L54 8 L54 15 L61 15 L61 22 L54 22 L54 29 L46 29 L46 22 L39 22 L39 15 L46 15 Z" />
    <path d="M50 30 C61 30 69 37 72 46 C73.5 51 70 56 64 56 L36 56 C30 56 26.5 51 28 46 C31 37 39 30 50 30 Z" />
    <path d="M31 58 L69 58 L69 64 L31 64 Z" />
    <path d="M33 65 L67 65 C69 65 70.5 67 70.5 69 L70.5 72 C70.5 74.5 68.5 76 66 76 L34 76 C31.5 76 29.5 74.5 29.5 72 L29.5 69 C29.5 67 31 65 33 65 Z" />
  </>),
  k2: (<>
    <path d="M45 6 L55 6 L55 14 L63 14 L63 21 L55 21 L55 30 L45 30 L45 21 L37 21 L37 14 L45 14 Z" />
    <path d="M50 30 C58 30 63 34 65 40 C70 41 74 45 75 51 L77 58 L70 58 L70 63 L30 63 L30 58 L23 58 L25 51 C26 45 30 41 35 40 C37 34 42 30 50 30 Z" />
    <path d="M31 64 L69 64 L69 70 L31 70 Z" />
    <path d="M27 71 L73 71 C74.5 71 75.5 72.5 75.5 74 L75.5 75 C75.5 76.5 74.5 78 73 78 L27 78 C25.5 78 24.5 76.5 24.5 75 L24.5 74 C24.5 72.5 25.5 71 27 71 Z" />
  </>),
  q1: (<>
    <circle cx="16" cy="32" r="4.6" /><circle cx="33" cy="23" r="4.4" /><circle cx="50" cy="18" r="4.8" />
    <circle cx="67" cy="23" r="4.4" /><circle cx="84" cy="32" r="4.6" />
    <path d="M16 32 L25 58 L75 58 L84 32 L67 44 L50 36 L33 44 Z" />
    <path d="M28 60 L72 60 L72 66 L28 66 Z" />
    <path d="M31 67 L69 67 C71 67 72.5 68.5 72.5 70.5 L72.5 72 C72.5 74.5 70.5 76 68 76 L32 76 C29.5 76 27.5 74.5 27.5 72 L27.5 70.5 C27.5 68.5 29 67 31 67 Z" />
  </>),
  q2: (<>
    <circle cx="50" cy="12" r="5" />
    <circle cx="22" cy="28" r="4.6" /><circle cx="78" cy="28" r="4.6" />
    <path d="M50 17 L30 30 L22 34 L30 52 L70 52 L78 34 L70 30 Z" />
    <path d="M30 54 L70 54 L70 62 L30 62 Z" />
    <path d="M33 63 L67 63 C69 63 70.5 64.5 70.5 66.5 L70.5 71 C70.5 73.5 68.5 75 66 75 L34 75 C31.5 75 29.5 73.5 29.5 71 L29.5 66.5 C29.5 64.5 31 63 33 63 Z" />
  </>),
  n1: (<>
    <path d="M24 56 C20 56 18 52 20 48 C24 40 32 34 40 28 C44 24 46 18 46 12 L54 20 L62 24 C70 30 74 40 74 52 L74 76 L60 76 L60 60 C60 52 56 46 50 42 L44 52 C42 56 38 58 34 58 Z" />
    <circle cx="56" cy="34" r="2.6" stroke="none" fill="currentColor" opacity="0.9" />
  </>),
  n2: (<>
    <path d="M26 76 L26 66 C26 60 30 56 36 54 L44 51 C40 47 38 42 39 36 C41 26 48 18 58 15 L56 8 L63 14 C72 17 77 26 77 38 L77 76 L64 76 L64 58 C64 50 61 44 56 40 L50 52 C47 58 42 62 36 63 L36 76 Z" />
    <circle cx="63" cy="30" r="2.4" stroke="none" fill="currentColor" opacity="0.9" />
    <path d="M58 15 C54 24 52 33 55 41" fill="none" strokeWidth="2" opacity="0.45" />
  </>),
  n3: (<>
    <path d="M30 78 L30 70 C30 64 34 60 40 58 C36 53 35 47 37 41 C40 31 48 24 58 21 L55 12 L64 19 C73 23 78 32 78 43 L78 78 L66 78 L66 60 C66 51 62 45 56 41 L48 54 C45 60 40 64 34 65 L34 78 Z" />
    <circle cx="64" cy="35" r="2.4" stroke="none" fill="currentColor" opacity="0.9" />
  </>),
};

function Sheet() {
  return (
    <div style={{ display: 'flex', gap: 10, padding: 20, background: '#0B1B33' }}>
      {Object.entries(V).map(([k, node]) => (
        <div key={k} style={{ textAlign: 'center' }}>
          <div style={{ width: 110, height: 110, background: '#EDE4D2', borderRadius: 10, display: 'grid', placeItems: 'center' }}>
            <svg viewBox="0 0 100 100" width={96} height={96}>
              <g fill="#F2E8CE" stroke="#8A6B1F" strokeWidth={2.6} strokeLinejoin="round" strokeLinecap="round">{node}</g>
            </svg>
          </div>
          <div style={{ color: '#C9A227', font: '12px Georgia' }}>{k}</div>
        </div>
      ))}
    </div>
  );
}
createRoot(document.getElementById('app')!).render(<Sheet />);
