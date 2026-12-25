import * as React from 'react';
import { createRoot } from 'react-dom/client';
import { Piece } from '../src/app/pieces';
const types = ['k', 'q', 'r', 'b', 'n', 'p'] as const;
function Sheet() {
  return (
    <div>
      {types.map(t => (
        <div className="row" key={t}>
          <div className="label">{t.toUpperCase()}</div>
          {(['w', 'b'] as const).map(c => (
            <div className={`cell ${c === 'w' ? 'light' : 'dark'}`} key={c}>
              <Piece type={t as any} color={c} size={84} />
            </div>
          ))}
          <div className="cell dark"><Piece type={t as any} color="w" size={84} /></div>
          <div className="cell light"><Piece type={t as any} color="b" size={84} /></div>
        </div>
      ))}
    </div>
  );
}
createRoot(document.getElementById('app')!).render(<Sheet />);
