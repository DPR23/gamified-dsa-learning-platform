// node tools/cover.mjs [out.png]   draws the 1200 x 630 cover picture, thumb.png in the project root unless told otherwise
import { createRequire } from 'module'; import path from 'path'; import fs from 'fs'; import { fileURLToPath } from 'url';
const require = createRequire('/usr/lib/node_modules/'); let pw; try { pw = require('playwright'); } catch { pw = (await import('playwright')).default; }
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), out = path.resolve(process.argv[2] || path.join(root, 'thumb.png'));
/* the game's own fonts, put inside the page */
const fonts = fs.readFileSync(path.join(root, 'css/fonts.css'), 'utf8').replace(/url\(\.\.\/(fonts\/[^)]+)\)/g, (m, f) => `url(data:font/woff2;base64,${fs.readFileSync(path.join(root, f)).toString('base64')})`);
const page = `<!doctype html><meta charset="utf-8"><style>${fonts}
body{margin:0;width:1200px;height:630px;overflow:hidden;position:relative;color:#0b3a41}
#art svg{display:block;width:1200px;height:630px}
#words{position:absolute;left:46px;top:46px}
h1{margin:0;font:400 128px/.99 "Bagel Fat One";-webkit-text-stroke:22px #fff;paint-order:stroke fill;stroke-linejoin:round;filter:drop-shadow(0 7px 0 rgba(11,58,65,.22))}
p{margin:26px 0 0;width:max-content;font:800 31px/1.24 Figtree;background:#ffd21f;border-radius:24px;padding:16px 26px 18px;box-shadow:0 7px 0 #e5a800}
</style><div id="art"></div><div id="words"><h1>Quack<br>the Code</h1><p>100 levels of data structures<br>and algorithms in C++</p></div>`;
const br = await pw.chromium.launch(), p = await br.newPage({ viewport: { width: 1200, height: 630 } }); let bad = ''; p.on('pageerror', (e) => (bad = e.message));
await p.setContent(page, { waitUntil: 'load' }); await p.addScriptTag({ path: path.join(root, 'js/art.js') });
const loaded = await p.evaluate(async () => {
  document.querySelector('#art').innerHTML = Q.art.cover(); document.querySelector('#art svg').setAttribute('preserveAspectRatio', 'xMidYMid slice');
  const f = await Promise.all(['400 128px "Bagel Fat One"', '800 31px Figtree'].map((x) => document.fonts.load(x, 'Quack 100 C++').catch(() => []))); return f.every((x) => x.length);
});
if (!loaded) bad = bad || 'the fonts did not load';
if (!bad) { await p.waitForTimeout(300); await p.screenshot({ path: out }); }
await br.close();
if (bad) { console.error('No cover drawn:', bad); process.exit(1); }
console.log(path.relative(process.cwd(), out), Math.round(fs.statSync(out).size / 1024), 'KB');
