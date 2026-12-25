// node tools/address.mjs https://www.example.com/   moves the game's web address: site.json and every file that names the old one, then the papers
// It changes text only. The address itself is set on GitHub, see docs/DOMAIN.md
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url'; import { execFileSync } from 'child_process';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), site = path.join(root, 'site.json'), stop = (t) => { console.error(t); process.exit(2); };
const parse = (t) => { let u; try { u = new URL(t); } catch (e) { stop(`Not a web address: ${t}`); } if (u.protocol !== 'https:' || u.search || u.hash || u.username || u.port || !u.hostname.includes('.')) stop(`Give a plain address such as https://www.example.com/, not ${t}`); return { host: u.hostname, dir: u.pathname.replace(/\/+$/, '') }; };
if (process.argv.length !== 3) stop('node tools/address.mjs https://www.example.com/');
const old = parse(JSON.parse(fs.readFileSync(site, 'utf8')).url), now = parse(process.argv[2]), url = `https://${now.host}${now.dir}/`;
/* docs/DOMAIN.md keeps the github.io name: the domain has to point at it */
const SKIP = new Set(['.git', 'node_modules', 'cpp/dist', 'ios/www', 'ios/build', 'dist', 'site.json', 'docs/DOMAIN.md']);
const files = (d) => fs.readdirSync(path.join(root, d), { withFileTypes: true }).flatMap((e) => { const f = path.posix.join(d, e.name); return SKIP.has(f) || e.name === 'node_modules' ? [] : e.isDirectory() ? files(f) : e.isFile() ? [f] : []; });
const text = (f) => { const b = fs.readFileSync(path.join(root, f)), s = b.toString('utf8'); return b.includes(0) || !Buffer.from(s).equals(b) ? '' : s; };
/* the whole address with or without https:// and what follows it, or the bare host as in "clear the site data for ..." */
const x = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), end = '(?![\\w-]|\\.\\w)', re = new RegExp(`(?<![\\w.@-])(https://)?${x(old.host + old.dir)}${end}(/?)|(?<![\\w.@/-])${x(old.host)}${end}(?!/)`, 'g');
const swap = (s) => s.replace(re, (m, scheme = '', slash = '') => (m === old.host ? now.host : scheme + now.host + now.dir + slash));
let n = 0; const all = files('');
if (old.host + old.dir !== now.host + now.dir) for (const f of all) { const a = text(f), b = swap(a); if (a !== b) { fs.writeFileSync(path.join(root, f), b); n++; console.log('changed', f); } }
fs.writeFileSync(site, `{"url": "${url}"}\n`); /* last, so that a run that broke off can be repeated */
execFileSync(process.execPath, [path.join(root, 'tools/papers.mjs')], { stdio: 'inherit' });
if (old.host !== now.host) for (const f of all) text(f).split('\n').forEach((l, i) => { if (l.toLowerCase().includes(old.host)) console.log(`look at this one yourself: ${f}:${i + 1}`); });
console.log(`${n} files changed. The address is now ${url}`);
