import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-gpu','--disable-dev-shm-usage'] });
const p = await b.newPage();
const errs = [];
p.on('pageerror', e => errs.push('PE:' + e.message.slice(0,160)));
p.on('console', m => { if (m.type()==='error') errs.push('CE:'+m.text().slice(0,160)); });
await p.setViewport({ width: 1366, height: 768 });
await p.goto('file:///workspace/sampro-chess/dist/index.html', { waitUntil: 'load' });
await new Promise(r=>setTimeout(r,900));
const log = (...a) => console.log(...a);

// --- language switch
for (const L of ['FR','EN','AR']) {
  const btn = await p.$(`.lang-switch button:nth-child(${['AR','FR','EN'].indexOf(L)+1})`);
  await btn.click(); await new Promise(r=>setTimeout(r,250));
  const dir = await p.evaluate(() => document.documentElement.dir);
  log('lang', L, 'dir', dir);
}

// --- full lesson run (L1-1: square tasks)
await p.click('.kingdom');
await new Promise(r=>setTimeout(r,400));
await p.click('.puzzle-card');
await new Promise(r=>setTimeout(r,500));
// recall: correct = index 1
let opts = await p.$$('.quiz-opt'); await opts[1].click(); await new Promise(r=>setTimeout(r,200));
await p.click('.btn.primary'); await new Promise(r=>setTimeout(r,250));  // -> objective
await p.click('.btn.primary'); await new Promise(r=>setTimeout(r,250));  // -> model
for (let i=0;i<3;i++){ await p.click('.btn.primary'); await new Promise(r=>setTimeout(r,250)); } // model steps
// guided: click a1
await p.click('[data-sq="a1"]'); await new Promise(r=>setTimeout(r,300));
const fb1 = await p.$eval('.feedback', e => e.className).catch(()=>'none');
log('guided feedback:', fb1);
await p.click('.btn.primary'); await new Promise(r=>setTimeout(r,300)); // -> independent
await p.click('[data-sq="h8"]'); await new Promise(r=>setTimeout(r,300));
await p.click('.btn.primary'); await new Promise(r=>setTimeout(r,300)); // -> mastery quiz
opts = await p.$$('.quiz-opt'); await opts[0].click(); await new Promise(r=>setTimeout(r,250));
await p.click('.btn.primary'); await new Promise(r=>setTimeout(r,300)); // -> support
const scoreTxt = await p.$eval('.panel', e => e.textContent).catch(()=>'');
log('support panel:', scoreTxt.slice(0,80).replace(/\s+/g,' '));
await p.click('.btn.primary'); await new Promise(r=>setTimeout(r,400)); // -> end
const endTxt = await p.$eval('.panel h2', e => e.textContent).catch(()=>'');
log('end title:', endTxt);
await p.screenshot({ path: '/downloads/e2e-end.png' });

// --- persistence
const saved = await p.evaluate(() => localStorage.getItem('sampro-chess-academy-v1'));
log('localStorage bytes:', saved ? saved.length : 0, 'has L1-1:', saved ? saved.includes('L1-1') : false);
await p.reload({ waitUntil: 'load' }); await new Promise(r=>setTimeout(r,800));
const pill = await p.$$eval('.pill', els => els.map(e=>e.textContent).join(' / '));
log('after reload pills:', pill.slice(0,80));

// --- play vs engine
const rail = await p.$$('.rail button'); await rail[3].click();
await new Promise(r=>setTimeout(r,1200));
await p.click('[data-sq="e2"]'); await new Promise(r=>setTimeout(r,200));
await p.click('[data-sq="e4"]'); await new Promise(r=>setTimeout(r,6000));
const moves = await p.$$eval('.movelist td', tds => tds.map(t=>t.textContent).filter(Boolean));
log('moves after engine reply:', moves.join(' '));
await p.screenshot({ path: '/downloads/e2e-play.png' });

log('errors:', errs.length ? errs.slice(0,6) : 'none');
await b.close();
