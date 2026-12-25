import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-gpu','--disable-dev-shm-usage'] });
const p = await b.newPage();
const errs=[]; p.on('pageerror',e=>errs.push(e.message.slice(0,160)));
p.on('console', m=>{ if(m.type()==='error') errs.push('C:'+m.text().slice(0,160)); });
await p.setViewport({ width: 1366, height: 768 });
await p.goto('file:///workspace/sampro-chess/dist/index.html', { waitUntil: 'load' });
await new Promise(r=>setTimeout(r,900));
const log=(...a)=>console.log(...a);
const FEN = '4k3/8/8/8/8/8/8/4K2R w - - 0 1';
const rail = await p.$$('.rail button');

// ---------- FIX 1 : lab -> play from here ----------
await rail[5].click(); await new Promise(r=>setTimeout(r,600));
await p.$eval('textarea', (el, fen) => {
  const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
  setter.call(el, fen);
  el.dispatchEvent(new Event('input', { bubbles: true }));
}, FEN);
await new Promise(r=>setTimeout(r,300));
// click "load FEN"
let btns = await p.$$('.card .btn');
for (const btn of btns) { const t = await p.evaluate(e=>e.textContent, btn); if (t.includes('حمّل FEN')) { await btn.click(); break; } }
await new Promise(r=>setTimeout(r,500));
const labFen = await p.$eval('textarea', el => el.value);
log('lab fen now:', labFen);
btns = await p.$$('.card .btn');
for (const btn of btns) { const t = await p.evaluate(e=>e.textContent, btn); if (t.includes('العب من هنا')) { await btn.click(); break; } }
await new Promise(r=>setTimeout(r,900));
const board = await p.evaluate(() => {
  const q = (sq) => document.querySelector(`[data-sq="${sq}"] .piece`) ? 1 : 0;
  let pieces = 0;
  document.querySelectorAll('.sq .piece').forEach(() => pieces++);
  return { pieces, h1: q('h1'), a1: q('a1'), e1: q('e1'), e8: q('e8'), moves: document.querySelectorAll('.movelist tr').length };
});
log('play screen board:', JSON.stringify(board));
log('FIX1', board.pieces === 3 && board.h1 === 1 && board.a1 === 0 ? 'OK (position construite chargée)' : 'FAIL');
await p.screenshot({ path: '/downloads/fix1-play-from-here.png' });

// ---------- FIX 2 : custom puzzle in practice ----------
await rail[5].click(); await new Promise(r=>setTimeout(r,600));
await p.$eval('textarea', (el, fen) => {
  const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
  setter.call(el, fen);
  el.dispatchEvent(new Event('input', { bubbles: true }));
}, FEN);
await new Promise(r=>setTimeout(r,300));
btns = await p.$$('.card .btn');
for (const btn of btns) { const t = await p.evaluate(e=>e.textContent, btn); if (t.includes('حمّل FEN')) { await btn.click(); break; } }
await new Promise(r=>setTimeout(r,400));
const inputs = await p.$$('input[type=text]');
await inputs[0].type('Test roi et tour');
await inputs[1].type('Rh8#');
btns = await p.$$('.card .btn');
for (const btn of btns) { const t = await p.evaluate(e=>e.textContent, btn); if (t.trim() === 'حفظ' || t.includes('حفظ')) { await btn.click(); break; } }
await new Promise(r=>setTimeout(r,600));
const saved = await p.evaluate(()=>{ const d=JSON.parse(localStorage.getItem('sampro-chess-academy-v1')); return d.profiles[0].customPuzzles; });
log('custom puzzles saved:', JSON.stringify(saved));

await rail[2].click(); await new Promise(r=>setTimeout(r,700));
const cards = await p.$$eval('.puzzle-card h4', els => els.map(e=>e.textContent));
log('practice list count:', cards.length, '| first:', cards[0]);
const hasCustom = cards[0] && cards[0].includes('لغز الأستاذ');
log('FIX2a', hasCustom ? 'OK (carte visible)' : 'FAIL');
const allCards = await p.$$('.puzzle-card');
await allCards[0].click(); await new Promise(r=>setTimeout(r,600));
// play Rh8#
await p.click('[data-sq="h1"]'); await new Promise(r=>setTimeout(r,200)); await p.click('[data-sq="h8"]');
await new Promise(r=>setTimeout(r,700));
const fb = await p.$eval('.feedback', e=>e.className).catch(()=>'none');
log('FIX2b', fb.includes('ok') ? 'OK (résolu)' : 'FAIL', fb);
await p.screenshot({ path: '/downloads/fix2-custom-puzzle.png' });
log('errors:', errs.length?errs.slice(0,4):'none');
await b.close();
