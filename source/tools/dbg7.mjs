import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-gpu','--disable-dev-shm-usage'] });
const p = await b.newPage();
await p.setViewport({ width: 1366, height: 768 });
await p.evaluateOnNewDocument(() => {
  const now = new Date().toISOString();
  const db = { version: 1, settings: { lang: 'ar', sound: true, coords: true, showLegal: true, activeProfile: 'p1' },
    profiles: [{ id: 'p1', nickname: 'Salim', createdAt: now,
      lessons: { 'L1-1': { score: 92, attempts: 1, lastAt: now }, 'L1-2': { score: 84, attempts: 1, lastAt: now }, 'L1-3': { score: 76, attempts: 2, lastAt: now } },
      puzzles: {}, games: [], reviews: {}, stats: { puzzlesSolved: 0, gamesPlayed: 0, minutes: 0, streak: 3, lastDaily: '', lastActive: now }, customPuzzles: [] }] };
  localStorage.setItem('sampro-chess-academy-v1', JSON.stringify(db));
});
await p.goto('file:///workspace/sampro-chess/dist/index.html', { waitUntil: 'load' });
await new Promise(r=>setTimeout(r,900));
const cards = await p.$$eval('.kingdom', els => els.map(e => e.textContent.replace(/\s+/g,' ').trim()));
cards.forEach((c,i)=>console.log(i+1, c.slice(0,70)));
await b.close();
