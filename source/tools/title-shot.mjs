import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-gpu','--disable-dev-shm-usage'] });
const p = await b.newPage();
await p.setViewport({ width: 1366, height: 768 });
await p.goto('file:///workspace/sampro-chess/dist/index.html', { waitUntil: 'load' });
await new Promise(r=>setTimeout(r,900));
const FEN = '4k3/8/8/8/8/8/8/4K2R w - - 0 1';
const rail = await p.$$('.rail button');
await rail[5].click(); await new Promise(r=>setTimeout(r,600));
await p.$eval('textarea', (el, fen) => {
  const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
  setter.call(el, fen); el.dispatchEvent(new Event('input', { bubbles: true }));
}, FEN);
await new Promise(r=>setTimeout(r,300));
let btns = await p.$$('.card .btn');
for (const btn of btns) { const t = await p.evaluate(e=>e.textContent, btn); if (t.includes('حمّل FEN')) { await btn.click(); break; } }
await new Promise(r=>setTimeout(r,400));
const inputs = await p.$$('input[type=text]');
await inputs[0].type('الوضعية النهائية: مات بالقلعة');
await inputs[1].type('Rh8#');
btns = await p.$$('.card .btn');
for (const btn of btns) { const t = await p.evaluate(e=>e.textContent, btn); if (t.includes('حفظ')) { await btn.click(); break; } }
await new Promise(r=>setTimeout(r,600));
await rail[2].click(); await new Promise(r=>setTimeout(r,700));
const cards = await p.$$('.puzzle-card'); await cards[0].click(); await new Promise(r=>setTimeout(r,700));
const header = await p.$eval('.lesson-head', e => e.textContent.replace(/\s+/g,' ').trim());
console.log('header:', header);
await p.screenshot({ path: '/downloads/fix3-title.png' });
await p.screenshot({ path: '/downloads/fix3-title-header.png', clip: { x: 0, y: 0, width: 1366, height: 150 } });
await b.close();
