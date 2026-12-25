import { build } from 'esbuild';
import fs from 'fs';

const OUT = 'dist';
fs.mkdirSync(OUT, { recursive: true });

// 1. engine source as a worker blob payload
const sf = fs.readFileSync('node_modules/stockfish.js/stockfish.js', 'utf8');
fs.writeFileSync(`${OUT}/sf-src.js`, 'window.__STOCKFISH_SRC__=' + JSON.stringify(sf) + ';');

// 2. fonts (base64) — regenerate in case they changed
await import('./fonts.mjs');

// 3. app bundle
await build({
  entryPoints: ['src/app/main.tsx'],
  bundle: true,
  outfile: `${OUT}/app.js`,
  format: 'iife',
  jsx: 'automatic',
  target: ['chrome90', 'edge90'],
  minify: true,
  legalComments: 'none',
  define: { 'process.env.NODE_ENV': '"production"' },
  logLevel: 'warning',
});

// 4. styles
fs.copyFileSync('src/styles.css', `${OUT}/styles.css`);

// 5. index.html
const html = `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>SamPro Chess Academy Desktop</title>
<meta name="author" content="Salim El Mokhtar">
<link rel="stylesheet" href="fonts.css">
<link rel="stylesheet" href="styles.css">
</head>
<body>
<div id="root"></div>
<script src="sf-src.js"></script>
<script src="app.js"></script>
</body>
</html>
`;
fs.writeFileSync(`${OUT}/index.html`, html);
const size = f => (fs.statSync(`${OUT}/${f}`).size / 1024).toFixed(0) + ' KB';
console.log('build ok:', ['index.html', 'app.js', 'styles.css', 'fonts.css', 'sf-src.js'].map(f => `${f} ${size(f)}`).join(' · '));
