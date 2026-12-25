// The second half of tools/get-cpp.sh: node tools/build-cpp.mjs <browsercc's dist folder>
import fs from 'fs'; import path from 'path'; import zlib from 'zlib'; import crypto from 'crypto'; import { createRequire } from 'module'; import { fileURLToPath, pathToFileURL } from 'url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), src = path.resolve(process.argv[2]), out = path.join(root, 'cpp/dist'), { cppBuild, glue, share } = createRequire(import.meta.url)('../cpp/build.js');
const load = async (f) => (await import(pathToFileURL(path.join(src, f)).href)).default, bin = (f) => fs.readFileSync(path.join(src, f)), t = Date.now();
const clang = share(new Uint8Array(bin('clang.wasm')));
const b = await cppBuild({ Clang: await load('clang.js'), LLD: await load('lld.js'), clang: new WebAssembly.Module(clang.wasm), pages: clang.pages, lld: new WebAssembly.Module(bin('lld.wasm')), tar: new Uint8Array(bin('sysroot.tar')), hpp: fs.readFileSync(root + '/cpp/quack.hpp'), runtime: fs.readFileSync(root + '/cpp/runtime.cpp'), step: (s) => console.log('building the', s) });
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
// Every file is gzip inside, whatever its name says: the artifact host only serves a few file types, and never compresses. 30 MB per file at most.
const MAX = 30e6, files = {}, seal = crypto.createHash('sha256'); let total = 0; const put = (key, data) => { const z = zlib.gzipSync(data, { level: 9 }), parts = []; seal.update(z); for (let at = 0; at < z.length; at += MAX) { const n = `${key}${at ? '-' + (at / MAX + 1) : ''}.wasm`; fs.writeFileSync(path.join(out, n), z.subarray(at, at + MAX)); parts.push(n); } files[key] = { size: z.length, parts }; total += z.length; console.log(key.padEnd(8), (data.length / 1048576).toFixed(1).padStart(5), 'MB, packed', (z.length / 1048576).toFixed(1)); };
put('clang', clang.wasm); put('header', Buffer.from(b.pch)); put('runtime', Buffer.from(b.runtime)); put('glue', glue(bin('clang.js').toString()));
fs.writeFileSync(path.join(out, 'manifest.json'), JSON.stringify({ version: seal.digest('hex').slice(0, 16), files, args: b.args, pages: clang.pages })); fs.copyFileSync(path.join(root, 'cpp/NOTICE.txt'), path.join(out, 'NOTICE.txt'));
console.log(`cpp/dist is ready: ${(total / 1048576).toFixed(1)} MB, ${Math.round((Date.now() - t) / 1000)} s`);
