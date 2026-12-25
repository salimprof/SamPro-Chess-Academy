import puppeteer from 'puppeteer-core';
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new',
  args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage'] });
const page = await browser.newPage();
const errors = [];
page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text().slice(0, 200)); });
page.on('pageerror', e => errors.push('pageerror: ' + e.message.slice(0, 300)));
await page.setViewport({ width: 1366, height: 768 });
await page.goto('file:///workspace/sampro-chess/dist/index.html', { waitUntil: 'load' });
await new Promise(r => setTimeout(r, 1500));
await page.screenshot({ path: '/downloads/ui-home.png' });
// engine readiness
const engineOk = await page.evaluate(() => new Promise(res => {
  const w = new Worker(URL.createObjectURL(new Blob([window.__STOCKFISH_SRC__], {type:'text/javascript'})));
  w.onmessage = e => { if (String(e.data).startsWith('uciok')) res(true); };
  w.postMessage('uci');
  setTimeout(() => res(false), 8000);
}));
console.log('engine uciok:', engineOk);
// navigate the rail
const labels = await page.$$eval('.rail button', bs => bs.map(b => b.textContent));
console.log('rail:', labels.join(' | '));
for (let i = 1; i < labels.length; i++) {
  const btns = await page.$$('.rail button');
  await btns[i].click();
  await new Promise(r => setTimeout(r, 700));
  const h1 = await page.$eval('.main', el => (el.querySelector('h1')?.textContent || '').slice(0, 40));
  console.log(`screen ${i} "${labels[i]}" -> h1: ${h1}`);
  await page.screenshot({ path: `/downloads/ui-${i}.png` });
}
console.log('errors:', errors.length ? errors.slice(0, 8) : 'none');
await browser.close();
