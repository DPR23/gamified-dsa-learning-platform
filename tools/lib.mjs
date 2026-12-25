// Shared by the browser tests: a small web server for the game, a browser, a page with a prepared save, a bot that knows right and wrong answers, and real mouse clicks.
import { createRequire } from 'module';
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const require = createRequire('/usr/lib/node_modules/');
let pw; try { pw = require('playwright'); } catch { pw = (await import('playwright')).default; }

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.wasm': 'application/wasm' };
const srv = http.createServer((q, r) => {
  const f = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/\/$/, '/index.html'));
  if (!f.startsWith(root) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': mime[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
export const url = `http://127.0.0.1:${srv.address().port}/`;
export const br = await pw.chromium.launch();

let bad = 0, count = 0; const t00 = Date.now();
export const ok = (name, cond, extra = '') => { count++; if (!cond) bad++; console.log(cond ? 'ok  ' : 'FAIL', name, cond ? '' : typeof extra === 'string' ? extra : JSON.stringify(extra)); return !!cond; };
export const finish = async (name) => {
  bad += covered.length;
  console.log(bad ? `${name}: ${bad} problems in ${count} checks` : `${name}: all ${count} checks ok`, `(${((Date.now() - t00) / 1000).toFixed(0)} s)`);
  process.exitCode = bad ? 1 : 0; await br.close(); srv.close(); srv.closeAllConnections();
};

/* The save most tests start from: everything open, sound off, less motion. Pass save: null for a brand-new player. */
export const SAVE = { v: 1, intro: 1, xp: 0, set: { roam: 1, calm: 1, sfx: 0 }, tips: { b0: 1, b1: 1, 't-full': 1, 't-lunge': 1, 't-shell': 1, 't-regrow': 1, 't-nap': 1, 't-mad': 1 } };
export const open = async ({ w = 1280, h = 860, save = {}, hash = '#river', ctx, init, speed = 1, cpp = true, opts = {} } = {}) => {
  const c = ctx || (await br.newContext({ viewport: { width: w, height: h }, ...opts })); const p = await c.newPage(); p.errs = [];
  p.on('pageerror', (e) => { p.errs.push(e.message); bad++; console.log('PAGEERROR', e.message, (e.stack || '').split('\n').slice(1, 3).join(' ')); });
  await p.route(/fonts\.g/, (r) => r.abort());
  if (save && !ctx) await p.addInitScript((s) => { try { if (!localStorage.getItem('quack-save-v1')) localStorage.setItem('quack-save-v1', s); } catch (e) {} }, JSON.stringify({ ...SAVE, ...save, set: { ...SAVE.set, ...(save.set || {}) } }));
  if (cpp && !ctx) await p.addInitScript(() => { try { localStorage.setItem('quack-cpp', '1'); } catch (e) {} }); /* the compiler download is agreed to */
  if (speed !== 1) await p.addInitScript((k) => { const st = window.setTimeout; window.setTimeout = (f, t, ...a) => st(f, t > 100 && t < 3000 && !/cpp\.js/.test(new Error().stack) ? t / k : t, ...a); }, speed); /* the compiler's own time limits stay as they are */
  if (init) await p.addInitScript(init);
  await p.goto(url + hash); await p.waitForFunction(() => window.Q && Q.S && !document.querySelector('#app-icons')); await p.evaluate(BOT);
  return p;
};

export const rebot = (p) => p.evaluate(BOT); /* again after a reload */
/* window.bot in the page. bot.answer(true) gives the right answer to whatever is on screen, bot.answer(false) a wrong one. bot.plan(good) only says what to press. */
const BOT = () => {
  const bot = (window.bot = { cur: null, n: 0 }); const aq = Q.askQuestion, as = Q.askStep; const $$ = (s, h = document) => [...h.querySelectorAll(s)];
  Q.askQuestion = (h, q, d, o) => { bot.cur = { h, q }; bot.n++; return aq(h, q, d, o); };
  Q.askStep = (h, s, d, o) => { bot.cur = { h, s }; bot.n++; return as(h, s, d, o); };
  bot.live = () => { const c = bot.cur; return !!c && c.h.isConnected && !c.h.classList.contains('answered') && !!c.h.querySelector('.step'); };
  const click = (e) => (e.click ? e.click() : e.dispatchEvent(new MouseEvent('click', { bubbles: true })));
  const free = (l) => l.filter((x) => !x.disabled);
  bot.answer = (good = true) => {
    if (!bot.live()) return false; const { h, q, s } = bot.cur;
    const num = (a) => { h.querySelector('#num-in').value = good ? a : a + 1; h.querySelector('form').requestSubmit(); };
    if (s) {
      if (s.kind === 'choice') click(free($$('.opt', h)).find((x) => (+x.dataset.i === s.a) === good));
      else if (s.kind === 'num') num(s.a);
      else { const a = [].concat(s.a), t = free($$('[data-t]', h)).find((x) => a.includes(x.dataset.t) === good); if (!t) return bot.answer(true); click(t); }
    } else if (q.t === 'mcq' || q.t === 'out') click(free($$('.opt', h)).find((x) => (x.dataset.i === '0') === good));
    else if (q.t === 'num') num(q.a);
    else if (q.t === 'bug') click(free($$('.bl', h)).find((x) => (+x.dataset.i === q.line) === good));
    else if (q.t === 'multi') { $$('.opt', h).forEach((x) => { const i = +x.dataset.i, want = good ? i < q.n : i === 0; if (!x.disabled && x.classList.contains('sel') !== want) click(x); }); if (!good && q.n === 1) { click(free($$('.opt', h)).find((x) => x.dataset.i !== '0')); } click(h.querySelector('#q-check')); }
    else { while (h.querySelector('[data-k]')) click(h.querySelector('[data-k]')); const o = q.lines.map((_, i) => i); if (!good) o.reverse(); o.forEach((i) => click(h.querySelector(`[data-p="${i}"]`))); click(h.querySelector('#q-check')); }
    return true;
  };
  bot.plan = (good = true) => {
    if (!bot.live()) return []; const { h, q, s } = bot.cur;
    const num = (a) => [{ fill: good ? a : a + 1 }, { tap: 'form [type=submit]' }], one = (sel, f, at) => free($$(sel, h)).filter(f).slice(0, 1).map((x) => ({ tap: `[data-${at}="${CSS.escape(x.dataset[at])}"]` }));
    if (s) {
      if (s.kind === 'choice') return one('.opt', (x) => (+x.dataset.i === s.a) === good, 'i');
      if (s.kind === 'num') return num(s.a);
      const a = [].concat(s.a), l = one('[data-t]', (x) => a.includes(x.dataset.t) === good, 't'); return l.length || good ? l : bot.plan(true);
    }
    if (q.t === 'mcq' || q.t === 'out') return one('.opt', (x) => (x.dataset.i === '0') === good, 'i');
    if (q.t === 'num') return num(q.a);
    if (q.t === 'bug') return one('.bl', (x) => (+x.dataset.i === q.line) === good, 'i');
    if (q.t === 'multi') { const want = (i) => (good ? i < q.n : i === (q.n === 1 ? 1 : 0)); return [...free($$('.opt', h)).filter((x) => x.classList.contains('sel') !== want(+x.dataset.i)).map((x) => ({ tap: `[data-i="${x.dataset.i}"]` })), { tap: '#q-check' }]; }
    const o = q.lines.map((_, i) => i); if (!good) o.reverse(); return [...$$('[data-k]', h).map(() => ({ tap: '[data-k]' })), ...o.map((i) => ({ tap: `[data-p="${i}"]` })), { tap: '#q-check' }];
  };
  bot.state = () => (document.querySelector('.endcard') ? 'end' : document.querySelector('#go-on') ? 'go' : $$('.atk').some((a) => !a.disabled) ? 'atk' : bot.live() ? 'ask' : 'wait');
  bot.hearts = () => $$('#hp-you .hearts i:not(.off)').length;
  bot.foe = () => +(document.querySelector('#foe-n') || { textContent: '-1/' }).textContent.split('/')[0];
  bot.feathers = () => +(document.querySelector('.feat b') || {}).textContent;
  /* where to press the first visible match (in the open dialog, else the current question, else the page), or what lies on top of it */
  bot.spot = (sel) => {
    const m = document.querySelector('#modal'), h = bot.cur && bot.cur.h.isConnected ? bot.cur.h : document;
    const e = [...(m && !m.hidden ? $$(sel, m) : $$(sel, h)), ...$$(sel)].find((x) => x.getBoundingClientRect().width && getComputedStyle(x).visibility !== 'hidden'); if (!e) return { none: sel };
    const svg = e.ownerSVGElement; let over = '';
    for (const block of ['nearest', 'center']) {
      e.scrollIntoView({ block, inline: 'nearest', behavior: 'instant' }); const r = e.getBoundingClientRect();
      for (const [fx, fy] of svg ? [[0.5, 0.5], [0.3, 0.3], [0.7, 0.7], [0.5, 0.2], [0.2, 0.5], [0.8, 0.5], [0.5, 0.8]] : [[0.5, 0.5]]) {
        const x = r.x + r.width * fx, y = r.y + r.height * fy, t = document.elementFromPoint(x, y);
        if (t && (e.contains(t) || t.contains(e) === false && t.closest('label') && t.closest('label') === e.closest('label'))) return { x, y };
        over = t ? t.tagName.toLowerCase() + (t.id ? '#' + t.id : '') + '.' + String(t.className.baseVal ?? t.className).trim().split(/\s+/).join('.') : 'outside the window';
      }
    }
    return { over, sel };
  };
};

/* A real mouse click. False if there is nothing to press, or if something lies on top of it; that is noted in covered and makes the test fail. */
export const covered = [];
export const tap = async (p, sel, where = '') => {
  const s = await p.evaluate((sel) => bot.spot(sel), sel); if (s.none) return false;
  if (s.over) { if (!covered.some((c) => c.sel === sel && c.over === s.over)) { covered.push({ ...s, where }); console.log('COVERED', where, sel, 'by', s.over); } return false; }
  const l = p.last; if (l && l.sel !== sel && Math.hypot(l.x - s.x, l.y - s.y) < 16) await p.waitForTimeout(Math.max(0, 420 - (Date.now() - l.t))); /* the game takes two quick clicks in one spot for a double click */
  await p.mouse.click(s.x, s.y); p.last = { sel, x: s.x, y: s.y, t: Date.now() }; return true;
};
/* answers what is on screen, right or wrong, with the mouse and the keyboard */
export const play = async (p, good, where) => {
  const l = await p.evaluate((g) => bot.plan(g), good); if (!l.length) return false;
  for (const s of l) { if (!(await tap(p, s.tap || '#num-in', where))) return false; if (s.fill !== undefined) { await p.keyboard.press('Control+A'); await p.keyboard.type(String(s.fill)); } }
  return true;
};

/* wait until the page is in one of these states: atk, ask, go, end, wait */
export const until = async (p, states, ms = 8000) => {
  try { const h = await p.waitForFunction((s) => s.includes(bot.state()) && bot.state(), states, { timeout: ms, polling: 20 }); return await h.jsonValue(); }
  catch { return p.evaluate(() => bot.state() + ' (timed out)'); }
};
