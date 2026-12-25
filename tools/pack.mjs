// Copies only what the published game needs. node tools/pack.mjs <out folder> [--app]
// --app is for the iPhone and iPad app: it leaves out everything that only the web page uses, such as links to other sites
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const out = process.argv[2], app = process.argv.includes('--app'), root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'); if (!out) { console.log('node tools/pack.mjs <out folder> [--app]'); process.exit(2); }
const html = fs.readFileSync(root + '/index.html', 'utf8'), linked = [...html.matchAll(/(?:src|href)="((?:js|css|data)\/[^"]+)"/g)].map((m) => m[1]);
const cpp = fs.existsSync(root + '/cpp/dist/manifest.json') ? fs.readdirSync(root + '/cpp/dist').map((f) => 'cpp/dist/' + f) : []; if (!cpp.length) { console.log('no cpp/dist: run tools/get-cpp.sh first, the published game never goes to a CDN'); process.exit(1); }
const papers = ['privacy', 'terms', 'licences', 'support'].map((f) => f + '.html'), extra = [...papers, ...['fonts', 'licences'].flatMap((d) => fs.readdirSync(path.join(root, d)).map((f) => d + '/' + f))];
fs.rmSync(out, { recursive: true, force: true }); let size = 0, bad = 0;
for (const f of ['index.html', ...(app ? [] : ['thumb.png']), ...extra, ...linked, ...cpp]) { const from = path.join(root, f), to = path.join(out, f); if (!fs.existsSync(from)) { bad++; console.log('missing', f); continue; } fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(from, to); size += fs.statSync(from).size; }
if (app) {
  const change = (f, fn) => { const p = path.join(out, f), a = fs.readFileSync(p, 'utf8'), b = fn(a); if (a === b) { bad++; console.log('nothing to leave out in', f); } fs.writeFileSync(p, b); };
  for (const f of ['js/core.js', 'js/cpp.js', 'js/ui.js']) change(f, (s) => s.replace(/\/\*web-only\*\/[\s\S]*?\/\*end-web-only\*\//g, ''));
  for (const f of linked.filter((x) => x.startsWith('data/'))) change(f, (s) => s.replace(/(\n\s*side: )\[[^\]]*\]/g, '$1[]'));
  for (const f of ['privacy.html', 'terms.html', 'support.html']) change(f, (s) => s.replace(/<section data-web>[\s\S]*?<\/section>\n?/g, ''));
  change('index.html', (s) => s.replace(/<link rel="artifact-thumbnail"[^>]*>\n|<meta name="claude:search"[^>]*>\n/g, ''));
  /* nothing in the app may name a place to download from, or another company's site as part of the game */
  for (const f of ['index.html', ...linked]) { const hit = /leetcode|jsdelivr|unpkg|googleapis|window\.claude/i.exec(fs.readFileSync(path.join(out, f), 'utf8')); if (hit) { bad++; console.log('still in the app:', hit[0], 'in', f); } }
}
console.log(`${fs.readdirSync(out, { recursive: true }).filter((f) => fs.statSync(path.join(out, f)).isFile()).length} files, ${(size / 1048576).toFixed(1)} MB, of which the compiler ${(cpp.reduce((a, f) => a + fs.statSync(path.join(root, f)).size, 0) / 1048576).toFixed(1)} MB`); process.exitCode = bad ? 1 : 0;
