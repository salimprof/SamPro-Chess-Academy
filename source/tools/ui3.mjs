import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-gpu','--disable-dev-shm-usage'] });
const p = await b.newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message.slice(0,200)));
await p.setViewport({ width: 1366, height: 768 });
await p.goto('file:///workspace/sampro-chess/dist/index.html', { waitUntil: 'load' });
await new Promise(r=>setTimeout(r,1000));
await p.screenshot({ path: '/downloads/v3-home.png' });
// play screen
const btns = await p.$$('.rail button'); await btns[3].click();
await new Promise(r=>setTimeout(r,1200));
await p.screenshot({ path: '/downloads/v3-play.png' });
// lesson with board: go to learn, open lesson 2 (has board in model phase)
await btns[1].click(); await new Promise(r=>setTimeout(r,500));
const cards = await p.$$('.puzzle-card'); await cards[0].click();
await new Promise(r=>setTimeout(r,500));
// answer recall then continue to model
const opts = await p.$$('.quiz-opt'); await opts[1].click();
await new Promise(r=>setTimeout(r,300));
await p.click('.btn.primary'); await new Promise(r=>setTimeout(r,400));
await p.click('.btn.primary'); await new Promise(r=>setTimeout(r,800));
await p.screenshot({ path: '/downloads/v3-model.png' });
console.log('errors:', errs.length?errs:'none');
await b.close();
