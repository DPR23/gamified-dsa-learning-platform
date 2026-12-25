// Copies only what the published game needs. node tools/pack.mjs <out folder>
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const out = process.argv[2], root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'); if (!out) { console.log('node tools/pack.mjs <out folder>'); process.exit(2); }
const html = fs.readFileSync(root + '/index.html', 'utf8'), linked = [...html.matchAll(/(?:src|href)="((?:js|css|data)\/[^"]+)"/g)].map((m) => m[1]);
const cpp = fs.existsSync(root + '/cpp/dist/manifest.json') ? fs.readdirSync(root + '/cpp/dist').map((f) => 'cpp/dist/' + f) : []; if (!cpp.length) { console.log('no cpp/dist: run tools/get-cpp.sh first, the published page cannot reach a CDN'); process.exit(1); }
fs.rmSync(out, { recursive: true, force: true }); let size = 0, bad = 0;
const extra = [...['privacy', 'terms', 'licences', 'support'].map((f) => f + '.html'), ...fs.readdirSync(root + '/fonts').map((f) => 'fonts/' + f)];
for (const f of ['index.html', 'thumb.png', ...extra, ...linked, ...cpp]) { const from = path.join(root, f), to = path.join(out, f); if (!fs.existsSync(from)) { bad++; console.log('missing', f); continue; } fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(from, to); size += fs.statSync(from).size; }
console.log(`${2 + extra.length + linked.length + cpp.length - bad} files, ${(size / 1048576).toFixed(1)} MB, of which the compiler ${(cpp.reduce((a, f) => a + fs.statSync(path.join(root, f)).size, 0) / 1048576).toFixed(1)} MB`); process.exitCode = bad ? 1 : 0;
