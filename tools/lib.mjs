// Shared by the browser tests: a small web server for the game, a browser, a page with a prepared save, and a bot that answers right or wrong on request.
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
  console.log(bad ? `${bad} of ${count} checks failed` : `${name}: all ${count} checks ok`, `(${((Date.now() - t00) / 1000).toFixed(0)} s)`);
  process.exitCode = bad ? 1 : 0; await br.close(); srv.close(); srv.closeAllConnections();
};

/* The save most tests start from: everything open, sound off, less motion, JavaScript. Pass save: null for a brand-new player. */
export const SAVE = { v: 1, intro: 1, lang: 'js', xp: 0, set: { roam: 1, calm: 1, sfx: 0 }, tips: { b0: 1, b1: 1, 't-full': 1, 't-lunge': 1, 't-shell': 1, 't-regrow': 1, 't-nap': 1, 't-mad': 1 } };
export const open = async ({ w = 1280, h = 860, save = {}, hash = '#river', ctx, init, speed = 1, opts = {} } = {}) => {
  const c = ctx || (await br.newContext({ viewport: { width: w, height: h }, ...opts })); const p = await c.newPage(); p.errs = [];
  p.on('pageerror', (e) => { p.errs.push(e.message); bad++; console.log('PAGEERROR', e.message, (e.stack || '').split('\n').slice(1, 3).join(' ')); });
  await p.route(/fonts\.g/, (r) => r.abort());
  if (save && !ctx) await p.addInitScript((s) => { try { if (!localStorage.getItem('quack-save-v1')) localStorage.setItem('quack-save-v1', s); } catch (e) {} }, JSON.stringify({ ...SAVE, ...save, set: { ...SAVE.set, ...(save.set || {}) } }));
  if (speed !== 1) await p.addInitScript((k) => { const st = window.setTimeout; window.setTimeout = (f, t, ...a) => st(f, t > 100 && t < 3000 ? t / k : t, ...a); }, speed);
  if (init) await p.addInitScript(init);
  await p.goto(url + hash); await p.waitForFunction(() => window.Q && Q.S && !document.querySelector('#app-icons')); await p.evaluate(BOT);
  return p;
};

/* window.bot in the page. bot.answer(true) gives the right answer to whatever is on screen, bot.answer(false) a wrong one. */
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
  bot.state = () => (document.querySelector('.endcard') ? 'end' : document.querySelector('#go-on') ? 'go' : $$('.atk').some((a) => !a.disabled) ? 'atk' : bot.live() ? 'ask' : 'wait');
  bot.hearts = () => $$('#hp-you .hearts i:not(.off)').length;
  bot.foe = () => +(document.querySelector('#foe-n') || { textContent: '-1/' }).textContent.split('/')[0];
  bot.feathers = () => +(document.querySelector('.feat b') || {}).textContent;
};

/* wait until the page is in one of these states: atk, ask, go, end, wait */
export const until = async (p, states, ms = 8000) => {
  try { const h = await p.waitForFunction((s) => s.includes(bot.state()) && bot.state(), states, { timeout: ms, polling: 20 }); return await h.jsonValue(); }
  catch { return p.evaluate(() => bot.state() + ' (timed out)'); }
};
