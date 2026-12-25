import fs from 'fs';
const b64 = p => fs.readFileSync(p).toString('base64');
const css = `/* Bundled fonts (SIL Open Font License 1.1) */
@font-face{font-family:'Amiri';font-style:normal;font-weight:400;font-display:block;
src:url(data:font/ttf;base64,${b64('assets/fonts/Amiri-Regular.ttf')}) format('truetype');}
@font-face{font-family:'Amiri';font-style:normal;font-weight:700;font-display:block;
src:url(data:font/ttf;base64,${b64('assets/fonts/Amiri-Bold.ttf')}) format('truetype');}
@font-face{font-family:'Cinzel';font-style:normal;font-weight:400 900;font-display:block;
src:url(data:font/ttf;base64,${b64('assets/fonts/Cinzel.ttf')}) format('truetype');}
`;
fs.mkdirSync('dist', { recursive: true });
fs.writeFileSync('dist/fonts.css', css);
console.log('fonts.css', (css.length/1024).toFixed(0)+'KB');
