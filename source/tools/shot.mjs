import puppeteer from 'puppeteer-core';
const [url, out, w, h, waitMs] = process.argv.slice(2);
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new',
  args: ['--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--font-render-hinting=none'] });
const page = await browser.newPage();
await page.setViewport({ width: parseInt(w||'900'), height: parseInt(h||'700'), deviceScaleFactor: 1 });
page.on('console', m => console.log('[c]', m.text()));
page.on('pageerror', e => console.log('[ERR]', e.message));
await page.goto(url, { waitUntil: 'load' });
await new Promise(r => setTimeout(r, parseInt(waitMs||'600')));
await page.screenshot({ path: out });
console.log('shot ->', out);
await browser.close();
