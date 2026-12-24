// Validates data/rNN.js: schema, runs python snippets, runs both reference solutions on all tests.
import fs from 'fs'; import vm from 'vm'; import path from 'path'; import { spawnSync } from 'child_process'; import { fileURLToPath } from 'url'; import os from 'os';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const [,, regArg, lvlArg] = process.argv;
const regs = regArg && regArg !== 'all' ? [+regArg] : [1,2,3,4,5,6,7,8,9,10];
const ctx = vm.createContext({ console }); ctx.window = ctx;
vm.runInContext(fs.readFileSync(root + '/js/world.js', 'utf8'), ctx);
vm.runInContext(fs.readFileSync(root + '/js/harness.js', 'utf8'), ctx);
let errs = 0, warns = 0; const slugs = {};
const E = (w, m) => { errs++; console.log(`ERROR ${w}: ${m}`); }, W = (w, m) => { warns++; console.log(`warn  ${w}: ${m}`); };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'qtc-'));
const pyJobs = []; // {id, src} executed in one python process with per-job timeout
const py = (id, src, cb) => pyJobs.push({ id, src, cb });
const has = (s) => typeof s === 'string' && s.trim().length > 0;
let longest = 0, mcqs = 0;
for (const r of regs) {
  const f = `${root}/data/r${String(r).padStart(2, '0')}.js`;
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
        if (c.code) { if (!has(c.code.py) || !has(c.code.js)) E(w, `card ${i + 1} code needs py and js`); else {
          py(`${w} card ${i + 1} py`, 'import ast\nast.parse(' + JSON.stringify(c.code.py) + ')', (o) => o.err && E(w, `card ${i + 1} python: ${o.err}`));
          try { new vm.Script('(async function(){' + c.code.js + '\n})'); } catch (e) { E(w, `card ${i + 1} js: ${e.message}`); } } } });
      if (!boss && !L.lesson.some((c) => c.code)) E(w, 'no lesson card has code');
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
      if (q.code) { const ls = q.code.split('\n'); if (ls.length > 11) W(id, ls.length + ' code lines'); if (ls.some((l) => l.length > 62)) W(id, 'code line > 58 chars'); }
      if (['mcq', 'out', 'multi'].includes(q.t)) {
        if (!Array.isArray(q.o) || q.o.length < 2 || q.o.length > 6) return E(id, 'options'); q.o = q.o.map(String);
        if (new Set(q.o.map((s) => s.trim())).size !== q.o.length) E(id, 'duplicate options');
        q.o.forEach((o) => { if (o.length > 90) W(id, 'option long: ' + o); if (/\b(all|none|both) of (the|these)|\babove\b/i.test(o)) E(id, 'positional option: ' + o); });
        if (q.t === 'mcq' && q.o.length > 2) { mcqs++; const l = q.o.map((s) => s.length); if (l[0] > Math.max(...l.slice(1)) + 2) longest++; }
      }
      if (q.t === 'multi' && !(q.n >= 1 && q.n <= q.o.length)) E(id, 'n');
      if (q.t === 'out') py(id, q.code, (o) => { if (o.err) return E(id, 'raised ' + o.err); const s = o.out.trim(); if (s !== q.o[0].trim()) E(id, `prints ${JSON.stringify(s)} but o[0] is ${JSON.stringify(q.o[0])}`); });
      if (q.t === 'num') { if (!Number.isInteger(q.a)) E(id, 'a must be an integer'); if (q.run) py(id, q.code, (o) => { if (o.err) return E(id, 'raised ' + o.err); if (o.out.trim() !== String(q.a)) E(id, `prints ${o.out.trim()} but a is ${q.a}`); }); }
      if (q.t === 'bug') {
        const ls = (q.code || '').split('\n'); if (!(q.line >= 1 && q.line <= ls.length)) return E(id, 'line'); if (!has(q.fix) || !has(q.check)) return E(id, 'needs fix and check');
        if (ls[q.line - 1].trim() === q.fix.trim() && ls[q.line - 1] === q.fix) E(id, 'fix equals the line');
        py(id + ' buggy', q.code + '\n' + q.check, (o) => { if (!o.err) E(id, 'check passes even with the bug'); else if (/SyntaxError|IndentationError/.test(o.err)) W(id, 'buggy version is a syntax error'); });
        const fx = [...ls]; fx[q.line - 1] = q.fix; py(id + ' fixed', fx.join('\n') + '\n' + q.check, (o) => o.err && E(id, 'fixed version fails: ' + o.err));
      }
      if (q.t === 'order') { if (!Array.isArray(q.lines) || q.lines.length < 3 || q.lines.length > 8) return E(id, 'lines'); if (!has(q.check)) E(id, 'needs check');
        py(id, q.lines.join('\n') + '\n' + (q.check || ''), (o) => o.err && E(id, 'ordered lines fail: ' + o.err));
        for (let k = 0; k + 1 < q.lines.length; k++) { const s = [...q.lines]; if (s[k] === s[k + 1]) continue; [s[k], s[k + 1]] = [s[k + 1], s[k]]; py(id + ' swap' + k, s.join('\n') + '\n' + (q.check || ''), (o) => { if (!o.err) E(id, `lines ${k + 1} and ${k + 2} can be swapped and the check still passes: not forced (or strengthen the check)`); }); } }
      if (!['mcq', 'out', 'multi', 'num', 'bug', 'order'].includes(q.t)) E(id, 'unknown type');
    });
    const c = L.code; if (!c) { E(w, 'no code problem'); continue; }
    for (const k of ['title', 'level', 'prompt', 'fn']) if (!has(c[k])) E(w, 'code.' + k); if (!c.sol || !has(c.sol.py) || !has(c.sol.js)) { E(w, 'code.sol'); continue; }
    if (!Array.isArray(c.hints) || c.hints.length < 2) E(w, 'hints'); if (!c.cx) E(w, 'cx'); if (!Array.isArray(c.tests) || c.tests.length < (c.kind === 'class' ? 3 : 7)) E(w, 'needs 7+ tests');
    const H = ctx.Q.harness; const tests = c.tests.map((t) => ({ ...t }));
    if (c.perf) { try { const args = vm.runInContext('(' + c.perf.make.toString() + ')()', ctx); tests.push({ ...(c.kind === 'class' ? args : { args }), perf: true }); } catch (e) { E(w, 'perf.make: ' + e.message); } }
    let jsRes; try { jsRes = vm.runInContext(H.js(c, c.sol.js, tests) , ctx, { timeout: 20000 }); } catch (e) { E(w, 'js solution: ' + e.message); continue; }
    jsRes = JSON.parse(jsRes);
    if (jsRes.fatal) { E(w, 'js solution: ' + jsRes.fatal); continue; }
    jsRes.results.forEach((x, i) => { const t = tests[i]; if (x.err) return E(w, `js test ${i + 1}: ${x.err}`); if (t.perf) { t.out = x.out; if (x.ms > 1500) E(w, `js perf ${x.ms}ms`); return; } if (!H.same(x.out, t.out, c.cmp)) E(w, `js test ${i + 1}: got ${JSON.stringify(x.out)} want ${JSON.stringify(t.out)}`); });
    try { const r0 = JSON.parse(vm.runInContext(H.js(c, H.starter(c, 'js'), tests.filter((t) => !t.perf)), ctx, { timeout: 5000 })); if (!r0.fatal && r0.results.every((x, i) => !x.err && H.same(x.out, tests[i].out, c.cmp))) E(w, 'starter code passes all tests'); } catch {}
    py(`${w} code py`, H.py(c, c.sol.py, tests), (o) => { if (o.err) return E(w, 'py solution: ' + o.err); let R; try { R = JSON.parse(o.out.trim().split('\n').pop()); } catch { return E(w, 'py harness output: ' + o.out.slice(-300)); }
      if (R.fatal) return E(w, 'py: ' + R.fatal);
      R.results.forEach((x, i) => { const t = tests[i]; if (x.err) return E(w, `py test ${i + 1}: ${x.err}`); if (!H.same(x.out, t.out, c.cmp)) E(w, `py test ${i + 1}${t.perf ? ' (perf)' : ''}: got ${JSON.stringify(x.out).slice(0, 200)} want ${JSON.stringify(t.out).slice(0, 200)}`); if (t.perf && x.ms > 1500) E(w, `py perf ${x.ms}ms`); }); });
    (L.side || []).forEach((s) => { if (!has(s.t) || !/^[a-z0-9-]+$/.test(s.slug || '')) E(w, 'side ' + JSON.stringify(s)); if (slugs[s.slug]) W(w, `side quest ${s.slug} also in L${slugs[s.slug]}`); slugs[s.slug] = n; }); if (!L.side || L.side.length < 2) E(w, 'needs 2-3 side quests');
  }
  if (mcqs > 8 && longest / mcqs > 0.38) W('r' + r, `the right option is clearly the longest in ${longest}/${mcqs} mcqs: trim right answers or lengthen wrong ones`);
}
// run python jobs, one subprocess each but 8 at a time
import { spawn } from 'child_process';
const run1 = (j) => new Promise((res) => { const f = path.join(tmp, 'j' + Math.random().toString(36).slice(2) + '.py'); fs.writeFileSync(f, j.src); const p = spawn('python3', ['-I', f]); let out = '', err = ''; const t = setTimeout(() => { p.kill('SIGKILL'); err = 'Timeout'; }, 12000); p.stdout.on('data', (d) => out.length < 2e7 && (out += d)); p.stderr.on('data', (d) => err.length < 1e5 && (err += d)); p.on('close', (code) => { clearTimeout(t); fs.unlinkSync(f); j.cb({ out, err: code === 0 && err !== 'Timeout' ? null : (err.trim().split('\n').pop() || 'exit ' + code) }); res(); }); });
let k = 0; await Promise.all(Array.from({ length: 8 }, async () => { while (k < pyJobs.length) await run1(pyJobs[k++]); }));
console.log(`\n${errs} errors, ${warns} warnings, ${pyJobs.length} python runs`); process.exit(errs ? 1 : 0);
