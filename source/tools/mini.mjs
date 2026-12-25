import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-gpu','--disable-dev-shm-usage'] });
const p = await b.newPage();
const errs=[]; p.on('pageerror',e=>errs.push(e.message.slice(0,150)));
p.on('console', m=>{ if(m.type()==='error') errs.push('C:'+m.text().slice(0,150)); });
await p.setViewport({ width: 1366, height: 768 });
await p.goto('file:///workspace/sampro-chess/dist/index.html', { waitUntil: 'load' });
await new Promise(r=>setTimeout(r,900));
const rail = await p.$$('.rail button'); await rail[2].click(); await new Promise(r=>setTimeout(r,600));
// games tab
const tabs = await p.$$('.tabs button'); await tabs[1].click(); await new Promise(r=>setTimeout(r,500));
const cards = await p.$$('.puzzle-card');
console.log('game cards:', cards.length);
for (let i = 0; i < cards.length; i++) {
  const cs = await p.$$('.puzzle-card');
  await cs[i].click(); await new Promise(r=>setTimeout(r,900));
  const title = await p.$eval('.lesson-head h1', e=>e.textContent).catch(()=>'(no game screen)');
  const counter = await p.$$eval('.pill', els => els.map(e=>e.textContent).join(' | ')).catch(()=>'');
  console.log(i, title, '|', counter);
  // try an interaction
  const opts = await p.$$('.quiz-opt');
  if (opts.length) { await opts[0].click(); await new Promise(r=>setTimeout(r,300)); }
  else {
    const sq = await p.$$('.sq'); if (sq.length) { await sq[20].click(); await new Promise(r=>setTimeout(r,300)); }
  }
  const fb = await p.$eval('.feedback', e=>e.className).catch(()=>'none');
  console.log('   feedback:', fb);
  await p.screenshot({ path: `/downloads/mini-${i}.png` });
  // back
  const back = await p.$$('.lesson-head .btn');
  if (back.length) { await back[0].click(); await new Promise(r=>setTimeout(r,600)); }
  const t2 = await p.$$('.tabs button'); if (t2.length) { await t2[1].click(); await new Promise(r=>setTimeout(r,400)); }
}
console.log('errors:', errs.length?errs.slice(0,4):'none');
await b.close();
