import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-gpu','--disable-dev-shm-usage'] });
const p = await b.newPage();
p.on('pageerror', e => console.log('PE:', e.message.slice(0,200)));
await p.setViewport({ width: 1366, height: 768 });
await p.goto('file:///workspace/sampro-chess/dist/index.html', { waitUntil: 'load' });
await new Promise(r=>setTimeout(r,800));
// language
await p.click('.lang-switch button:nth-child(2)'); await new Promise(r=>setTimeout(r,300));
console.log('dir after FR:', await p.evaluate(()=>document.documentElement.dir), '| title:', await p.$eval('.kingdom h3', e=>e.textContent));
await p.click('.lang-switch button:nth-child(1)'); await new Promise(r=>setTimeout(r,300));
// play
const rail = await p.$$('.rail button'); await rail[3].click();
await new Promise(r=>setTimeout(r,900));
await p.click('[data-sq="e2"]'); await new Promise(r=>setTimeout(r,300));
console.log('selected squares:', await p.$$eval('.sq.sel', e=>e.length), '| dots:', await p.$$eval('.sq .dot', e=>e.length));
await p.click('[data-sq="e4"]'); await new Promise(r=>setTimeout(r,1500));
console.log('movelist:', await p.$$eval('.movelist td', t=>t.map(x=>x.textContent).filter(Boolean).join(' ')));
await new Promise(r=>setTimeout(r,6000));
console.log('after engine:', await p.$$eval('.movelist td', t=>t.map(x=>x.textContent).filter(Boolean).join(' ')));
await b.close();
