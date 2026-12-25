import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-gpu','--disable-dev-shm-usage'] });
const p = await b.newPage();
await p.goto('file:///workspace/sampro-chess/dist/index.html', { waitUntil: 'load' });
await new Promise(r=>setTimeout(r,600));
const out = await p.evaluate(async () => {
  const run = (opts) => new Promise(resolve => {
    const msgs = [];
    const w = new Worker(URL.createObjectURL(new Blob([window.__STOCKFISH_SRC__], {type:'text/javascript'})));
    let done = false;
    w.onmessage = e => {
      const d = String(e.data);
      msgs.push(d.slice(0,50));
      if (d.startsWith('bestmove') && !done) { done = true; resolve({ ok: true, best: d, count: msgs.length }); }
    };
    w.postMessage('uci');
    if (opts.hash) w.postMessage('setoption name Hash value 16');
    if (opts.threads) w.postMessage('setoption name Threads value 1');
    if (opts.skill) w.postMessage('setoption name Skill Level value 20');
    w.postMessage('position fen rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
    w.postMessage('go depth 4');
    setTimeout(() => { if (!done) resolve({ ok: false, count: msgs.length, tail: msgs.slice(-3) }); }, 12000);
  });
  const plain = await run({});
  const hash = await run({ hash: true });
  const skill = await run({ skill: true });
  return { plain, hash, skill };
});
console.log(JSON.stringify(out, null, 1));
await b.close();
