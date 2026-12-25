// Copies only what the published game needs. node tools/pack.mjs <out folder> [--app]
// --app is for the iPhone and iPad app: it leaves out everything that only the web page uses, such as links to other sites
import fs from 'fs'; import path from 'path'; import crypto from 'crypto'; import { fileURLToPath } from 'url';
const out = process.argv[2], app = process.argv.includes('--app'), root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'); if (!out) { console.log('node tools/pack.mjs <out folder> [--app]'); process.exit(2); }
const html = fs.readFileSync(root + '/index.html', 'utf8'), linked = [...html.matchAll(/(?:src|href)="((?:js|css|data)\/[^"]+)"/g)].map((m) => m[1]);
const cpp = fs.existsSync(root + '/cpp/dist/manifest.json') ? fs.readdirSync(root + '/cpp/dist').map((f) => 'cpp/dist/' + f) : []; if (!cpp.length) { console.log('no cpp/dist: run tools/get-cpp.sh first, the published game never goes to a CDN'); process.exit(1); }
const papers = ['privacy', 'terms', 'licences', 'support'].map((f) => f + '.html'), extra = [...papers, ...['fonts', 'licences'].flatMap((d) => fs.readdirSync(path.join(root, d)).map((f) => d + '/' + f))];
/* what only a website needs: the sharing picture, the icons, the install file, what search engines read, and the page for a wrong address */
const web = app ? [] : ['thumb.png', 'manifest.webmanifest', 'robots.txt', 'sitemap.xml', '404.html', ...fs.readdirSync(root + '/icons').map((f) => 'icons/' + f)];
fs.rmSync(out, { recursive: true, force: true }); let size = 0, bad = 0;
for (const f of ['index.html', ...web, ...extra, ...linked, ...cpp]) { const from = path.join(root, f), to = path.join(out, f); if (!fs.existsSync(from)) { bad++; console.log('missing', f); continue; } fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(from, to); size += fs.statSync(from).size; }
if (!app) { /* the website may load its own files and nothing else. The app has its own rule (GameFiles.swift), and the source without cpp/dist needs a CDN */
  const sum = crypto.createHash('sha256').update(/<script>([^]*?)<\/script>/.exec(html)[1]).digest('base64'), rule = `default-src 'none'; script-src 'self' blob: 'wasm-unsafe-eval' 'sha256-${sum}'; worker-src blob:; connect-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:; manifest-src 'self'; base-uri 'none'; form-action 'none'`;
  fs.writeFileSync(path.join(out, 'index.html'), html.replace('<meta charset="utf-8">', (m) => `${m}\n<meta http-equiv="Content-Security-Policy" content="${rule}">`));
}
if (app) {
  const change = (f, fn) => { const p = path.join(out, f), a = fs.readFileSync(p, 'utf8'), b = fn(a); if (a === b) { bad++; console.log('nothing to leave out in', f); } fs.writeFileSync(p, b); };
  for (const f of ['js/core.js', 'js/cpp.js', 'js/ui.js']) change(f, (s) => s.replace(/\/\*web-only\*\/[\s\S]*?\/\*end-web-only\*\//g, ''));
  for (const f of linked.filter((x) => x.startsWith('data/'))) change(f, (s) => s.replace(/(\n\s*side: )\[[^\]]*\]/g, '$1[]'));
  for (const f of ['privacy.html', 'terms.html', 'support.html']) change(f, (s) => s.replace(/<section data-web>[\s\S]*?<\/section>\n?/g, ''));
  change('index.html', (s) => s.replace(/<!--web-only-->[\s\S]*?<!--end-web-only-->\n?/g, ''));
  /* nothing in the app may name a place to download from, or another company's site as part of the game */
  for (const f of ['index.html', ...linked]) { const hit = /leetcode|jsdelivr|unpkg|googleapis|window\.claude/i.exec(fs.readFileSync(path.join(out, f), 'utf8')); if (hit) { bad++; console.log('still in the app:', hit[0], 'in', f); } }
} else {
  /* every full address in these files must begin with the canonical one and lead to a published file, and so must the manifest's icons */
  const read = (f) => fs.readFileSync(path.join(out, f), 'utf8'), home = (/<link rel="canonical" href="(https:[^"]+\/)">/.exec(html) || [])[1], there = (f, u) => { if (!fs.existsSync(path.join(out, u || 'index.html'))) { bad++; console.log(f, 'names a file that is not published:', u); } };
  if (!home) { bad++; console.log('index.html has no canonical address'); } else for (const f of ['index.html', 'robots.txt', 'sitemap.xml', '404.html']) for (const [u] of read(f).matchAll(/https:\/\/(?!schema\.org)[^\s"'<]+/g)) { if (u.startsWith(home)) there(f, u.slice(home.length)); else { bad++; console.log('another address in', f, u); } }
  for (const i of JSON.parse(read('manifest.webmanifest')).icons) there('manifest.webmanifest', i.src);
  for (const [, u] of html.matchAll(/<link rel="(?:icon|apple-touch-icon|manifest)"[^>]*href="([^"]+)"/g)) there('index.html', u);
}
console.log(`${fs.readdirSync(out, { recursive: true }).filter((f) => fs.statSync(path.join(out, f)).isFile()).length} files, ${(size / 1048576).toFixed(1)} MB, of which the compiler ${(cpp.reduce((a, f) => a + fs.statSync(path.join(root, f)).size, 0) / 1048576).toFixed(1)} MB`); process.exitCode = bad ? 1 : 0;
