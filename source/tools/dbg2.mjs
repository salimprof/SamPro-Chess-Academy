import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-gpu','--disable-dev-shm-usage'] });
const p = await b.newPage();
p.on('pageerror', e => console.log('PE:', e.message.slice(0,300)));
p.on('console', m => { if (m.type()==='error') console.log('CE:', m.text().slice(0,200)); });
await p.setViewport({ width: 1366, height: 768 });
await p.goto('file:///workspace/sampro-chess/dist/index.html', { waitUntil: 'load' });
await new Promise(r=>setTimeout(r,800));
const r = await p.evaluate(async () => {
  const e = window.__sampro.engine();
  const ready = await e.ready;
  const res = await e.analyse('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', { depth: 4 });
  return { ready, failed: e.failed, best: res.best, lines: res.lines.length };
});
console.log('engine probe:', JSON.stringify(r));
await b.close();
