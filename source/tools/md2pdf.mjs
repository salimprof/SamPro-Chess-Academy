import fs from 'fs';
import puppeteer from 'puppeteer-core';

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
function md2html(md) {
  const lines = md.split('\n');
  let html = '', inList = false, inCode = false;
  const inline = t => esc(t)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/`(.+?)`/g, '<code>$1</code>')
    .replace(/\[(.+?)\]\((.+?)\)/g, '$1');
  for (const raw of lines) {
    const line = raw.trimEnd();
    if (line.startsWith('```')) { inCode = !inCode; html += inCode ? '<pre>' : '</pre>'; continue; }
    if (inCode) { html += esc(line) + '\n'; continue; }
    if (/^#\s/.test(line)) { html += `<h1>${inline(line.slice(2))}</h1>`; continue; }
    if (/^##\s/.test(line)) { html += `<h2>${inline(line.slice(3))}</h2>`; continue; }
    if (/^###\s/.test(line)) { html += `<h3>${inline(line.slice(4))}</h3>`; continue; }
    if (/^[-*]\s/.test(line)) {
      if (!inList) { html += '<ul>'; inList = true; }
      html += `<li>${inline(line.replace(/^[-*]\s/, ''))}</li>`; continue;
    }
    if (inList && !/^[-*]\s/.test(line)) { html += '</ul>'; inList = false; }
    if (/^\d+\.\s/.test(line)) { html += `<p class="num">${inline(line)}</p>`; continue; }
    if (!line.trim()) { html += ''; continue; }
    html += `<p>${inline(line)}</p>`;
  }
  if (inList) html += '</ul>';
  return html;
}

const fonts = fs.readFileSync('dist/fonts.css', 'utf8');
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new',
  args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage'] });
const page = await browser.newPage();

for (const [lang, src, out] of [
  ['ar', '/workspace/release/SamPro-Chess-Academy/GUIDE-AR.md', '/workspace/release/SamPro-Chess-Academy/GUIDE-AR.pdf'],
  ['fr', '/workspace/release/SamPro-Chess-Academy/GUIDE-FR.md', '/workspace/release/SamPro-Chess-Academy/GUIDE-FR.pdf'],
]) {
  const md = fs.readFileSync(src, 'utf8');
  const dir = lang === 'ar' ? 'rtl' : 'ltr';
  const font = lang === 'ar' ? "'Amiri', serif" : "'Cinzel', Georgia, serif";
  const body = lang === 'ar' ? "'Amiri', serif" : 'Georgia, serif';
  const html = `<!doctype html><html lang="${lang}" dir="${dir}"><head><meta charset="utf-8">
<style>${fonts}
@page { size: A4; margin: 18mm 16mm; }
body { font-family: ${body}; font-size: 11.5pt; line-height: 1.65; color: #14202e; }
h1 { font-family: ${font}; font-size: 21pt; color: #0b1b33; border-bottom: 2px solid #c9a227; padding-bottom: 6px; margin: 0 0 14px; }
h2 { font-family: ${font}; font-size: 14pt; color: #0e7c74; margin: 18px 0 6px; }
h3 { font-size: 12pt; color: #0b1b33; margin: 12px 0 4px; }
p { margin: 5px 0; text-align: justify; }
ul { margin: 6px 0 6px 0; padding-${dir === 'rtl' ? 'right' : 'left'}: 18px; }
li { margin: 3px 0; }
strong { color: #0b1b33; }
code { font-family: ui-monospace, Menlo, monospace; font-size: 9.5pt; background: #f2efe6; padding: 1px 4px; border-radius: 3px; direction: ltr; unicode-bidi: isolate; }
pre { background: #f2efe6; padding: 8px 10px; border-radius: 6px; direction: ltr; text-align: left; font-size: 9.5pt; }
.footer { margin-top: 18px; border-top: 1px solid #c9a227; padding-top: 6px; font-size: 9pt; color: #6b7c90; }
</style></head><body>
${md2html(md)}
<div class="footer">SamPro Chess Academy Desktop — Salim El Mokhtar (Salimprof)</div>
</body></html>`;
  const tmp = `/tmp/guide-${lang}.html`;
  fs.writeFileSync(tmp, html);
  await page.goto('file://' + tmp, { waitUntil: 'load' });
  await new Promise(r => setTimeout(r, 400));
  await page.pdf({ path: out, format: 'A4', printBackground: true, margin: { top: '18mm', bottom: '16mm', left: '16mm', right: '16mm' } });
  console.log('pdf', out, (fs.statSync(out).size / 1024).toFixed(0) + ' KB');
}
await browser.close();
