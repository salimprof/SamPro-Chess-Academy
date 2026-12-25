import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-gpu','--disable-dev-shm-usage'] });
const p = await b.newPage();
await p.goto('file:///workspace/sampro-chess/dist/index.html', { waitUntil: 'load' });
await new Promise(r=>setTimeout(r,600));
const out = await p.evaluate(async () => {
  const mk = () => { const w = new Worker(URL.createObjectURL(new Blob([window.__STOCKFISH_SRC__], {type:'text/javascript'}))); const msgs=[]; w.onmessage=e=>msgs.push(String(e.data)); return {w, msgs}; };
  const res = {};
  // A: isready only
  {
    const { w, msgs } = mk();
    w.postMessage('uci'); w.postMessage('isready');
    await new Promise(r=>setTimeout(r,4000));
    res.isready = { readyok: msgs.some(m=>m==='readyok'), count: msgs.length };
    w.terminate();
  }
  // B: delayed go, no isready
  {
    const { w, msgs } = mk();
    w.postMessage('uci');
    await new Promise(r=>setTimeout(r,3000));
    w.postMessage('position fen rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
    w.postMessage('go depth 4');
    await new Promise(r=>setTimeout(r,8000));
    res.delayed = { best: msgs.find(m=>m.startsWith('bestmove')) || null, count: msgs.length };
    w.terminate();
  }
  // C: isready then delayed go
  {
    const { w, msgs } = mk();
    w.postMessage('uci'); w.postMessage('isready');
    await new Promise(r=>setTimeout(r,2000));
    w.postMessage('position fen rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
    w.postMessage('go depth 4');
    await new Promise(r=>setTimeout(r,8000));
    res.isreadyThenGo = { best: msgs.find(m=>m.startsWith('bestmove')) || null, count: msgs.length };
    w.terminate();
  }
  return res;
});
console.log(JSON.stringify(out, null, 1));
await b.close();
