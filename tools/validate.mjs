// Validates data/rNN.js: schema, compiles and runs every C++ snippet (g++, with address and overflow checks), runs every reference solution.
// Results are cached by content, so only what changed is compiled again. Needs g++ 13 or newer.
import fs from 'fs'; import vm from 'vm'; import path from 'path'; import { fileURLToPath } from 'url'; import os from 'os'; import crypto from 'crypto'; import { spawn } from 'child_process';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const [,, regArg, lvlArg] = process.argv;
const regs = regArg && regArg !== 'all' ? [+regArg] : [1,2,3,4,5,6,7,8,9,10];
const ctx = vm.createContext({ console }); ctx.window = ctx;
vm.runInContext(fs.readFileSync(root + '/js/world.js', 'utf8'), ctx);
vm.runInContext(fs.readFileSync(root + '/js/harness.js', 'utf8'), ctx);
let errs = 0, warns = 0; const slugs = {};
const E = (w, m) => { errs++; console.log(`ERROR ${w}: ${m}`); }, W = (w, m) => { warns++; console.log(`warn  ${w}: ${m}`); };
const jobs = []; const cc = (id, src, cb, o = {}) => jobs.push({ id, src, cb, ...o }); // o: {fast, stdin, ms}
const H = ctx.Q.harness, snip = (id, code, check, cb) => cc(id, H.snippet(code, check), (o) => cb(check && !o.err && !o.checked ? { ...o, err: 'returned before the check ran' } : o));
const STALE = /\b(Python|JavaScript|dict|dictionary|dictionaries|None|elif|append\(|appends?\b|range\(|len\(|print\(|enumerate|deque\(\)|heapq|slic(e|es|ing)|list comprehension|NaN|undefined(?! behaviou?r))(?![\w])/; // words that belong to the old Python text
const DOCS = (w, o) => { for (const [k, s] of Object.entries(o)) for (const x of [].concat(s || [])) { const m = STALE.exec(String(x)); if (m) W(w, `${k} still says "${m[0]}": ${String(x).slice(Math.max(0, m.index - 30), m.index + 40).replace(/\n/g, ' ')}`); } };
const wide = (id, code, lines = 11) => { const ls = code.split('\n'); if (ls.length > lines) W(id, ls.length + ' code lines'); const l = ls.find((x) => x.length > 60); if (l) W(id, `code line of ${l.length} characters (max 58): ${l.trim()}`); if (/\t/.test(code)) E(id, 'tab in code'); if (/\b(throw|try|catch|thread|mutex)\b/.test(code.replace(/\/\/.*$/gm, ''))) E(id, 'exceptions and threads do not work in the browser build'); if (/\blong\b(?! double)/.test(code.replace(/\/\/.*$/gm, '').replace(/\b(unsigned )?long long\b/g, 'LL'))) E(id, 'long has 32 bits in the browser: use long long'); };
const has = (s) => typeof s === 'string' && s.trim().length > 0;
let longest = 0, mcqs = 0;
for (const r of regs) {
  const f = process.env.FILE || `${root}/data/r${String(r).padStart(2, '0')}.js`;
  if (!fs.existsSync(f)) { E('r' + r, 'missing file ' + f); continue; }
  try { vm.runInContext(fs.readFileSync(f, 'utf8'), ctx, { filename: f }); } catch (e) { E('r' + r, e.stack.split('\n').slice(0, 4).join(' | ')); continue; }
  longest = mcqs = 0;
  for (let n = (r - 1) * 10 + 1; n <= r * 10; n++) {
    if (lvlArg && +lvlArg !== n) continue;
    const L = ctx.Q.content[n], w = `L${n}`; const boss = n % 10 === 0;
    if (!L) { E(w, 'level missing'); continue; }
    if (!has(L.goal) || L.goal.length > 95) E(w, 'goal missing or > 90 chars');
    if (!L.bug || !has(L.bug.name) || !has(L.bug.blurb) || L.bug.blurb.length > 150) E(w, 'bug name/blurb missing or blurb > 140');
    if (!Array.isArray(L.lesson) || L.lesson.length < (boss ? 3 : 4) || L.lesson.length > 6) E(w, 'lesson card count');
    else {
      L.lesson.forEach((c, i) => { if (!has(c.h) || !has(c.p)) E(w, `card ${i + 1} needs h and p`); const wc = (c.p || '').split(/\s+/).length; if (wc > 120) W(w, `card ${i + 1} has ${wc} words`);
        DOCS(`${w} card ${i + 1}`, { h: c.h, p: c.p, key: c.key });
        if (c.code) { if (!has(c.code)) return E(w, `card ${i + 1}: code must be a C++ string`); wide(`${w} card ${i + 1}`, c.code, 22); snip(`${w} card ${i + 1}`, c.code, '', (o) => { if (o.err) return E(w, `card ${i + 1}: ${o.err}`); const s = o.out.trim(); if (s !== String(c.out || '').trim()) E(w, `card ${i + 1} prints ${JSON.stringify(s)} but out is ${JSON.stringify(c.out)}`); }); } });
      if (!boss && !L.lesson.some((c) => c.code)) E(w, 'no lesson card has code'); if (!boss && !L.lesson.some((c) => c.out)) W(w, 'no lesson card shows output: add a call and `out`');
      if (!L.lesson.some((c) => c.key)) E(w, 'no lesson card has a key takeaway');
    }
    const qs = L.questions || []; const want = boss ? [16, 5, 6, 5] : [10, 4, 4, 2];
    if (qs.length < want[0]) E(w, `needs ${want[0]} questions, has ${qs.length}`);
    [1, 2, 3].forEach((d) => { const c = qs.filter((q) => q.d === d).length; if (c < want[d] - 1) E(w, `difficulty ${d}: ${c}, want ${want[d]}`); });
    const types = {}; qs.forEach((q) => types[q.t] = (types[q.t] || 0) + 1);
    if (!types.bug) E(w, 'no bug question'); if (!types.out && !qs.some((q) => q.t === 'num' && q.run)) E(w, 'no out / run num question');
    if (!types.order && !types.multi) E(w, 'no order/multi question'); if (Object.keys(types).length < 4) E(w, 'fewer than 4 question types');
    const seenQ = new Set();
    qs.forEach((q, i) => {
      const id = `${w} q${i + 1}(${q.t})`;
      if (!has(q.q)) E(id, 'no q'); else { if (q.q.length > 200) W(id, 'q long: ' + q.q.length); const k = q.q + (q.code || ''); if (seenQ.has(k)) E(id, 'duplicate'); seenQ.add(k); }
      if (!has(q.why)) E(id, 'no why'); if (![1, 2, 3].includes(q.d)) E(id, 'bad d');
      DOCS(id, { q: q.q, why: q.why, o: q.o }); if (q.code) wide(id, q.code);
      if (['mcq', 'out', 'multi'].includes(q.t)) {
        if (!Array.isArray(q.o) || q.o.length < 2 || q.o.length > 6) return E(id, 'options'); q.o = q.o.map(String);
        if (new Set(q.o.map((s) => s.trim())).size !== q.o.length) E(id, 'duplicate options');
        q.o.forEach((o) => { if (o.length > 90) W(id, 'option long: ' + o); if (/\b(all|none|both) of (the|these)|\babove\b/i.test(o)) E(id, 'positional option: ' + o); });
        if (q.t === 'mcq' && q.o.length > 2) { mcqs++; const l = q.o.map((s) => s.length); if (l[0] > Math.max(...l.slice(1)) + 2) longest++; }
      }
      if (q.t === 'multi' && !(q.n >= 1 && q.n <= q.o.length)) E(id, 'n');
      if (q.t === 'out') snip(id, q.code, '', (o) => { if (o.err) return E(id, 'raised ' + o.err); const s = o.out.trim(); if (s !== q.o[0].trim()) E(id, `prints ${JSON.stringify(s)} but o[0] is ${JSON.stringify(q.o[0])}`); });
      if (q.t === 'num') { if (!Number.isInteger(q.a)) E(id, 'a must be an integer'); if (q.run) snip(id, q.code, '', (o) => { if (o.err) return E(id, 'raised ' + o.err); if (o.out.trim() !== String(q.a)) E(id, `prints ${o.out.trim()} but a is ${q.a}`); }); }
      if (q.t === 'bug') {
        const ls = (q.code || '').split('\n'); if (!(q.line >= 1 && q.line <= ls.length)) return E(id, 'line'); if (!has(q.fix) || !has(q.check)) return E(id, 'needs fix and check');
        if (ls[q.line - 1].trim() === q.fix.trim() && ls[q.line - 1] === q.fix) E(id, 'fix equals the line');
        snip(id + ' buggy', q.code, q.check, (o) => { if (!o.err) E(id, 'check passes even with the bug'); else if (o.compile && !q.compile) E(id, 'buggy version does not compile (set compile:true if that is the point): ' + o.err); else if (q.compile && !o.compile) E(id, 'has compile:true but the buggy version compiles'); });
        const fx = [...ls]; fx[q.line - 1] = q.fix; snip(id + ' fixed', fx.join('\n'), q.check, (o) => o.err && E(id, 'fixed version fails: ' + o.err));
      }
      if (q.t === 'order') { if (!Array.isArray(q.lines) || q.lines.length < 3 || q.lines.length > 8) return E(id, 'lines'); if (!has(q.check)) E(id, 'needs check');
        wide(id, q.lines.join('\n')); snip(id, q.lines.join('\n'), q.check, (o) => o.err && E(id, 'ordered lines fail: ' + o.err));
        for (let k = 0; k + 1 < q.lines.length; k++) { const s = [...q.lines]; if (s[k] === s[k + 1]) continue; [s[k], s[k + 1]] = [s[k + 1], s[k]]; snip(id + ' swap' + k, s.join('\n'), q.check, (o) => { if (!o.err) E(id, `lines ${k + 1} and ${k + 2} can be swapped and the check still passes: not forced (or strengthen the check)`); }); } }
      if (!['mcq', 'out', 'multi', 'num', 'bug', 'order'].includes(q.t)) E(id, 'unknown type');
    });
    const c = L.code; if (!c) { E(w, 'no code problem'); continue; }
    for (const k of ['title', 'level', 'prompt', c.kind === 'class' ? 'fn' : 'sig', 'sol']) if (!has(c[k])) { E(w, 'code.' + k + ' missing or not a string'); }
    if (!has(c.sol) || (c.kind === 'class' ? !Array.isArray(c.methods) : !H.fn(c))) { if (has(c.sol)) E(w, 'code.sig / code.methods must hold C++ signatures'); continue; }
    DOCS(w + ' code', { prompt: c.prompt, hints: c.hints, title: c.title, note: c.perf && c.perf.note }); wide(w + ' solution', c.sol, 60);
    if (!Array.isArray(c.hints) || c.hints.length < 2) E(w, 'hints'); if (!c.cx) E(w, 'cx'); if (!Array.isArray(c.tests) || c.tests.length < (c.kind === 'class' ? 3 : 7)) E(w, 'needs 7+ tests');
    const rows = (o) => o.emit.trim().split('\n').filter(Boolean).map((x) => JSON.parse(x));
    cc(`${w} solution`, H.program(c, c.sol), (o) => { if (o.err) return E(w, 'solution: ' + o.err); rows(o).forEach((x, i) => { if (!H.same(x.out, c.tests[i].out, c.cmp)) E(w, `test ${i + 1}: got ${JSON.stringify(x.out).slice(0, 200)} want ${JSON.stringify(c.tests[i].out).slice(0, 200)}`); }); if (rows(o).length !== c.tests.length) E(w, 'not every test ran'); }, { stdin: H.input(c.tests), ms: 20000 });
    cc(`${w} starter`, H.program(c, H.starter(c)), (o) => { if (o.compile) return E(w, 'starter code does not compile: ' + o.err); if (!o.err && rows(o).every((x, i) => H.same(x.out, c.tests[i].out, c.cmp))) E(w, 'starter code passes all tests'); }, { stdin: H.input(c.tests) });
    if (c.perf) { let t; try { const made = vm.runInContext('(' + c.perf.make.toString() + ')()', ctx); t = c.kind === 'class' ? made : { args: made }; } catch (e) { E(w, 'perf.make: ' + e.message); continue; } const stdin = H.input([t]);
      if (stdin.length > 6e6) W(w, `perf input is ${(stdin.length / 1e6).toFixed(1)} MB: keep it under 6`);
      cc(`${w} perf`, H.program(c, c.sol), (o) => { if (o.err) return E(w, 'solution on the large input: ' + o.err); const [x] = rows(o); if (x.ms > 400) E(w, `solution takes ${Math.round(x.ms)} ms on the large input (max 400)`); const small = JSON.stringify(x.out).length < 60; if (!('out' in c.perf) && !c.perf.hash) return E(w, `perf needs the answer. If you trust the solution, add  ${small ? 'out: ' + JSON.stringify(x.out) : 'hash: "' + H.hash(x.out, c.cmp) + '"'}`); if (!H.perfOk(c.perf, x.out, c.cmp)) E(w, `large input: got ${small ? JSON.stringify(x.out) : 'hash ' + H.hash(x.out, c.cmp)}`); }, { stdin, fast: true });
      if (!has(c.perf.slow)) W(w, 'perf.slow is missing: give the slow C++ solution, so we know it really fails');
      else { cc(`${w} slow on small`, H.program(c, c.perf.slow), (o) => { if (o.err) return E(w, 'perf.slow on the normal tests: ' + o.err); rows(o).forEach((x, i) => { if (!H.same(x.out, c.tests[i].out, c.cmp)) E(w, `perf.slow is wrong on test ${i + 1}; it should be right but slow`); }); }, { stdin: H.input(c.tests), ms: 20000 });
        cc(`${w} slow`, H.program(c, c.perf.slow), (o) => { if (!o.err) E(w, `the slow solution finishes the large input in ${Math.round(rows(o)[0].ms)} ms: make the input larger`); else if (o.compile) E(w, 'perf.slow: ' + o.err); }, { stdin, fast: true, ms: 5000 }); } }
    (L.side || []).forEach((s) => { if (!has(s.t) || !/^[a-z0-9-]+$/.test(s.slug || '')) E(w, 'side ' + JSON.stringify(s)); if (slugs[s.slug]) W(w, `side quest ${s.slug} also in L${slugs[s.slug]}`); slugs[s.slug] = n; }); if (!L.side || L.side.length < 2) E(w, 'needs 2-3 side quests');
  }
  if (mcqs > 8 && longest / mcqs > 0.38) W('r' + r, `the right option is clearly the longest in ${longest}/${mcqs} mcqs: trim right answers or lengthen wrong ones`);
}
// compile and run the jobs, a few at a time
const cache = path.join(os.tmpdir(), 'quack-cpp-cache'); fs.mkdirSync(cache, { recursive: true });
const hpp = fs.readFileSync(root + '/cpp/quack.hpp', 'utf8'), sha = (s) => crypto.createHash('sha1').update(s).digest('hex').slice(0, 20);
const SAFE = ['-std=c++20', '-O1', '-fno-exceptions', '-fsanitize=address,undefined', '-fno-sanitize-recover=all', '-D_GLIBCXX_ASSERTIONS', '-w'], FAST = ['-std=c++20', '-O2', '-fno-exceptions', '-w'];
const sh = (cmd, args, { ms = 60000, stdin = '', env } = {}) => new Promise((res) => { const p = spawn(cmd, args, { env: { ...process.env, ...env } }); let out = '', err = '', late = false; const t = setTimeout(() => { late = true; p.kill('SIGKILL'); }, ms); p.stdin.on('error', () => {}); p.stdin.end(stdin); p.stdout.on('data', (d) => out.length < 2e6 && (out += d)); p.stderr.on('data', (d) => err.length < 2e5 && (err += d)); p.on('error', (e) => { err += e.message; }); p.on('close', (code) => { clearTimeout(t); res({ code: late ? 'late' : code, out, err }); }); });
const pre = {}; const header = (fast) => (pre[fast ? 1 : 0] ??= (async () => { const flags = fast ? FAST : SAFE, dir = path.join(cache, 'h' + sha(hpp + flags.join())), h = path.join(dir, 'quack.hpp'); if (!fs.existsSync(h + '.gch')) { fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(h, hpp); const t = `${h}.${process.pid}.gch`; const r = await sh('g++', [...flags, '-x', 'c++-header', h, '-o', t]); if (r.code) { console.log(r.err); process.exit(2); } fs.renameSync(t, h + '.gch'); } return h; })());
const first = (e) => (e.split('\n').find((l) => /error:|runtime error|ERROR: AddressSanitizer|Assertion|terminate/.test(l)) || e.trim().split('\n').pop() || '').replace(/^.*?(snippet|check|your code|game):/, '$1 line ').slice(0, 260);
let ran = 0; const run1 = async (j) => { const key = sha([hpp, j.src, j.fast ? 'f' : 's', j.stdin || '', j.ms || ''].join('\0')), f = path.join(cache, key + '.json'); let r;
  if (fs.existsSync(f)) r = JSON.parse(fs.readFileSync(f, 'utf8')); else { ran++; const b = path.join(cache, `${key}.${process.pid}`), h = await header(j.fast); fs.writeFileSync(b + '.cpp', j.src); const c = await sh('nice', ['g++', ...(j.fast ? FAST : SAFE), '-include', h, b + '.cpp', '-o', b + '.out']); if (c.code) r = { err: first(c.err), compile: true, out: '', emit: '' }; else { fs.writeFileSync(b + '.emit', ''); const x = await sh(b + '.out', [], { ms: j.ms || 8000, stdin: j.stdin, env: { QUACK_OUT: b + '.emit', ASAN_OPTIONS: 'detect_leaks=0', UBSAN_OPTIONS: 'print_stacktrace=0' } }); r = { out: x.out, checked: x.err.endsWith('CHECKED'), emit: fs.readFileSync(b + '.emit', 'utf8'), err: x.code === 0 ? null : x.code === 'late' ? 'ran out of time' : first(x.err) || 'crashed, code ' + x.code }; }
    for (const s of ['.cpp', '.out', '.emit']) fs.rmSync(b + s, { force: true }); fs.writeFileSync(b + '.json', JSON.stringify(r)); fs.renameSync(b + '.json', f); }
  try { j.cb(r); } catch (e) { E(j.id, 'validator: ' + e.message); } };
let k = 0; await Promise.all(Array.from({ length: +process.env.JOBS || 3 }, async () => { while (k < jobs.length) await run1(jobs[k++]); }));
console.log(`\n${errs} errors, ${warns} warnings, ${jobs.length} programs (${ran} compiled now, the rest cached)`); process.exit(errs ? 1 : 0);
