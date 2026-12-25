import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-gpu','--disable-dev-shm-usage'] });
const p = await b.newPage();
const errs=[]; p.on('pageerror',e=>errs.push(e.message.slice(0,120)));
await p.setViewport({ width: 1366, height: 768, deviceScaleFactor: 1 });
await p.evaluateOnNewDocument(() => {
  const now = new Date().toISOString();
  const db = { version: 1,
    settings: { lang: 'ar', sound: true, coords: true, showLegal: true, activeProfile: 'p1' },
    profiles: [{ id: 'p1', nickname: 'Salim', createdAt: now,
      lessons: { 'L1-1': { score: 92, attempts: 1, lastAt: now }, 'L1-2': { score: 84, attempts: 1, lastAt: now }, 'L1-3': { score: 76, attempts: 2, lastAt: now } },
      puzzles: { P01: { solved: true, attempts: 1, lastAt: now }, P02: { solved: true, attempts: 1, lastAt: now } },
      games: [], reviews: {}, stats: { puzzlesSolved: 2, gamesPlayed: 3, minutes: 42, streak: 3, lastDaily: '', lastActive: now }, customPuzzles: [] }] };
  localStorage.setItem('sampro-chess-academy-v1', JSON.stringify(db));
});
await p.goto('file:///workspace/sampro-chess/dist/index.html', { waitUntil: 'load' });
await new Promise(r=>setTimeout(r,1200));
await p.screenshot({ path: '/downloads/shot-map-ar.png' });

const k = await p.$$('.kingdom'); await k[1].click(); await new Promise(r=>setTimeout(r,500));
const cards = await p.$$('.puzzle-card'); await cards[0].click(); await new Promise(r=>setTimeout(r,600));
const opts = await p.$$('.quiz-opt'); await opts[1].click(); await new Promise(r=>setTimeout(r,250));
await p.click('.btn.primary'); await new Promise(r=>setTimeout(r,350));
await p.click('.btn.primary'); await new Promise(r=>setTimeout(r,350));
await p.click('.btn.primary'); await new Promise(r=>setTimeout(r,700));
await p.screenshot({ path: '/downloads/shot-lesson-ar.png' });

const rail = await p.$$('.rail button'); await rail[3].click(); await new Promise(r=>setTimeout(r,900));
await p.click('[data-sq="e2"]'); await new Promise(r=>setTimeout(r,150)); await p.click('[data-sq="e4"]');
await new Promise(r=>setTimeout(r,4500));
await p.click('[data-sq="g1"]'); await new Promise(r=>setTimeout(r,150)); await p.click('[data-sq="f3"]');
await new Promise(r=>setTimeout(r,4500));
await p.screenshot({ path: '/downloads/shot-play-ar.png' });
const mv = await p.$$eval('.movelist td', t=>t.map(x=>x.textContent).filter(Boolean).join(' '));
console.log('play moves:', mv);

// teacher in French
await p.click('.lang-switch button:nth-child(2)'); await new Promise(r=>setTimeout(r,400));
const rail2 = await p.$$('.rail button'); await rail2[8].click(); await new Promise(r=>setTimeout(r,800));
await p.screenshot({ path: '/downloads/shot-teacher-fr.png' });
console.log('errors:', errs.length?errs:'none');
await b.close();
