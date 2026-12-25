import puppeteer from 'puppeteer-core';
const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: 'new',
  args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage'],
});
const page = await browser.newPage();
page.on('console', m => console.log('[console]', m.text()));
page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.goto('file:///tmp/sftest/index.html');
const best = await page.evaluate(() => new Promise(resolve => {
  const url = URL.createObjectURL(new Blob([window.__STOCKFISH_SRC__], {type:'text/javascript'}));
  const w = new Worker(url);
  const lines = [];
  const t = setTimeout(() => resolve({ok:false, lines}), 40000);
  w.onmessage = e => {
    const d = String(e.data);
    lines.push(d.slice(0,100));
    if (d.startsWith('bestmove')) { clearTimeout(t); resolve({ok:true, lines, bestmove: d}); }
  };
  w.postMessage('uci');
  w.postMessage('position startpos moves e2e4 e7e5');
  w.postMessage('go depth 12');
}));
console.log(JSON.stringify(best, null, 1).slice(0, 2000));
await browser.close();
