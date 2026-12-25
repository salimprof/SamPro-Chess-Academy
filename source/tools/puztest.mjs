import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-gpu','--disable-dev-shm-usage'] });
const p = await b.newPage();
const errs=[]; p.on('pageerror',e=>errs.push(e.message.slice(0,150)));
await p.setViewport({ width: 1366, height: 768 });
await p.goto('file:///workspace/sampro-chess/dist/index.html', { waitUntil: 'load' });
await new Promise(r=>setTimeout(r,900));
const rail = await p.$$('.rail button'); await rail[2].click(); await new Promise(r=>setTimeout(r,700));
console.log('puzzle cards:', await p.$$eval('.puzzle-card', e=>e.length));
// solve the first three puzzles programmatically by reading their solution from the store? just open and click first legal capture
const cards = await p.$$('.puzzle-card');
await cards[0].click(); await new Promise(r=>setTimeout(r,500));
console.log('opened:', await p.$eval('.lesson-head h1', e=>e.textContent));
await p.screenshot({ path: '/downloads/v5-puzzle.png' });
console.log('errors:', errs.length?errs:'none');
await b.close();
