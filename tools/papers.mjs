// node tools/papers.mjs   turns papers/*.md, cpp/NOTICE.txt and the licence files into privacy.html, terms.html, support.html and licences.html
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const inline = (s) => esc(s).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, t, u) => `<a href="${u}"${/^https:/.test(u) ? ' rel="noopener"' : ''}>${t}</a>`);
/* a small part of Markdown: headings, paragraphs, lists, bold, links. :::app and :::web mark what only one version of the game shows; the plain page shows both */
const html = (md) => { let out = [], list = false; const end = () => { if (list) out.push('</ul>'); list = false; };
  for (const l of md.split('\n')) { const h = /^(#{1,3}) (.*)$/.exec(l), f = /^:::(app|web)?$/.exec(l);
    if (l.startsWith('- ')) { if (!list) out.push('<ul>'); list = true; out.push(`<li>${inline(l.slice(2))}</li>`); continue; }
    end(); if (f) out.push(f[1] ? `<section data-${f[1]}>` : '</section>'); else if (h) out.push(`<h${h[1].length}>${inline(h[2])}</h${h[1].length}>`); else if (l.trim()) out.push(`<p>${inline(l)}</p>`); }
  end(); return out.join('\n'); };
const page = (title, body) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${title} · Quack the Code</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="icon" type="image/png" href="icons/icon-32.png">
<link rel="stylesheet" href="css/fonts.css">
<style>
body{margin:0;background:#e6f6f3;color:#0b3a41;font:17px/1.6 Figtree,system-ui,sans-serif}
main{max-width:700px;margin:0 auto;padding:28px 20px 60px;overflow-wrap:anywhere}
h1,h2{font-family:"Bagel Fat One",system-ui,sans-serif;font-weight:400;line-height:1.15}h1{font-size:38px;margin:10px 0}h2{font-size:25px;margin:34px 0 8px}h3{font-size:18px;margin:22px 0 4px}
p,ul{margin:0 0 12px}ul{padding-left:22px}li{margin:4px 0}a{color:#0f6272}
summary{cursor:pointer;font-weight:700;padding:8px 0}pre{white-space:pre-wrap;background:#fff;border-radius:12px;padding:14px;font:12.5px/1.5 "JetBrains Mono",ui-monospace,monospace}
nav{max-width:700px;margin:0 auto;padding:18px 20px 0;font-weight:700;display:flex;flex-wrap:wrap;gap:6px 18px}
</style>
</head>
<body>
<nav><a href="./">Play the game</a><a href="privacy.html">Privacy</a><a href="terms.html">Terms</a><a href="licences.html">Licences</a><a href="support.html">Help</a></nav>
<main>
${body}
</main>
</body>
</html>
`;
for (const [f, t] of [['privacy', 'Privacy policy'], ['terms', 'Terms of use'], ['support', 'Help']]) fs.writeFileSync(path.join(root, f + '.html'), page(t, html(read(`papers/${f}.md`))));
const files = [['browsercc', 'licences/browsercc.txt'], ['LLVM and Clang (with the Apache License 2.0)', 'licences/LLVM.txt'], ['compiler-rt', 'licences/compiler-rt.txt'], ['libc++', 'licences/libcxx.txt'], ['libc++abi', 'licences/libcxxabi.txt'],
  ['Regular expressions in LLVM', 'licences/LLVM-regex.txt'], ['xxHash', 'licences/xxHash.txt'], ['Unicode data', 'licences/Unicode.txt'], ['wasi-libc', 'licences/wasi-libc.txt'], ['wasi-libc, MIT License', 'licences/wasi-libc-MIT.txt'], ['musl', 'licences/musl.txt'], ['cloudlibc', 'licences/cloudlibc.txt'], ['Emscripten', 'licences/Emscripten.txt'],
  ['Bagel Fat One (font)', 'fonts/OFL-BagelFatOne.txt'], ['Figtree (font)', 'fonts/OFL-Figtree.txt'], ['JetBrains Mono (font)', 'fonts/OFL-JetBrainsMono.txt']];
const missing = [...fs.readdirSync(root + '/licences').map((f) => 'licences/' + f), ...fs.readdirSync(root + '/fonts').filter((f) => f.endsWith('.txt')).map((f) => 'fonts/' + f)].filter((f) => !files.some((x) => x[1] === f));
if (missing.length) { console.error('Not shown in licences.html:', missing.join(', ')); process.exit(1); }
fs.writeFileSync(path.join(root, 'licences.html'), page('Licences', `<h1>Licences</h1>
<p>Quack the Code carries a C++ compiler and fonts that other people made and share. Thank you to all of them. Their licences apply to their parts, and the game's own <a href="terms.html">terms</a> do not.</p>
<h2>What is inside, and what was changed</h2>
<pre>${esc(read('cpp/NOTICE.txt').trim())}</pre>
<h2>The full texts</h2>
${files.map(([t, f]) => `<details><summary>${esc(t)}</summary><pre>${esc(read(f).trim())}</pre></details>`).join('\n')}`));
console.log('privacy.html, terms.html, support.html and licences.html are written');
